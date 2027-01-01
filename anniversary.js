/* ホーム上部の「一周年記念」コーナー
   終了するときは、index.html の <section id="anniversary"> と
   anniversary.js / anniversary.css の読み込みを消せば元に戻る。 */
(function () {
  "use strict";


  var STREAM_URL = "https://www.youtube.com/watch?v=NpGpIqiR0cw";
  var GOODS_URL = "https://mitaraiasobu.booth.pm/items/9155478";

  var TEXT = {
    ja: { theme: "1月3日テーマ発表！", contestBtn: "詳細を見る", mmTitle: "マシュマロ募集中！", mmText: "みんなからのメッセージを大募集！\n思い出やお祝いの言葉、応援、質問や聞きたい事など何でもOK！\nたくさんのメッセージ待ってます！\nゼッタイ送ってね～🤍", mmButton: "メッセージを送る",
      name: "御手洗遊 一周年記念＆誕生日", thanks: "1年間、寿命を分け合ってくれてありがとう🤍",
      date: "お祝い生配信", time: "1月3日(日) 18:00〜", notify: "🔔 通知オンにする",
      soon: "紹介ショート動画", soon2: "じゅんび中🤍",
      goodsTitle: "1周年記念グッズも販売中！", goodsText: "ミニぬいぐるみ・アクリルスタンド",
      buy: "BOOTHで見る", detail: "詳細を見る", contest: "🎨 一周年イラストコンテスト開催予定", contestOpen: "🎨 一周年イラストコンテスト開催中", badge: "🎨 開催予定", badgeOpen: "🎨 開催中", post: "✍️ かきぞめを投稿する", all: "もっと見る",
      kakizome: "みんなでかきぞめしよう！\n寿命とかいて、このハッシュタグで投稿してね！\n２０２７年も寿命を捧げることを誓おう！！"
    },
    en: { theme: "Theme revealed Jan 3!", contestBtn: "See details", mmTitle: "Marshmallow messages wanted!", mmText: "We want to hear from everyone!\nMemories, congratulations, cheers, questions — anything is OK!\nLooking forward to lots of messages!\nBe sure to send one 🤍", mmButton: "Send a message",
      name: "Mitarai Asobu 1st Anniversary & Birthday", thanks: "Thank you for sharing your lifespan with me for a year 🤍",
      date: "Celebration stream", time: "Sun, Jan 3, 18:00 JST", notify: "🔔 Turn on notifications",
      soon: "Intro Short", soon2: "Coming soon 🤍",
      goodsTitle: "Anniversary goods on sale!", goodsText: "Mini plush & acrylic stand",
      buy: "View on BOOTH", detail: "Goods details", contest: "🎨 Anniversary illustration contest: coming soon", contestOpen: "🎨 Anniversary illustration contest is open", badge: "🎨 Coming soon", badgeOpen: "🎨 Now open", post: "✍️ Post your kakizome", all: "See more",
      kakizome: "Let's all do kakizome (New Year calligraphy)!\nWrite 寿命 (lifespan) and post it with this hashtag!\nVow to offer your lifespan in 2027 too!!"
    },
    ko: { theme: "1월 3일 테마 발표!", contestBtn: "자세히 보기", mmTitle: "마시멜로 모집 중!", mmText: "여러분의 메시지를 모집해요!\n추억, 축하의 말, 응원, 질문 등 뭐든지 OK!\n많은 메시지 기다릴게요!\n꼭 보내 줘~🤍", mmButton: "메시지 보내기",
      name: "미타라이 아소부 1주년 기념 & 생일", thanks: "1년 동안 수명을 나눠 줘서 고마워요🤍",
      date: "축하 생방송", time: "1월 3일(일) 18:00~", notify: "🔔 알림 켜기",
      soon: "소개 쇼츠 영상", soon2: "준비 중🤍",
      goodsTitle: "1주년 기념 굿즈 판매 중!", goodsText: "미니 인형・아크릴 스탠드",
      buy: "BOOTH에서 보기", detail: "굿즈 상세", contest: "🎨 1주년 일러스트 콘테스트 개최 예정", contestOpen: "🎨 1주년 일러스트 콘테스트 개최 중", badge: "🎨 개최 예정", badgeOpen: "🎨 개최 중", post: "✍️ 가키조메 올리기", all: "더 보기",
      kakizome: "다 같이 가키조메(새해 첫 붓글씨)를 하자!\n「寿命(수명)」이라고 써서 이 해시태그로 올려 줘!\n2027년에도 수명을 바칠 것을 맹세하자!!"
    }
  };

  // イラストコンテストは 1/4 0:00（日本時間）から「開催中」
  var CONTEST_OPEN_AT = Date.parse("2027-01-04T00:00:00+09:00");
  var TAG_URL = "https://x.com/hashtag/%E5%BE%A1%E6%89%8B%E6%B4%97%E9%81%8A%E3%81%8B%E3%81%8D%E3%81%9E%E3%82%81?src=hashtag_click";

  // 各所に飾るイラスト・アニメーション [ファイル名, 背景が透明なら1]
  var FANART = [["f01.webp",0],["f02.webp",0],["f03.webp",1],["f04.webp",1],["f05.webp",0],["f06.webp",1],["f07.webp",0],["f08.webp",0],["f09.webp",0],["f10.webp",0],["f11.webp",1],["f12.webp",0],["f13.webp",0],["f14.webp",0],["f15.webp",0],["f16.webp",1],["f17.webp",1],["f18.webp",1],["f19.webp",0],["f20.webp",0],["f21.webp",0],["f22.webp",1],["f23.webp",0],["f24.webp",1],["f25.webp",1],["f26.webp",0],["f27.webp",1],["f28.webp",1],["f29.webp",1],["v03.mp4",0],["v04.mp4",0]];

  var root = document.getElementById("anniversary");
  if (!root) return;

  function q(name) { return root.querySelector("[data-anni='" + name + "']"); }

  window.renderAnniversary = function (lang) {
    var L = TEXT[lang] || TEXT.ja;
    Object.keys(L).forEach(function (k) { var e = q(k); if (e) e.textContent = L[k]; });
    current = L;
    showContest();
  };

  var current = TEXT.ja;
  function showContest() {
    var open = Date.now() >= CONTEST_OPEN_AT;
    var link = q("contest");
    if (link && open) link.textContent = current.contestOpen;
    // コンテストタブのバッジ（本文はあとから読み込まれる）
    document.querySelectorAll("[data-anni-contest]").forEach(function (badge) {
      var text = open ? current.badgeOpen : current.badge;
      if (badge.textContent !== text) badge.textContent = text;
    });
  }
  var contestPage = document.getElementById("page-contest");
  if (contestPage) new MutationObserver(showContest).observe(contestPage, { childList: true, subtree: true });

  // ── イラストをランダムに飾る（同じ絵は重ならない） ──
  var deck = [];
  function draw() {
    if (!deck.length) {
      deck = FANART.slice();
      for (var i = deck.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = deck[i];
        deck[i] = deck[j];
        deck[j] = t;
      }
    }
    return deck.pop();
  }
  function decorate(slot) {
    var pick = draw();
    // 余白に忍ばせる分は、背景が透明な絵だけを使う
    while (slot.hasAttribute("data-clear") && !pick[1]) pick = draw();
    var src = "./assets/fanart/" + pick[0], media;
    if (/\.mp4$/.test(pick[0])) {
      media = document.createElement("video");
      media.muted = media.autoplay = media.loop = media.playsInline = true;
      media.setAttribute("muted", "");
      media.setAttribute("playsinline", "");
      media.preload = "metadata";
    } else {
      media = document.createElement("img");
      media.alt = "";
      media.loading = "lazy";
    }
    media.src = src;
    media.className = pick[1] ? "fanart__clear" : "fanart__card";
    slot.style.setProperty("--tilt", (Math.random() * 10 - 5).toFixed(1) + "deg");
    slot.textContent = "";
    slot.appendChild(media);
  }
  // 各ページの下にも1枚ずつ
  document.querySelectorAll("section.page").forEach(function (page) {
    if (page.id === "page-home") return;
    var slot = document.createElement("div");
    slot.className = "fanart fanart--page";
    slot.setAttribute("data-fanart", "");
    page.appendChild(slot);
  });
  function shuffleFanart(scope) {
    scope.querySelectorAll("[data-fanart]").forEach(decorate);
  }
  var active = document.querySelector("section.page.active") || document.getElementById("page-home");
  shuffleFanart(active);
  window.addEventListener("hashchange", function () {
    var page = document.getElementById("page-" + (location.hash.slice(1) || "home"));
    if (page) shuffleFanart(page);
  });

  // ── #御手洗遊かきぞめ の投稿（kakizome.json に書いた分を横に並べる） ──
  q("tagLink").href = TAG_URL;
  q("allLink").href = TAG_URL + "&f=live";
  q("postLink").href = "https://x.com/intent/post?text=" + encodeURIComponent("寿命") + "&hashtags=" + encodeURIComponent("御手洗遊かきぞめ");
  var track = q("track");
  function step(direction) {
    var end = track.scrollWidth - track.clientWidth;
    var next = track.scrollLeft + direction * track.clientWidth * 0.8;
    if (direction > 0 && track.scrollLeft >= end - 4) next = 0;
    track.scrollTo({ left: next, behavior: "smooth" });
  }
  q("prev").addEventListener("click", function () { step(-1); });
  q("next").addEventListener("click", function () { step(1); });
  fetch("./kakizome.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      var posts = ((data && data.posts) || []).filter(function (p) { return p.image; });
      if (!posts.length) return;
      posts.forEach(function (p) {
        // 投稿のURLがあればリンクに、なければ画像だけ
        var a = document.createElement(p.url ? "a" : "div"), img = document.createElement("img"), name = document.createElement("span");
        a.className = "kakizome__item";
        if (p.url) {
          a.href = p.url;
          a.target = "_blank";
          a.rel = "noopener";
        }
        img.src = p.image;
        img.alt = p.name || "";
        img.loading = "lazy";
        name.textContent = p.name || "";
        a.appendChild(img);
        a.appendChild(name);
        track.appendChild(a);
      });
      q("slider").hidden = false;
      // 自動でゆっくり送る（触っている間とアニメOFFのときは止める）
      var slider = q("slider"), busy = false;
      ["pointerenter", "pointerdown", "touchstart"].forEach(function (e) { slider.addEventListener(e, function () { busy = true; }, { passive: true }); });
      ["pointerleave", "touchend"].forEach(function (e) { slider.addEventListener(e, function () { busy = false; }, { passive: true }); });
      setInterval(function () {
        if (!busy && !document.body.classList.contains("no-anim") && slider.offsetParent) step(1);
      }, 4000);
    })
    .catch(function () { });

  q("streamLink").href = STREAM_URL;
  q("goodsLink").href = GOODS_URL;

  // 紙吹雪とハート（白・黒・灰・ピンク）。アニメOFFのときは CSS で隠す
  var COLORS = ["#ffffff", "#2a2730", "#a9a5b3", "#ff79b0", "#ffc1dc"];
  var layer = q("rain");
  var count = window.matchMedia("(max-width: 600px)").matches ? 26 : 48;
  for (var i = 0; i < count; i++) {
    var p = document.createElement("i");
    var heart = i % 3 === 0;
    p.className = heart ? "anni__heart" : "anni__paper";
    if (heart) p.textContent = "♥";
    var color = COLORS[i % COLORS.length];
    if (heart) p.style.color = color; else p.style.background = color;
    // ゆっくり落としながら、左右にひらひら揺らす
    var duration = 40 + Math.random() * 24;
    p.style.left = (Math.random() * 100) + "%";
    p.style.setProperty("--fall", duration.toFixed(2) + "s");
    p.style.setProperty("--delay", (-Math.random() * duration).toFixed(2) + "s");  // 開いた瞬間から降っている
    p.style.setProperty("--flutter", (2.4 + Math.random() * 2).toFixed(2) + "s");
    p.style.setProperty("--sway", Math.round(14 + Math.random() * 22) + "px");
    p.style.setProperty("--size", (heart ? 11 + Math.random() * 11 : 6 + Math.random() * 5).toFixed(1) + "px");
    layer.appendChild(p);
  }

  window.renderAnniversary(localStorage.getItem("lang") || "ja");
})();

// 一周年コーナー内でマウスを動かすと、跡に小さなハートの粒がきらめく
(function () {
  var root = document.getElementById("anniversary");
  if (!root) return;
  var COLORS = ["#ff5fae", "#ffb3d6", "#ffffff", "#9d97a6", "#2a2730"];
  var lastX = 0, lastY = 0, alive = 0;
  root.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || document.body.classList.contains("no-anim")) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (dx * dx + dy * dy < 144 || alive >= 60) return; // 12px動くごとに1粒、多くても60粒
    lastX = e.clientX;
    lastY = e.clientY;
    var s = document.createElement("span");
    s.className = "anni__trail";
    s.setAttribute("aria-hidden", "true");
    s.textContent = Math.random() < 0.8 ? "♥" : "✦";
    // ページ全体の zoom がかかる幅では、座標を zoom 分だけ戻す
    var z = root.getBoundingClientRect().width / root.offsetWidth || 1;
    s.style.left = (e.clientX + Math.random() * 10 - 5) / z + "px";
    s.style.top = (e.clientY + Math.random() * 10 - 5) / z + "px";
    s.style.fontSize = 8 + Math.random() * 10 + "px";
    s.style.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    s.style.setProperty("--dx", Math.random() * 24 - 12 + "px");
    s.style.setProperty("--dy", 8 + Math.random() * 20 + "px");
    alive++;
    s.addEventListener("animationend", function () { s.remove(); alive--; });
    document.body.appendChild(s);
  });
})();
