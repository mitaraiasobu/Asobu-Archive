#!/usr/bin/env python3
"""YouTubeチャンネルの「配信予定（upcoming）」を schedule.json に、
過去の配信・動画・ショートの一覧を archive.json（カレンダー用）に書き出す。
GitHub Actions から定期実行される。APIキーは環境変数 YOUTUBE_API_KEY から読む。"""
import json, os, sys, urllib.parse, urllib.request
from datetime import datetime, timezone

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
    previous = []
    try:
        with open(ARCHIVE_OUT, encoding="utf-8") as f:
            previous = json.load(f).get("items", [])
    except (FileNotFoundError, ValueError):
        pass
    try:
        members = set(playlist_ids("UUMO" + channel_id[2:]))
    except Exception as e:  # 取れないときは前回の分を引き継ぐ
        print("メンバー限定の一覧をスキップ: %s" % e, file=sys.stderr)
        members = {i["id"] for i in previous if i.get("members")}
    all_ids = list(dict.fromkeys(ids + sorted(members)))

    items = []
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
    items.sort(key=lambda x: (x["date"], x["id"]))
    return {"items": items}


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
