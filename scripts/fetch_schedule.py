#!/usr/bin/env python3
"""YouTubeチャンネルの「配信予定（upcoming）」を schedule.json に、
過去の配信・動画・ショートの一覧を archive.json（カレンダー用）に書き出す。
GitHub Actions から定期実行される。APIキーは環境変数 YOUTUBE_API_KEY から読む。"""
import io, json, os, re, sys, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

HANDLE = os.environ.get("YT_HANDLE", "MitaraiAsobu")
KEY = os.environ.get("YOUTUBE_API_KEY", "").strip()
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "schedule.json")
CHANNEL_OUT = os.path.join(ROOT, "channel.json")
ARCHIVE_OUT = os.path.join(ROOT, "archive.json")
MAX_ITEMS = 15
# タイトルにこのいずれかが含まれる枠は表示しない
EXCLUDE_TITLE_KEYWORDS = ["フリーチャット"]


def api(path, **params):
    params["key"] = KEY
    url = "https://www.googleapis.com/youtube/v3/%s?%s" % (path, urllib.parse.urlencode(params))
    with urllib.request.urlopen(url, timeout=30) as r:
        return json.load(r)


def write_if_changed(path, data):
    """内容が変わったときだけ書き込む（無駄なコミットを防ぐ）。変更したらTrue。"""
    new = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    try:
        with open(path, encoding="utf-8") as f:
            if f.read() == new:
                return False
    except FileNotFoundError:
        pass
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(new)
    return True


def fetch_channel(channel_id):
    r = api("channels", part="snippet,statistics", id=channel_id)
    if not r.get("items"):
        return None
    it = r["items"][0]
    st = it.get("statistics", {})
    th = it["snippet"].get("thumbnails", {})
    pic = (th.get("medium") or th.get("default") or {}).get("url", "")
    data = {
        "title": it["snippet"]["title"],
        "url": "https://www.youtube.com/@%s" % HANDLE,
        "thumbnail": pic,
        "videoCount": int(st.get("videoCount", 0)),
        "viewCount": int(st.get("viewCount", 0)),
    }
    if not st.get("hiddenSubscriberCount"):
        data["subscriberCount"] = int(st.get("subscriberCount", 0))  # APIの仕様で上位3桁に丸められる
    return data


# ── 同じ時刻に流した配信（横と縦など）は1本にまとめる ─────────────────
JST = timezone(timedelta(hours=9))
SAME_START_SEC = 10 * 60       # 開始の差がこれ以内なら「同じ時刻の配信」
SAME_END_SEC = 5 * 60          # 終了の差がこれ以内でも「同じ時刻の配信」
SAME_LENGTH_SEC = 10 * 60      # 長さの差がこれ以上なら、長いほうを残す
VERTICAL_SCORE = 2.5           # これ以上なら縦配信（実データで横は1.7以下、縦は3以上）


def parse_time(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def vertical_score(video_id):
    """YouTubeが自動で切り出した画像に、縦配信特有の左右の帯の境目があるかを数値にする。"""
    from PIL import Image, ImageChops
    scores = []
    for n in (1, 2, 3):
        url = "https://i.ytimg.com/vi/%s/mq%d.jpg" % (video_id, n)
        with urllib.request.urlopen(url, timeout=30) as r:
            im = Image.open(io.BytesIO(r.read())).convert("L")
        w, h = im.size
        # 隣り合う列の明るさの差（列ごとの平均）
        diff = ImageChops.difference(im.crop((1, 0, w, h)), im.crop((0, 0, w - 1, h)))
        col = list(diff.resize((w - 1, 1), Image.BOX).tobytes())
        median = sorted(col)[len(col) // 2]
        # 16:9の画面の中央に9:16を置くと、境目は横幅の34.18%と65.82%
        edges = [max(col[round(w * f) - 3:round(w * f) + 2]) for f in (0.3418, 0.6582)]
        scores.append(min(edges) / (median + 1))
    return sorted(scores)[1]


def is_vertical(video_id, cache):
    if video_id not in cache:
        try:
            cache[video_id] = vertical_score(video_id) >= VERTICAL_SCORE
        except Exception as e:  # 判定できないときは記録せず、次回もう一度試す
            print("縦配信の判定をスキップ %s: %s" % (video_id, e), file=sys.stderr)
            return False
    return cache[video_id]


def is_pov_archive(title):
    """第五人格のコラボで「アーカイブ」と付くものは遊目線の映像なので、同時刻でも必ず残す。"""
    return "アーカイブ" in title and re.search(r"第[五5]人格|identityv", title, re.I) is not None


def tate_title(title):
    t = title.strip()
    return t.startswith("縦") or t.endswith("縦")


def same_time(first, x):
    """x（first 以降に開始）が first と同じ時刻の配信か。
    時間が重なっていて、開始の差が10分以内、または終了がほぼ同時（途中から別の画面を足した場合）。"""
    start = parse_time(x["start"])
    if first["end"] and start >= parse_time(first["end"]):
        return False
    if (start - parse_time(first["start"])).total_seconds() <= SAME_START_SEC:
        return True
    return bool(first["end"] and x["end"]) \
        and abs((parse_time(x["end"]) - parse_time(first["end"])).total_seconds()) <= SAME_END_SEC


def duplicate_ids(streams, cache):
    """非表示にする動画IDを返す。
    対象は「同じ時刻に配信していた生配信」（時間が重なっていて、開始か終了がほぼ同じ）。タイトルは問わない。
    長さが10分以上違えば長いほう、そうでなければ横配信（分からなければ先に始まったほう）を残す。
    streams の各要素は {id, title, start, end(終了前はNone)}。"""
    clusters, first = [], None
    for x in sorted(streams, key=lambda x: (parse_time(x["start"]), x["id"])):
        if is_pov_archive(x["title"]):
            continue
        start = parse_time(x["start"])
        if first and same_time(first, x):
            clusters[-1].append(x)
        else:
            clusters.append([x])
            first = x
    hidden = set()
    for cl in clusters:
        if len(cl) < 2:
            continue
        candidates = cl
        finished = all(x["end"] for x in cl)
        if finished:
            length = {x["id"]: (parse_time(x["end"]) - parse_time(x["start"])).total_seconds() for x in cl}
            longest = max(length.values())
            candidates = [x for x in cl if longest - length[x["id"]] < SAME_LENGTH_SEC]
        # タイトルに「縦」と書いてあるものは後回し
        candidates = [x for x in candidates if not tate_title(x["title"])] or candidates
        keep = candidates[0]
        if len(candidates) > 1 and finished:
            keep = next((x for x in candidates if not is_vertical(x["id"], cache)), candidates[0])
        hidden |= {x["id"] for x in cl if x is not keep}
    return hidden


def playlist_ids(playlist_id):
    """再生リストの全動画ID（50件ずつ最後まで）。"""
    ids, token = [], ""
    while True:
        r = api("playlistItems", part="contentDetails", playlistId=playlist_id,
                maxResults=50, pageToken=token)
        ids += [i["contentDetails"]["videoId"] for i in r.get("items", [])
                if i.get("contentDetails", {}).get("videoId")]
        token = r.get("nextPageToken")
        if not token:
            return ids


def fetch_archive(channel_id):
    """投稿した全部の動画（生配信・動画・ショート）を日付つきで返す。"""
    ids = playlist_ids("UU" + channel_id[2:])
    previous, cache = [], {}
    try:
        with open(ARCHIVE_OUT, encoding="utf-8") as f:
            old = json.load(f)
            previous = old.get("items", [])
            cache = old.get("vertical", {})  # 縦配信かどうかの判定結果（再取得しないため）
    except (FileNotFoundError, ValueError):
        pass
    try:
        members = set(playlist_ids("UUMO" + channel_id[2:]))
    except Exception as e:  # 取れないときは前回の分を引き継ぐ
        print("メンバー限定の一覧をスキップ: %s" % e, file=sys.stderr)
        members = {i["id"] for i in previous if i.get("members")}
    all_ids = list(dict.fromkeys(ids + sorted(members)))

    items, streams = [], []
    now = datetime.now(timezone.utc)
    for n in range(0, len(all_ids), 50):
        r = api("videos", part="snippet,liveStreamingDetails,status", id=",".join(all_ids[n:n + 50]))
        for v in r.get("items", []):
            sn = v["snippet"]
            if v.get("status", {}).get("privacyStatus") in ("private", "unlisted"):
                continue  # 非公開・限定公開は載せない
            if any(k in sn["title"] for k in EXCLUDE_TITLE_KEYWORDS):
                continue
            d = v.get("liveStreamingDetails", {})
            actual = d.get("actualStartTime")
            planned = d.get("scheduledStartTime")
            upcoming = not actual and sn.get("liveBroadcastContent") == "upcoming"
            if upcoming and planned:
                if (now - datetime.fromisoformat(planned.replace("Z", "+00:00"))).total_seconds() > 3 * 3600:
                    continue  # 予定のまま始まらなかった枠
            item = {"id": v["id"], "title": sn["title"],
                    "date": actual or planned or sn["publishedAt"]}
            if upcoming:
                item["upcoming"] = True
            if v["id"] in members:
                item["members"] = True
            items.append(item)
            if actual or upcoming and planned:  # 生配信だけを重複チェックの対象にする
                streams.append({"id": v["id"], "title": sn["title"], "start": actual or planned,
                                "end": d.get("actualEndTime")})
    hidden = duplicate_ids(streams, cache)
    items = [i for i in items if i["id"] not in hidden]
    items.sort(key=lambda x: (x["date"], x["id"]))
    print("重複（同じ配信の縦版など）を非表示: %d 件" % len(hidden))
    return {"items": items, "vertical": dict(sorted(cache.items()))}


def main():
    if not KEY:
        print("YOUTUBE_API_KEY が設定されていません", file=sys.stderr)
        return 1
    ch = api("channels", part="id", forHandle=HANDLE)
    if not ch.get("items"):
        print("チャンネルが見つかりません: @%s" % HANDLE, file=sys.stderr)
        return 1
    channel_id = ch["items"][0]["id"]

    found = api("search", part="id", channelId=channel_id, eventType="upcoming",
                type="video", maxResults=25)
    ids = [i["id"]["videoId"] for i in found.get("items", []) if i.get("id", {}).get("videoId")]

    # メンバー限定の配信は search では出てこないので、
    # 「メンバー限定の動画」再生リスト（UUMO + チャンネルIDの3文字目以降）の新しい分も見る
    member_ids = set()
    try:
        pl = api("playlistItems", part="contentDetails",
                 playlistId="UUMO" + channel_id[2:], maxResults=15)
        member_ids = {i["contentDetails"]["videoId"] for i in pl.get("items", [])
                      if i.get("contentDetails", {}).get("videoId")}
    except Exception as e:  # メンバーシップ未開設・取得失敗でも通常の予定は更新する
        print("メンバー限定の取得をスキップ: %s" % e, file=sys.stderr)
    ids += [v for v in member_ids if v not in ids]

    # 前回の schedule.json に載っていた枠も再確認する
    # （配信が始まると search の upcoming から消えるため。配信中は live として残し、終了したら外す）
    prev_members = set()
    try:
        with open(OUT, encoding="utf-8") as f:
            for it in json.load(f).get("items", []):
                if it.get("id") and it["id"] not in ids:
                    ids.append(it["id"])
                if it.get("members"):
                    prev_members.add(it.get("id"))
    except (FileNotFoundError, ValueError):
        pass
    member_ids |= prev_members

    items = []
    if ids:
        vids = api("videos", part="snippet,liveStreamingDetails", id=",".join(ids[:50]))
        now = datetime.now(timezone.utc)
        for v in vids.get("items", []):
            d = v.get("liveStreamingDetails", {})
            start = d.get("scheduledStartTime")
            actual = d.get("actualStartTime")
            if d.get("actualEndTime"):
                continue  # 配信終了済み
            if not start and not actual:
                continue  # 予定時刻なし（ライブ枠ではない）
            base = actual or start
            st = datetime.fromisoformat(base.replace("Z", "+00:00"))
            if (now - st).total_seconds() > 3 * 3600:
                continue  # 開始（予定）から3時間を過ぎた枠は終了扱い
            title = v["snippet"]["title"]
            if any(k in title for k in EXCLUDE_TITLE_KEYWORDS):
                continue  # 表示しない枠
            item = {
                "id": v["id"],
                "title": v["snippet"]["title"],
                "start": start or actual,
            }
            if actual:
                item["actualStart"] = actual  # 配信中
            if v["id"] in member_ids:
                item["members"] = True
            items.append(item)
    items.sort(key=lambda x: x["start"])
    hidden = duplicate_ids([{"id": i["id"], "title": i["title"], "start": i.get("actualStart") or i["start"],
                             "end": None} for i in items], {})
    items = [i for i in items if i["id"] not in hidden]
    data = {"channelId": channel_id, "items": items[:MAX_ITEMS]}

    changed = write_if_changed(OUT, data)
    print("配信予定: %s (%d 件)" % ("更新" if changed else "変更なし", len(data["items"])))

    ch = fetch_channel(channel_id)
    if ch:
        changed = write_if_changed(CHANNEL_OUT, ch)
        print("チャンネル情報: %s" % ("更新" if changed else "変更なし"))

    archive = fetch_archive(channel_id)
    changed = write_if_changed(ARCHIVE_OUT, archive)
    print("カレンダー: %s (%d 件)" % ("更新" if changed else "変更なし", len(archive["items"])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
