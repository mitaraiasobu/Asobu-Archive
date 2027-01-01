/* ─────────────────────────────────────────────────────────────
   スケジュール（月間カレンダー）
   archive.json（過去の配信・動画・ショート）と schedule.json（配信予定）を
   まとめて表示する。どちらも GitHub Actions が自動更新する。
   日付は日本時間（JST）。
   ───────────────────────────────────────────────────────────── */
(function () {
  var TEXT = {
    ja: { title: "📆 カレンダー", hint: "配信・動画・ショートを日ごとに表示（日本時間）", today: "今日", week: ["日","月","火","水","木","金","土"], live: "配信中", members: "メン限", year: function (y) { return y + "年"; }, month: function (m) { return m + "月"; }, day: function (m, d) { return m + "月" + d + "日"; }, prev: "前の月", next: "次の月", close: "閉じる", yes: "はい", no: "いいえ", bulkOn: "今月全てにチェックする", bulkOff: "今月全てのチェックを外す", askOn: ["本当に全てにチェックしますか？\n元に戻せません。", "本当の本当に全てにチェックしますか？\n元に戻せません。"], askOff: ["本当に全てのチェックを解除しますか？\n元に戻せません。", "本当の本当に全てのチェックを解除しますか？\n元に戻せません。"], collab: "※第五人格のコラボ配信でタイトルに「アーカイブ」と書いてあるものは、遊目線のゲームプレイ映像です。\n「アーカイブ」と書いていないものは、配信の最後に30分雑談があります。", count: "チェック", save: "📷 チェックありで画像を保存する", savePlain: "チェックなしで画像を保存する", saving: "画像を作成中…", saveError: "画像を作れませんでした。もう一度お試しください。", doneDay: function (m, d) { return m + "月" + d + "日 コンプリート！"; }, doneMonth: function (y, m) { return y + "年" + m + "月 コンプリート！"; }, doneYear: function (y) { return y + "年 全部コンプリート！"; }, thanks: { day: "いっぱい見てくれてありがとう🤍", month: "ひと月まるごと寿命献上🤍", year: "一年ぶんの寿命、たしかに受け取ったよ🤍" }, auto: "動画を開いたら自動でチェック", on: "ON", off: "OFF", check: "視聴済みにする", uncheck: "視聴済みを外す", note: "視聴済みのチェックは、お使いのブラウザ（localStorage）に保存しています。\n「Cookieとサイトデータ」を削除すると消えてしまうのでご注意ください。" },
    en: { title: "📆 Calendar", hint: "Streams, videos and Shorts by day (JST)", today: "Today", week: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], live: "LIVE", members: "Members", year: function (y) { return String(y); }, month: function (m) { return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m - 1]; }, day: function (m, d) { return m + "/" + d; }, prev: "Previous month", next: "Next month", close: "Close", yes: "Yes", no: "No", bulkOn: "Check all this month", bulkOff: "Uncheck all this month", askOn: ["Check everything?\nThis cannot be undone.", "Are you really, really sure you want to check everything?\nThis cannot be undone."], askOff: ["Uncheck everything?\nThis cannot be undone.", "Are you really, really sure you want to uncheck everything?\nThis cannot be undone."], collab: "* Identity V collab videos with “アーカイブ” (archive) in the title are gameplay from Asobu’s point of view.\nThose without it have 30 minutes of chatting at the end of the stream.", count: "Watched", save: "📷 Save image (with checks)", savePlain: "Save image (no checks)", saving: "Creating image…", saveError: "Could not create the image. Please try again.", doneDay: function (m, d) { return m + "/" + d + " complete!"; }, doneMonth: function (y, m) { return TEXT.en.month(m) + " " + y + " complete!"; }, doneYear: function (y) { return "All of " + y + " complete!"; }, thanks: { day: "Thanks for watching 🤍", month: "A whole month with me 🤍", year: "A whole year with me 🤍" }, auto: "Auto-check videos I open", on: "ON", off: "OFF", check: "Mark as watched", uncheck: "Unmark as watched", note: "Watched marks are saved in this browser (localStorage).\nPlease note that deleting \"Cookies and site data\" will erase them." },
    ko: { title: "📆 캘린더", hint: "방송·영상·쇼츠를 날짜별로 표시 (일본 시간)", today: "오늘", week: ["일","월","화","수","목","금","토"], live: "방송 중", members: "멤버십", year: function (y) { return y + "년"; }, month: function (m) { return m + "월"; }, day: function (m, d) { return m + "월 " + d + "일"; }, prev: "이전 달", next: "다음 달", close: "닫기", yes: "네", no: "아니요", bulkOn: "이번 달 모두 체크", bulkOff: "이번 달 체크 모두 해제", askOn: ["정말 모두 체크할까요?\n되돌릴 수 없어요.", "정말 정말로 모두 체크할까요?\n되돌릴 수 없어요."], askOff: ["정말 체크를 모두 해제할까요?\n되돌릴 수 없어요.", "정말 정말로 체크를 모두 해제할까요?\n되돌릴 수 없어요."], collab: "※제5인격 콜라보 방송 중 제목에 「アーカイブ」(아카이브)라고 적힌 영상은 아소부 시점의 게임 플레이 영상이에요.\n「アーカイブ」가 없는 영상은 방송 마지막에 30분 잡담이 있어요.", count: "체크", save: "📷 이미지 저장 (체크 포함)", savePlain: "이미지 저장 (체크 없음)", saving: "이미지 만드는 중…", saveError: "이미지를 만들지 못했어요. 다시 시도해 주세요.", doneDay: function (m, d) { return m + "월 " + d + "일 컴플리트!"; }, doneMonth: function (y, m) { return y + "년 " + m + "월 컴플리트!"; }, doneYear: function (y) { return y + "년 전부 컴플리트!"; }, thanks: { day: "많이 봐줘서 고마워🤍", month: "한 달을 함께해줘서 고마워🤍", year: "일 년을 함께해줘서 고마워🤍" }, auto: "영상을 열면 자동으로 체크", on: "ON", off: "OFF", check: "시청 완료로 표시", uncheck: "시청 완료 해제", note: "시청 체크는 사용 중인 브라우저(localStorage)에 저장돼요.\n\"쿠키 및 사이트 데이터\"를 삭제하면 사라지니 주의해 주세요." }
  };

  function $id(id) { return document.getElementById(id); }
  function text() {
    var lang = (typeof state !== "undefined" && state.lang) || "ja";
    return TEXT[lang] || TEXT.ja;
  }
  // 日本時間の { y, m, d }
  function jst(ms) {
    var t = new Date(ms + 9 * 3600 * 1000);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  }

  // 視聴済みの記録はブラウザの localStorage に保存する
  var WATCHED_KEY = "asobuWatched";      // { 動画ID: チェックした時刻 }
  var AUTO_KEY = "asobuAutoCheck";       // "0" なら自動チェックしない（初期はON）
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* 保存できない環境では画面内だけ */ }
  }
  function readWatched() {
    try { return JSON.parse(localStorage.getItem(WATCHED_KEY)) || {}; } catch (e) { return {}; }
  }
  var watched = readWatched();
  var autoCheck = true;
  try { autoCheck = localStorage.getItem(AUTO_KEY) !== "0"; } catch (e) { }

  // まだ始まっていない枠はチェックの対象外
  function canCheck(it) { return new Date(it.date).getTime() <= Date.now(); }

  function setWatched(id, on) {
    watched = readWatched();
    var target = (items || []).filter(function (it) { return it.id === id; })[0];
    var before = target ? completion(jst(new Date(target.date).getTime())) : null;
    if (on) watched[id] = Date.now(); else delete watched[id];
    store(WATCHED_KEY, JSON.stringify(watched));
    refreshMarks();
    if (!on || !before) return;
    // 今回のチェックで新しくコンプリートしたものをお祝い（いちばん大きいものだけ）
    var p = jst(new Date(target.date).getTime());
    var after = completion(p);
    var level = after.year && !before.year ? "year" : after.month && !before.month ? "month" : after.day && !before.day ? "day" : null;
    var keys = [];
    if (after.month) keys.push(p.y + "-" + p.m);
    if (after.year) keys.push(String(p.y));
    markCelebrated(keys);
    if (level) whenVisible(function () { celebrate(level, p); });
  }

  function bulkTargets() {
    return monthItems(view.y, view.m).filter(canCheck);
  }
  function allWatched(list) {
    return list.length > 0 && list.every(function (it) { return !!watched[it.id]; });
  }

  // 表示中の月をまとめてチェック／解除する
  function setMonth(list, on) {
    if (!list.length) return;
    var p = jst(new Date(list[0].date).getTime());
    watched = readWatched();
    var before = { month: monthDone(p.y, p.m), year: yearDone(p.y) };
    list.forEach(function (it) {
      if (!on) delete watched[it.id];
      else if (!watched[it.id]) watched[it.id] = Date.now();
    });
    store(WATCHED_KEY, JSON.stringify(watched));
    refreshMarks();
    if (!on) return;
    var level = !before.year && yearDone(p.y) ? "year" : !before.month && monthDone(p.y, p.m) ? "month" : null;
    var keys = [];
    if (monthDone(p.y, p.m)) keys.push(p.y + "-" + p.m);
    if (yearDone(p.y)) keys.push(String(p.y));
    markCelebrated(keys);
    if (level) whenVisible(function () { celebrate(level, p); });
  }

  // 「はい／いいえ」の確認。はい を押したときだけ onYes を呼ぶ
  function ask(message, L, onYes) {
    closeAsk();
    var box = el("div", "cal-ask"), panel = el("div", "cal-ask__panel"), row = el("div", "cal-ask__row");
    panel.setAttribute("role", "alertdialog");
    panel.setAttribute("aria-modal", "true");
    panel.appendChild(el("p", "cal-ask__text", message));
    var yes = el("button", "cal-ask__btn cal-ask__btn--yes", L.yes);
    var no = el("button", "cal-ask__btn", L.no);
    yes.type = no.type = "button";
    // 2回目の確認が出た直後の連打で通ってしまわないようにする
    yes.disabled = true;
    setTimeout(function () { yes.disabled = false; }, 600);
    yes.addEventListener("click", function () { closeAsk(); onYes(); });
    no.addEventListener("click", closeAsk);
    box.addEventListener("click", function (e) { if (e.target === box) closeAsk(); });
    row.appendChild(yes);
    row.appendChild(no);
    panel.appendChild(row);
    box.appendChild(panel);
    document.body.appendChild(box);
    no.focus();
  }
  function closeAsk() {
    document.querySelectorAll(".cal-ask").forEach(function (b) { b.remove(); });
  }

  function onBulk() {
    closeSheet();
    var L = text(), list = bulkTargets(), on = !allWatched(list), q = on ? L.askOn : L.askOff;
    ask(q[0], L, function () {
      ask(q[1], L, function () { setMonth(list, on); });
    });
  }

  // 条件に合う動画が1本以上あって、全部チェック済みなら true
  function isComplete(match) {
    var list = (items || []).filter(function (it) { var p = jst(new Date(it.date).getTime()); return match(p); });
    return list.length > 0 && list.every(function (it) { return canCheck(it) && !!watched[it.id]; });
  }
  // 配信枠は当日に増えることがあるので、月と年は期間が終わってから（日本時間）コンプリート扱いにする
  function monthDone(y, m) {
    var now = jst(Date.now());
    if (y > now.y || (y === now.y && m >= now.m)) return false;
    return isComplete(function (p) { return p.y === y && p.m === m; });
  }
  function yearDone(y) {
    if (y >= jst(Date.now()).y) return false;
    return isComplete(function (p) { return p.y === y; });
  }

  // お祝い済みの月・年（{ "2026-12": true, "2026": true }）
  var CELEBRATED_KEY = "asobuCelebrated";
  function readCelebrated() {
    try { return JSON.parse(localStorage.getItem(CELEBRATED_KEY)) || {}; } catch (e) { return {}; }
  }
  function markCelebrated(keys) {
    var done = readCelebrated();
    keys.forEach(function (k) { done[k] = true; });
    store(CELEBRATED_KEY, JSON.stringify(done));
  }

  // 期間中に全部チェックしていた月・年は、終わったあと最初にスケジュールを開いたときにお祝いする
  function celebrateFinished() {
    if (!items || location.hash !== "#schedule") return;
    var done = readCelebrated(), months = {}, years = {};
    items.forEach(function (it) {
      var p = jst(new Date(it.date).getTime());
      months[p.y + "-" + p.m] = p;
      years[p.y] = p;
    });
    var newYears = Object.keys(years).filter(function (k) { return !done[k] && yearDone(years[k].y); });
    var newMonths = Object.keys(months).filter(function (k) { return !done[k] && monthDone(months[k].y, months[k].m); });
    if (!newYears.length && !newMonths.length) return;
    markCelebrated(newYears.concat(newMonths));
    var level = newYears.length ? "year" : "month";
    var p = level === "year" ? years[newYears[newYears.length - 1]] : months[newMonths[newMonths.length - 1]];
    whenVisible(function () { celebrate(level, p); });
  }
  function completion(d) {
    return {
      day: isComplete(function (p) { return p.y === d.y && p.m === d.m && p.d === d.d; }),
      month: monthDone(d.y, d.m),
      year: yearDone(d.y)
    };
  }

  // 自動チェックは別タブで動画を開いた瞬間に付くので、戻ってきてからお祝いする
  function whenVisible(fn) {
    setTimeout(function () {
      if (!document.hidden) return fn();
      document.addEventListener("visibilitychange", function once() {
        if (document.hidden) return;
        document.removeEventListener("visibilitychange", once);
        fn();
      });
    }, 250);
  }

  function celebrate(level, p) {
    var L = text();
    var old = document.querySelector(".cal-fx");
    if (old) old.remove();
    var layer = el("div", "cal-fx cal-fx--" + level);   // 画面操作は邪魔しない（pointer-events:none）
    var banner = el("div", "cal-fx__banner");
    banner.setAttribute("role", "status");
    banner.appendChild(el("div", "cal-fx__icon", { day: "🤍", month: "👑", year: "🏆" }[level]));
    banner.appendChild(el("div", "cal-fx__title", level === "day" ? L.doneDay(p.m, p.d) : level === "month" ? L.doneMonth(p.y, p.m) : L.doneYear(p.y)));
    banner.appendChild(el("div", "cal-fx__sub", L.thanks[level]));
    layer.appendChild(banner);
    document.body.appendChild(layer);
    var time = { day: 2200, month: 3800, year: 5600 }[level];
    setTimeout(function () { layer.remove(); }, time);

    var still = document.body.classList.contains("no-anim") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !layer.animate) return;
    var W = window.innerWidth, H = window.innerHeight;
    function particle(ch, color, size, frames, duration, delay) {
      var e = el("span", "cal-fx__p", ch);
      e.style.color = color;
      e.style.fontSize = size + "px";
      layer.appendChild(e);
      e.animate(frames, { duration: duration, delay: delay || 0, easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" });
    }
    function at(x, y, scale, rot, opacity) {
      return { transform: "translate(" + x + "px," + y + "px) scale(" + scale + ") rotate(" + rot + "deg)", opacity: opacity };
    }
    function burst(cx, cy, count, chars, colors, radius, delay) {
      for (var i = 0; i < count; i++) {
        var a = Math.PI * 2 * i / count, r = radius * (.6 + Math.random() * .5);
        var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        particle(chars[i % chars.length], colors[i % colors.length], 14 + Math.random() * 14,
          [at(cx, cy, .3, 0, 0), { offset: .15, opacity: 1 }, at(x, y, 1, 90, 1), at(x, y + 50, .6, 160, 0)], 1500, delay);
      }
    }
    function rain(count, chars, colors, span) {
      for (var i = 0; i < count; i++) {
        var x = Math.random() * W, drift = x + (Math.random() - .5) * 120;
        particle(chars[i % chars.length], colors[i % colors.length], 14 + Math.random() * 16,
          [at(x, -40, 1, 0, 1), { offset: .85, opacity: 1 }, at(drift, H + 40, 1, (Math.random() - .5) * 540, 0)],
          2000 + Math.random() * 1200, Math.random() * span);
      }
    }
    var pink = ["#ff5fae", "#ff9fd0", "#ffffff"];
    var gold = ["#ffd76a", "#fff1b8", "#ff5fae", "#8ad7ff"];
    if (level === "day") {
      burst(W / 2, H / 2, 16, ["♥", "♡"], pink, Math.min(W, H) * .3);
    } else if (level === "month") {
      rain(60, ["♥", "♡", "✦"], pink.concat("#ffd76a"), 1400);
      burst(W / 2, H / 2, 24, ["✦", "♥"], pink.concat("#ffd76a"), Math.min(W, H) * .4);
    } else {
      rain(80, ["■", "▲", "●", "♥"], gold, 2600);
      [[.5, .35], [.2, .25], [.8, .3], [.3, .7], [.72, .68]].forEach(function (f, i) {
        burst(W * f[0], H * f[1], 22, ["★", "✦", "♥"], gold, Math.min(W, H) * .28, i * 550);
      });
    }
  }

  // 画面を描き直さず、チェックの見た目だけ更新する
  function refreshMarks() {
    var L = text();
    // その日の動画を全部チェックしたら、日付の数字をピンクにする
    document.querySelectorAll("[data-day-ids]").forEach(function (cell) {
      var all = cell.getAttribute("data-day-ids").split(",").every(function (id) { return !!watched[id]; });
      cell.classList.toggle("cal-day--done", all);
    });
    // 月・年をコンプリートしたらカレンダーを豪華にする
    var card = document.querySelector(".cal-card");
    if (card && items) {
      var mDone = monthDone(view.y, view.m), yDone = yearDone(view.y);
      card.classList.toggle("cal-card--month", mDone);
      card.classList.toggle("cal-card--year", yDone);
      Array.prototype.forEach.call($id("calMonth").options, function (o) {
        o.textContent = L.month(Number(o.value)) + (monthDone(view.y, Number(o.value)) ? " 👑" : "");
      });
      $id("calMonth2").innerHTML = $id("calMonth").innerHTML;
      $id("calMonth2").value = view.m;
      Array.prototype.forEach.call($id("calYear").options, function (o) {
        o.textContent = L.year(Number(o.value)) + (yearDone(Number(o.value)) ? " 🏆" : "");
      });
      $id("calYear2").innerHTML = $id("calYear").innerHTML;
      $id("calYear2").value = view.y;
    }
    // 一括ボタン：表示中の月でチェックできる動画（未来の予定は除く）が全部チェック済みなら「解除」になる
    var bulk = $id("calBulk");
    if (bulk) {
      var targets = bulkTargets();
      bulk.hidden = !targets.length;
      bulk.textContent = allWatched(targets) ? L.bulkOff : L.bulkOn;
      bulk.classList.toggle("is-off", allWatched(targets));
    }
    var count = $id("calCount");
    if (count) {
      var month = monthItems(view.y, view.m);
      var n = month.filter(function (it) { return !!watched[it.id]; }).length;
      count.textContent = month.length ? "✓ " + L.count + " " + n + "/" + month.length : "";
    }
    document.querySelectorAll("[data-vid]").forEach(function (e) {
      var on = !!watched[e.getAttribute("data-vid")];
      e.classList.toggle("is-watched", on);
      if (e.classList.contains("cal-check")) {
        e.setAttribute("aria-pressed", on ? "true" : "false");
        e.title = on ? L.uncheck : L.check;
        e.setAttribute("aria-label", e.title);
      }
    });
  }

  function markOnOpen(a, it) {
    function mark(e) {
      if (e.type === "auxclick" && e.button !== 1) return;
      if (autoCheck && canCheck(it)) setWatched(it.id, true);
    }
    a.addEventListener("click", mark);
    a.addEventListener("auxclick", mark);
  }

  // サムネイル（視聴済みなら右下に✓）
  function thumbBox(it) {
    var box = el("span", "cal-thumb");
    box.setAttribute("data-vid", it.id);
    box.appendChild(thumb(it));
    return box;
  }

  // リンク＋チェックボタン
  function entry(it, L) {
    var wrap = el("div", "cal-entry");
    wrap.setAttribute("data-vid", it.id);
    wrap.appendChild(link(it, L));
    if (canCheck(it)) {
      var b = el("button", "cal-check", "✓");
      b.type = "button";
      b.setAttribute("data-vid", it.id);
      b.addEventListener("click", function () { setWatched(it.id, !watched[it.id]); });
      wrap.appendChild(b);
    }
    return wrap;
  }

  var today = jst(Date.now());
  var view = { y: today.y, m: today.m };
  var items = null;
  var loading = false;
  var compact = false;

  function getJson(url) {
    return fetch(url + "?t=" + Math.floor(Date.now() / 600000), { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function load() {
    if (loading) return;
    loading = true;
    Promise.all([getJson("./archive.json"), getJson("./schedule.json")]).then(function (res) {
      var map = {};
      ((res[0] && res[0].items) || []).forEach(function (it) {
        map[it.id] = { id: it.id, title: it.title, date: it.date, members: it.members, upcoming: it.upcoming };
      });
      // まだ始まっていない枠は、配信予定のほうが新しい情報なので上書きする
      ((res[1] && res[1].items) || []).forEach(function (it) {
        var old = map[it.id];
        if (old && !old.upcoming) { old.schedule = it; return; }
        map[it.id] = { id: it.id, title: it.title, date: it.actualStart || it.start, members: it.members, schedule: it };
      });
      items = Object.keys(map).map(function (k) { return map[k]; })
        .filter(asobuIsShownTitle)
        .sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
      loading = false;
      render();
      celebrateFinished();
    });
  }

  // 表示する月の一覧（通し番号 = 年*12+月-1）。動画が1本もない月は飛ばす。
  // 今月だけは「今日」に戻れるように常に含める。
  function monthKeys() {
    var now = jst(Date.now()), set = {};
    set[now.y * 12 + now.m - 1] = true;
    (items || []).forEach(function (it) {
      var p = jst(new Date(it.date).getTime());
      set[p.y * 12 + p.m - 1] = true;
    });
    return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
  }
  function showKey(k) {
    view = { y: Math.floor(k / 12), m: k % 12 + 1 };
    render();
  }

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function thumb(it) {
    var img = el("img");
    img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(it.id) + "/mqdefault.jpg";
    img.alt = "";
    img.loading = "lazy";
    return img;
  }

  function titleBox(it, L) {
    var box = el("div", "cal-item__title");
    if (it.schedule && asobuIsLiveNow(it.schedule)) box.appendChild(el("span", "cal-item__tag cal-item__tag--live", L.live));
    if (it.members) box.appendChild(el("span", "cal-item__tag", L.members));
    box.appendChild(document.createTextNode(it.title));
    return box;
  }

  function videoUrl(it) { return "https://www.youtube.com/watch?v=" + encodeURIComponent(it.id); }

  function link(it, L) {
    var a = el("a", "cal-item");
    a.href = videoUrl(it);
    a.target = "_blank";
    a.rel = "noopener";
    a.title = it.title;
    markOnOpen(a, it);
    a.appendChild(thumb(it));
    a.appendChild(titleBox(it, L));
    return a;
  }

  function closeSheet() {
    document.querySelectorAll(".cal-sheet, .cal-pop").forEach(function (s) { s.remove(); });
  }

  // PC版：日のマスがその場で横に伸び、サムネの位置はそのままで横にチェックボタンを出す
  var CHECK_W = 40;
  function openPop(cell, d, list, L) {
    closeSheet();
    var card = cell.offsetParent;
    var img = cell.querySelector("img");
    // ページに拡大率（zoom）がかかっていてもずれないよう、offset系（レイアウト上の値）で位置を決める
    var grid = $id("calGrid");
    var toLeft = cell.offsetLeft + cell.offsetWidth + CHECK_W > grid.offsetLeft + grid.offsetWidth + 1;  // 右端の列は左へ
    var pop = el("div", cell.className + " cal-pop" + (toLeft ? " cal-pop--left" : ""));
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", L.day(view.m, d));
    pop.setAttribute("data-owner-day", d);
    var ids = cell.getAttribute("data-day-ids");
    if (ids) pop.setAttribute("data-day-ids", ids);
    pop.style.left = (cell.offsetLeft - (toLeft ? CHECK_W : 0)) + "px";
    pop.style.top = cell.offsetTop + "px";
    pop.style.width = (cell.offsetWidth + CHECK_W) + "px";
    pop.style.minHeight = cell.offsetHeight + "px";
    pop.style.setProperty("--tw", img.offsetWidth + "px");
    pop.appendChild(el("span", "cal-day__num", d));
    var titles = [];
    list.forEach(function (it) {
      var row = el("div", "cal-item");
      function anchor(cls, child) {
        var a = el("a", cls);
        a.href = videoUrl(it);
        a.target = "_blank";
        a.rel = "noopener";
        a.title = list.length > 1 ? "" : it.title;
        markOnOpen(a, it);
        a.appendChild(child);
        return a;
      }
      var thumbLink = anchor("cal-pop__thumb", thumbBox(it));
      thumbLink.setAttribute("aria-label", it.title);
      row.appendChild(thumbLink);
      if (canCheck(it)) {
        var b = el("button", "cal-check", "✓");
        b.type = "button";
        b.setAttribute("data-vid", it.id);
        b.addEventListener("click", function () { setWatched(it.id, !watched[it.id]); });
        row.appendChild(b);
      }
      var title = titleBox(it, L);
      row.appendChild(anchor("cal-pop__title", title));
      titles.push(title);
      pop.appendChild(row);
    });
    card.appendChild(pop);
    // 開いた枠では「…」を出さず、全タイトルを1秒後から流す（最初の1秒は止まって見せる）
    titles.forEach(function (t) { marquee(t).start(); });
    refreshMarks();
    var still = document.body.classList.contains("no-anim");
    if (!still && pop.animate) {
      var from = toLeft ? "inset(0 0 0 " + CHECK_W + "px round 10px)" : "inset(0 " + CHECK_W + "px 0 0 round 10px)";
      pop.animate([{ clipPath: from }, { clipPath: "inset(0 0 0 0 round 10px)" }], { duration: 160, easing: "ease-out" });
    }
  }

  function openSheet(label, list, L) {
    closeSheet();
    var sheet = el("div", "cal-sheet");
    var panel = el("div", "cal-sheet__panel");
    var head = el("div", "cal-sheet__head");
    head.appendChild(el("span", "", label));
    var close = el("button", "cal-sheet__close", "✕");
    close.type = "button";
    close.setAttribute("aria-label", L.close);
    close.addEventListener("click", closeSheet);
    head.appendChild(close);
    panel.appendChild(head);
    list.forEach(function (it) { panel.appendChild(entry(it, L)); });
    sheet.appendChild(panel);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
    document.body.appendChild(sheet);
    refreshMarks();
  }

  function render() {
    var grid = $id("calGrid");
    if (!grid) return;
    var L = text();
    var keys = monthKeys(), here = view.y * 12 + view.m - 1;

    $id("calHeading").textContent = L.title;
    
    $id("calToday").textContent = L.today;
    $id("calPrev").setAttribute("aria-label", L.prev);
    $id("calNext").setAttribute("aria-label", L.next);
    $id("calPrev").disabled = here <= keys[0];
    $id("calNext").disabled = here >= keys[keys.length - 1];

    var ys = $id("calYear"), ms = $id("calMonth");
    ys.innerHTML = "";
    var years = [], months = [];
    keys.forEach(function (k) {
      var y = Math.floor(k / 12);
      if (years.indexOf(y) === -1) years.push(y);
      if (y === view.y) months.push(k % 12 + 1);
    });
    years.forEach(function (y) { ys.add(new Option(L.year(y), y)); });
    ys.value = view.y;
    ms.innerHTML = "";
    months.forEach(function (m) { ms.add(new Option(L.month(m), m)); });
    ms.value = view.m;

    $id("calNote").textContent = L.note;
    $id("calAutoLabel").textContent = L.auto;
    var sw = $id("calAuto");
    sw.textContent = autoCheck ? L.on : L.off;
    sw.setAttribute("aria-pressed", autoCheck ? "true" : "false");

    $id("calToday2").textContent = L.today;
    ["calPrev", "calNext"].forEach(function (id) {
      $id(id + "2").disabled = $id(id).disabled;
      $id(id + "2").setAttribute("aria-label", $id(id).getAttribute("aria-label"));
    });
    ["calYear", "calMonth"].forEach(function (id) {
      $id(id + "2").innerHTML = $id(id).innerHTML;
      $id(id + "2").value = $id(id).value;
    });
    if (!saving) { $id("calSave").textContent = L.save; $id("calSavePlain").textContent = L.savePlain; }

    // コラボ配信の注意書きは、該当する動画がある月にだけ出す
    var note = $id("calCollab");
    note.textContent = L.collab;
    note.hidden = !monthItems(view.y, view.m).some(function (it) {
      return /第[五5]人格|identityv/i.test(it.title) && it.title.indexOf("アーカイブ") !== -1;
    });

    var week = $id("calWeek");
    week.innerHTML = "";
    L.week.forEach(function (w) { week.appendChild(el("span", "", w)); });

    var byDay = {};
    (items || []).forEach(function (it) {
      var p = jst(new Date(it.date).getTime());
      if (p.y === view.y && p.m === view.m) (byDay[p.d] = byDay[p.d] || []).push(it);
    });

    var now = jst(Date.now());
    var first = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
    var days = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();

    closeSheet();
    grid.innerHTML = "";
    grid.classList.toggle("cal-grid--compact", compact);
    for (var i = 0; i < first; i++) grid.appendChild(el("div", "cal-day cal-day--blank"));
    for (var d = 1; d <= days; d++) grid.appendChild(dayCell(d, byDay[d] || [], now, L));
    refreshMarks();
  }

  function dayCell(d, list, now, L) {
    var cell = el(list.length ? "button" : "div", "cal-day");
    if (view.y === now.y && view.m === now.m && d === now.d) cell.classList.add("cal-day--today");
    if (list.length > 1) cell.classList.add("cal-day--multi");
    cell.appendChild(el("span", "cal-day__num", d));
    if (!list.length) {
      cell.classList.add("cal-day--empty");
      return cell;
    }
    cell.type = "button";
    cell.classList.add("cal-day--btn");
    if (list.every(canCheck)) cell.setAttribute("data-day-ids", list.map(function (it) { return it.id; }).join(","));
    var shown = compact ? list.slice(0, 3) : list;
    shown.forEach(function (it) {
      var row = el("span", "cal-item");
      row.appendChild(thumbBox(it));
      // 狭い画面で複数あるときはサムネイルだけ
      if (!compact || list.length === 1) {
        var title = titleBox(it, L);
        row.appendChild(title);
        if (!compact && list.length > 1) scrollOnHover(row, title);
      }
      cell.appendChild(row);
    });
    if (list.length > shown.length) cell.appendChild(el("span", "cal-day__more", "+" + (list.length - shown.length)));
    cell.addEventListener("click", function () {
      if (compact) openSheet(L.day(view.m, d), list, L);
      else openPop(cell, d, list, L);
    });
    return cell;
  }

  // タイトルを1行にして、左へゆっくり流すための部品
  function marquee(title) {
    var inner = el("span", "cal-item__scroll");
    while (title.firstChild) inner.appendChild(title.firstChild);
    title.appendChild(inner);
    var anim = null;
    return {
      start: function () {
        var over = title.scrollWidth - title.clientWidth;  // はみ出している幅
        if (over <= 0 || !inner.animate) return;
        title.classList.add("is-scrolling");
        var move = over / 35 * 1000;          // 1秒あたり35px
        var total = move + 2000;              // 読み始めと読み終わりに1秒ずつ止まる
        anim = inner.animate([
          { transform: "translateX(0)" },
          { transform: "translateX(0)", offset: 1000 / total },
          { transform: "translateX(" + -over + "px)", offset: (1000 + move) / total },
          { transform: "translateX(" + -over + "px)" }
        ], { duration: total, iterations: Infinity });
      },
      stop: function () {
        if (anim) anim.cancel();
        anim = null;
        title.classList.remove("is-scrolling");
      }
    };
  }

  // 日のマス（複数ある日）：マウスを載せている間だけ流す
  function scrollOnHover(row, title) {
    var m = marquee(title);
    row.addEventListener("mouseenter", m.start);
    row.addEventListener("mouseleave", m.stop);
  }

  // 「今日」を押したら、今日のマスの枠に白い光を3秒間ぐるぐる回す
  var spotTimer = null;
  function spotToday() {
    var cell = document.querySelector("#calGrid .cal-day--today");
    if (!cell) return;
    clearTimeout(spotTimer);
    cell.classList.remove("cal-day--spot");
    void cell.offsetWidth;  // 連続で押したときも最初から回す
    cell.classList.add("cal-day--spot");
    cell.scrollIntoView({ block: "nearest", behavior: "smooth" });
    spotTimer = setTimeout(function () { cell.classList.remove("cal-day--spot"); }, 3000);
  }

  // 前後の「動画がある月」へ移動する
  function move(delta) {
    var here = view.y * 12 + view.m - 1;
    var list = monthKeys().filter(function (k) { return delta > 0 ? k > here : k < here; });
    if (list.length) showKey(delta > 0 ? list[0] : list[list.length - 1]);
  }

  // 年を選んだら、その年の中で今の月にいちばん近い「動画がある月」を表示する
  function pickYear(y) {
    var want = y * 12 + view.m - 1;
    var list = monthKeys().filter(function (k) { return Math.floor(k / 12) === y; });
    list.sort(function (a, b) { return Math.abs(a - want) - Math.abs(b - want); });
    if (list.length) showKey(list[0]);
  }

  function monthItems(y, m) {
    return (items || []).filter(function (it) { var p = jst(new Date(it.date).getTime()); return p.y === y && p.m === m; });
  }

  /* ── 表示中の月を画像にして保存する ───────────────────────── */
  var saving = false;

  function loadImage(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.crossOrigin = "anonymous";   // canvas に描いて書き出すために必要
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function clipText(g, str, max) {
    if (g.measureText(str).width <= max) return str;
    var chars = Array.from(str);
    while (chars.length && g.measureText(chars.join("") + "…").width > max) chars.pop();
    return chars.join("") + "…";
  }

  function drawCalendar(withChecks) {
    var L = text(), y = view.y, m = view.m, list = monthItems(y, m);
    var marks = withChecks ? readWatched() : {};
    var byDay = {};
    list.forEach(function (it) { var d = jst(new Date(it.date).getTime()).d; (byDay[d] = byDay[d] || []).push(it); });
    return Promise.all(list.map(function (it) {
      // 画面で読み込んだ画像のキャッシュ（CORSなし）と混ざらないように別のURLにする
      return loadImage("https://i.ytimg.com/vi/" + encodeURIComponent(it.id) + "/mqdefault.jpg?save=1");
    })).then(function (images) {
      var thumbs = {};
      list.forEach(function (it, i) { thumbs[it.id] = images[i]; });

      var PAD = 30, GAP = 8, CW = 200, TW = CW - 12, TH = Math.round(TW * 9 / 16), ITEM = TH + 30;
      var W = PAD * 2 + CW * 7 + GAP * 6, HEAD = 120, WEEK = 34, FOOT = 50;
      var first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      var days = new Date(Date.UTC(y, m, 0)).getUTCDate();
      var rows = Math.ceil((first + days) / 7), heights = [];
      for (var r = 0; r < rows; r++) {
        var most = 0;
        for (var c = 0; c < 7; c++) { var d0 = r * 7 + c - first + 1; if (byDay[d0]) most = Math.max(most, byDay[d0].length); }
        heights.push(Math.max(96, 34 + most * ITEM));
      }
      var H = HEAD + WEEK + heights.reduce(function (a, b) { return a + b + GAP; }, 0) + FOOT;
      var cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      var g = cv.getContext("2d");
      var FONT = "'DotGothic16', 'Noto Sans JP', sans-serif";
      var monthComplete = withChecks && monthDone(y, m);

      g.fillStyle = "#151216";
      g.fillRect(0, 0, W, H);
      g.textBaseline = "middle";
      g.textAlign = "left";
      g.fillStyle = "#fff";
      g.font = "bold 40px " + FONT;
      g.fillText(L.year(y) + " " + L.month(m) + (monthComplete ? " 👑" : ""), PAD, 58);
      g.font = "18px " + FONT;
      g.fillStyle = "#ff9fd0";
      g.fillText("遊アーカイブ⋈🦝　御手洗 遊", PAD, 98);
      if (withChecks) {
        var n = list.filter(function (it) { return !!marks[it.id]; }).length;
        g.textAlign = "right";
        g.font = "bold 34px " + FONT;
        g.fillStyle = "#ff5fae";
        g.fillText("✓ " + L.count + " " + n + "/" + list.length, W - PAD, 62);
      }

      g.textAlign = "center";
      g.font = "bold 18px " + FONT;
      L.week.forEach(function (w, i) {
        g.fillStyle = i === 0 ? "#ff8a9d" : i === 6 ? "#8ab8ff" : "#aaa";
        g.fillText(w, PAD + i * (CW + GAP) + CW / 2, HEAD + WEEK / 2);
      });

      var top = HEAD + WEEK;
      for (var row = 0; row < rows; row++) {
        for (var col = 0; col < 7; col++) {
          var d = row * 7 + col - first + 1;
          if (d < 1 || d > days) continue;
          var x = PAD + col * (CW + GAP), items_ = byDay[d] || [];
          var done = withChecks && items_.length > 0 && items_.every(function (it) { return canCheck(it) && !!marks[it.id]; });
          roundRect(g, x, top, CW, heights[row], 12);
          g.fillStyle = "#1f1b21";
          g.fill();
          g.lineWidth = done ? 3 : 1;
          g.strokeStyle = done ? "#ff7abf" : "rgba(255,122,191,.2)";
          g.stroke();
          g.textAlign = "left";
          g.font = "bold 18px " + FONT;
          g.fillStyle = done ? "#ff5fae" : items_.length ? "#fff" : "rgba(255,255,255,.25)";
          g.fillText(String(d), x + 10, top + 18);

          items_.forEach(function (it, i) {
            var tx = x + 6, ty = top + 32 + i * ITEM, on = !!marks[it.id], img = thumbs[it.id];
            g.save();
            roundRect(g, tx, ty, TW, TH, 8);
            g.clip();
            g.fillStyle = "#333";
            g.fillRect(tx, ty, TW, TH);
            g.globalAlpha = on ? 0.75 : 1;
            if (img) g.drawImage(img, tx, ty, TW, TH);
            g.restore();
            if (on) {
              var bx = tx + TW - 15, by = ty + TH - 15;
              g.beginPath();
              g.arc(bx, by, 11, 0, Math.PI * 2);
              g.fillStyle = "#ff5fae";
              g.fill();
              g.lineWidth = 1.5;
              g.strokeStyle = "#fff";
              g.stroke();
              g.textAlign = "center";
              g.fillStyle = "#fff";
              g.font = "bold 14px sans-serif";
              g.fillText("✓", bx, by + 1);
            }
            g.textAlign = "left";
            g.font = "13px sans-serif";
            g.fillStyle = "#eee";
            g.fillText(clipText(g, (it.members ? "[" + L.members + "] " : "") + it.title, TW), tx, ty + TH + 14);
          });
        }
        top += heights[row] + GAP;
      }
      if (monthComplete) {
        g.lineWidth = 8;
        g.strokeStyle = "#ff7abf";
        g.strokeRect(4, 4, W - 8, H - 8);
      }
      return cv;
    });
  }

  function saveImage(withChecks) {
    if (saving || items === null) return;
    saving = true;
    var L = text(), button = $id(withChecks ? "calSave" : "calSavePlain");
    var name = "asobu-calendar-" + view.y + "-" + ("0" + view.m).slice(-2) + (withChecks ? "" : "-nocheck") + ".png";
    button.textContent = L.saving;
    function finish() { saving = false; render(); }
    drawCalendar(withChecks).then(function (cv) {
      return new Promise(function (resolve, reject) {
        cv.toBlob(function (b) { if (b) resolve(b); else reject(new Error("toBlob failed")); }, "image/png");
      });
    }).then(function (blob) {
      // スマホは共有メニュー（写真に保存できる）、PCはそのままダウンロード
      var file = window.File ? new File([blob], name, { type: "image/png" }) : null;
      if (file && window.matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file] }).catch(function (e) {
          if (e && e.name !== "AbortError") download(blob, name);
        });
      }
      download(blob, name);
    }).then(finish, function () { finish(); window.alert(L.saveError); });
  }

  function download(blob, name) {
    var a = el("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }

  window.renderScheduleCalendar = function () {
    if (items === null) load();
    render();
  };

  if (!$id("calGrid")) return;
  $id("calAuto").addEventListener("click", function () {
    autoCheck = !autoCheck;
    store(AUTO_KEY, autoCheck ? "1" : "0");
    render();
  });
  // 別のタブで変更したぶんも反映する
  window.addEventListener("storage", function (e) {
    if (e.key === WATCHED_KEY) { watched = readWatched(); refreshMarks(); }
    if (e.key === AUTO_KEY) { autoCheck = e.newValue !== "0"; render(); }
  });
  // 下の操作ボタン：月によってカレンダーの高さが変わるので、
  // 押したボタンが画面の同じ位置に残るようにスクロールを合わせる
  function keepInPlace(node, change) {
    var before = node.getBoundingClientRect().top;
    change();
    var diff = node.getBoundingClientRect().top - before;
    if (diff) window.scrollBy({ top: diff, behavior: "instant" });
  }
  ["Prev", "Next", "Today"].forEach(function (k) {
    var button = $id("cal" + k + "2");
    button.addEventListener("click", function () {
      keepInPlace(button, function () { $id("cal" + k).click(); });
    });
  });
  $id("calYear2").addEventListener("change", function () {
    var select = this;
    keepInPlace(select, function () { pickYear(Number(select.value)); });
  });
  $id("calMonth2").addEventListener("change", function () {
    var select = this;
    keepInPlace(select, function () { view.m = Number(select.value); render(); });
  });
  $id("calBulk").addEventListener("click", onBulk);
  $id("calSave").addEventListener("click", function () { saveImage(true); });
  $id("calSavePlain").addEventListener("click", function () { saveImage(false); });
  $id("calPrev").addEventListener("click", function () { move(-1); });
  $id("calNext").addEventListener("click", function () { move(1); });
  $id("calYear").addEventListener("change", function () { pickYear(Number(this.value)); });
  $id("calMonth").addEventListener("change", function () { view.m = Number(this.value); render(); });
  $id("calToday").addEventListener("click", function () { var n = jst(Date.now()); view = { y: n.y, m: n.m }; render(); spotToday(); });

  // 画面が狭いとマスが小さくなるので、タップ方法を切り替える
  var mq = window.matchMedia("(max-width: 820px)");
  compact = mq.matches;
  mq.addEventListener("change", function (e) { compact = e.matches; closeSheet(); render(); });
  window.addEventListener("hashchange", function () {
    closeSheet();
    closeAsk();
    if (location.hash === "#schedule") { window.scrollTo(0, 0); celebrateFinished(); }
  });
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeSheet(); closeAsk(); } });
  // 伸びた枠の外を押したら閉じる
  document.addEventListener("pointerdown", function (e) {
    var pop = document.querySelector(".cal-pop");
    if (pop && !pop.contains(e.target)) pop.remove();
  });
  window.addEventListener("resize", function () {
    var pop = document.querySelector(".cal-pop");
    if (pop) pop.remove();
  });

  window.renderScheduleCalendar();
})();
