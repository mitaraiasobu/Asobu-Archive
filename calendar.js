/* ─────────────────────────────────────────────────────────────
   スケジュール（月間カレンダー）
   archive.json（過去の配信・動画・ショート）と schedule.json（配信予定）を
   まとめて表示する。どちらも GitHub Actions が自動更新する。
   日付は日本時間（JST）。
   ───────────────────────────────────────────────────────────── */
(function () {
  var TEXT = {
    ja: { title: "📆 カレンダー", hint: "配信・動画・ショートを日ごとに表示（日本時間）", today: "今日", week: ["日","月","火","水","木","金","土"], live: "配信中", members: "メン限", year: function (y) { return y + "年"; }, month: function (m) { return m + "月"; }, day: function (m, d) { return m + "月" + d + "日"; }, prev: "前の月", next: "次の月", close: "閉じる", doneDay: function (m, d) { return m + "月" + d + "日 コンプリート！"; }, doneMonth: function (y, m) { return y + "年" + m + "月 コンプリート！"; }, doneYear: function (y) { return y + "年 全部コンプリート！"; }, thanks: { day: "いっぱい見てくれてありがとう🤍", month: "ひと月まるごと寿命献上🤍", year: "一年ぶんの寿命、たしかに受け取ったよ🤍" }, auto: "動画を開いたら自動でチェック", on: "ON", off: "OFF", check: "視聴済みにする", uncheck: "視聴済みを外す", note: "視聴済みのチェックは、お使いのブラウザ（localStorage）に保存しています。\n「Cookieとサイトデータ」を削除すると消えてしまうのでご注意ください。" },
    en: { title: "📆 Calendar", hint: "Streams, videos and Shorts by day (JST)", today: "Today", week: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], live: "LIVE", members: "Members", year: function (y) { return String(y); }, month: function (m) { return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m - 1]; }, day: function (m, d) { return m + "/" + d; }, prev: "Previous month", next: "Next month", close: "Close", doneDay: function (m, d) { return m + "/" + d + " complete!"; }, doneMonth: function (y, m) { return TEXT.en.month(m) + " " + y + " complete!"; }, doneYear: function (y) { return "All of " + y + " complete!"; }, thanks: { day: "Thanks for watching 🤍", month: "A whole month with me 🤍", year: "A whole year with me 🤍" }, auto: "Auto-check videos I open", on: "ON", off: "OFF", check: "Mark as watched", uncheck: "Unmark as watched", note: "Watched marks are saved in this browser (localStorage).\nPlease note that deleting \"Cookies and site data\" will erase them." },
    ko: { title: "📆 캘린더", hint: "방송·영상·쇼츠를 날짜별로 표시 (일본 시간)", today: "오늘", week: ["일","월","화","수","목","금","토"], live: "방송 중", members: "멤버십", year: function (y) { return y + "년"; }, month: function (m) { return m + "월"; }, day: function (m, d) { return m + "월 " + d + "일"; }, prev: "이전 달", next: "다음 달", close: "닫기", doneDay: function (m, d) { return m + "월 " + d + "일 컴플리트!"; }, doneMonth: function (y, m) { return y + "년 " + m + "월 컴플리트!"; }, doneYear: function (y) { return y + "년 전부 컴플리트!"; }, thanks: { day: "많이 봐줘서 고마워🤍", month: "한 달을 함께해줘서 고마워🤍", year: "일 년을 함께해줘서 고마워🤍" }, auto: "영상을 열면 자동으로 체크", on: "ON", off: "OFF", check: "시청 완료로 표시", uncheck: "시청 완료 해제", note: "시청 체크는 사용 중인 브라우저(localStorage)에 저장돼요.\n\"쿠키 및 사이트 데이터\"를 삭제하면 사라지니 주의해 주세요." }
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
      Array.prototype.forEach.call($id("calYear").options, function (o) {
        o.textContent = L.year(Number(o.value)) + (yearDone(Number(o.value)) ? " 🏆" : "");
      });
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

  function yearRange() {
    var min = today.y - 1, max = today.y + 1;
    (items || []).forEach(function (it) {
      var y = jst(new Date(it.date).getTime()).y;
      if (y < min) min = y;
      if (y > max) max = y;
    });
    return { min: min, max: max };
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
    var range = yearRange();

    $id("calHeading").textContent = L.title;
    $id("calHint").textContent = L.hint;
    $id("calToday").textContent = L.today;
    $id("calPrev").setAttribute("aria-label", L.prev);
    $id("calNext").setAttribute("aria-label", L.next);
    $id("calPrev").disabled = view.y <= range.min && view.m === 1;
    $id("calNext").disabled = view.y >= range.max && view.m === 12;

    var ys = $id("calYear"), ms = $id("calMonth");
    ys.innerHTML = "";
    for (var y = range.min; y <= range.max; y++) ys.add(new Option(L.year(y), y));
    ys.value = view.y;
    ms.innerHTML = "";
    for (var m = 1; m <= 12; m++) ms.add(new Option(L.month(m), m));
    ms.value = view.m;

    $id("calNote").textContent = L.note;
    $id("calAutoLabel").textContent = L.auto;
    var sw = $id("calAuto");
    sw.textContent = autoCheck ? L.on : L.off;
    sw.setAttribute("aria-pressed", autoCheck ? "true" : "false");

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

  function move(delta) {
    var t = new Date(Date.UTC(view.y, view.m - 1 + delta, 1));
    view = { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 };
    render();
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
  $id("calPrev").addEventListener("click", function () { move(-1); });
  $id("calNext").addEventListener("click", function () { move(1); });
  $id("calYear").addEventListener("change", function () { view.y = Number(this.value); render(); });
  $id("calMonth").addEventListener("change", function () { view.m = Number(this.value); render(); });
  $id("calToday").addEventListener("click", function () { var n = jst(Date.now()); view = { y: n.y, m: n.m }; render(); spotToday(); });

  // 画面が狭いとマスが小さくなるので、タップ方法を切り替える
  var mq = window.matchMedia("(max-width: 820px)");
  compact = mq.matches;
  mq.addEventListener("change", function (e) { compact = e.matches; closeSheet(); render(); });
  window.addEventListener("hashchange", function () {
    closeSheet();
    if (location.hash === "#schedule") { window.scrollTo(0, 0); celebrateFinished(); }
  });
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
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
