/* The catalogue: which hall you are in, what each banner says when it opens, and a plain list for anyone who prefers it. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, hi = false, side = "f", at = 0, open = -1, hall = null, back = null, listing = false, done = false;
  try { hi = localStorage.getItem("fd_lang") === "hi"; } catch (e) {}
  function t(p) { return p[hi ? 1 : 0]; }
  function address(u) { try { history.replaceState(null, "", u); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function chat(text) { return "https://wa.me/" + ((window.TARANMOS || {}).whatsapp || "919582730900") + "?text=" + encodeURIComponent(text); }
  var W = {
    ask0: ["Tell us", "Bataiye"],
    h: { f: ["Software made for your factory", "Aapki factory ke liye software"], s: ["Software made for your online store", "Aapke online store ke liye software"] },
    lead: ["Scroll to walk down the hall. Tap any banner to try it and see what you would get.", "Scroll karke chaliye. Banner par tap karke chalaiye, aur dekhiye kya milega."],
    walk: ["Walk in", "Andar chaliye"], list: ["All", "Sab"], f: ["Factory", "Factory"], s: ["Online store", "Online store"],
    open: ["See what you get", "Kya milega, dekhiye"], get: ["What you will get", "Aapko kya milega"], fit: ["Works with", "Kiske saath chalta hai"], need: ["What we need from you", "Aapse kya chahiye"], time: ["Time", "Samay"],
    own: ["Your data", "Aapka data"], ownT: ["It sits in an account in your name. You pay that provider directly, and you keep it if you stop working with us.", "Aapke naam ke account mein rehta hai. Uska paisa aap seedha dete hain, aur hamare saath kaam band ho tab bhi woh aapka hai."],
    ask: ["Ask Jusvin about this", "Jusvin se iske baare mein poochhein"], next: ["Next banner", "Agla banner"], prev: ["Previous banner", "Pichhla banner"], close: ["Close", "Band karein"], use: ["In use at a parts manufacturer today", "Aaj ek parts manufacturer mein chal raha hai"], made: ["Made for you, after we see how you work", "Aapka kaam dekh kar, aapke liye banega"],
    sample: ["Sample data. Try it.", "Sample data. Chala kar dekhiye."], again: ["Try again", "Dobara"], demo: ["Walk through the full store room demo", "Poora store room demo dekhiye"],
    allH: ["Everything in the hall", "Hall mein sab kuch"], hello: ["Hello Jusvin, I saw your catalogue. I want to ask about: ", "Namaste Jusvin, maine aapka catalogue dekha. Iske baare mein poochhna hai: "],
    endT: ["Something else slows you down?", "Kuch aur kaam atakta hai?"], endP: ["Tell us in your own words. If it is done by hand today, we can probably make software for it.", "Apne shabdon mein bataiye. Jo kaam aaj haath se hota hai, uska software shayad ban sakta hai."], endB: ["Tell Jusvin on WhatsApp", "Jusvin ko WhatsApp par batayein"], hall: ["Back to the hall", "Hall mein wapas"]
  };
  var TALK = { id: "talk", ink: 0, t: W.endT, p: W.endP };
  function items() { return window.CATALOGUE.filter(function (x) { return x.side === side; }).concat(TALK); }

  /* ---- printing a banner ---- */
  function wrap(g, text, max) { var out = [], line = ""; text.split(" ").forEach(function (w) { var n = line ? line + " " + w : w; if (line && g.measureText(n).width > max) { out.push(line); line = w; } else line = n; }); return out.concat(line); }
  function print(it) {
    var c = document.createElement("canvas"), g = c.getContext("2d"), k = window.INKS[it.ink]; c.width = 720; c.height = 1022;
    g.fillStyle = k.g; g.fillRect(0, 0, 720, 1022); g.fillStyle = k.w; g.textBaseline = "alphabetic";
    var px = 104, lines; do { g.font = "800 " + px + "px 'Roboto Condensed',Arial Narrow,sans-serif"; lines = wrap(g, t(it.t), 604); px -= 4; } while (px > 60 && (lines.length > (it.id === "talk" ? 3 : 2) || lines.some(function (l) { return g.measureText(l).width > 610; })));
    px += 4; lines.forEach(function (l, i) { g.fillText(l, 56, 72 + px * .8 + i * px * .98); });
    // stitched hem
    g.strokeStyle = k.w; g.globalAlpha = .28; g.lineWidth = 3; g.setLineDash([14, 10]); g.strokeRect(20, 20, 680, 982); g.globalAlpha = 1; g.setLineDash([]);
    it._img = it._img || new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(artOf(it.id, it.ink, 1000)); });
    return it._img.then(function (i) { if (i) g.drawImage(i, 100, 372, 520, 520); g.font = "500 34px Roboto,Arial,sans-serif"; g.fillStyle = k.w; if (it.id !== "talk") g.fillText("TARANMOS", 56, 962); return { print: c, colour: k.g }; });
  }
  var turn = 0;
  function hang() { var mine = ++turn; return Promise.all(items().map(print)).then(function (all) { if (mine === turn && hall) hall.hang(all); }); }

  /* ---- words on the page ---- */
  function icon(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var X = "M6 6l12 12M18 6L6 18", L = "M15 5l-7 7 7 7", R = "M9 5l7 7-7 7";
  function paint() {
    document.documentElement.lang = hi ? "hi-Latn" : "en"; $("lang").textContent = hi ? "English" : "Hinglish"; $("all").textContent = t(W.list);
    ["f", "s"].forEach(function (s) { var b = $("side-" + s); b.textContent = t(W[s]); b.setAttribute("aria-pressed", s === side); });
    $("h").textContent = t(W.h[side]); $("lead").textContent = t(W.lead); $("walk").textContent = t(W.walk); $("prev").setAttribute("aria-label", t(W.prev)); $("next").setAttribute("aria-label", t(W.next)); label();
    if (listing) grid(); if (open >= 0) panel();
  }
  function label() {
    var i = Math.round(at) - 1, it = items()[i]; document.body.classList.toggle("door", i < 0); $("tag").hidden = i < 0;
    if (it) { $("name").textContent = t(it.t); $("line").textContent = t(it.p); $("see").textContent = t(it.id === "talk" ? W.ask0 : W.open); }
    $("count").textContent = i < 0 || it.id === "talk" ? "" : (i + 1) + " / " + (items().length - 1); $("prev").disabled = i < 0; $("next").disabled = i >= items().length - 1;
  }
  function panel() {
    var it = items()[open], P = $("panel"), n = items().length; done = false;
    P.innerHTML = '<div class="bar"><button id="px" aria-label="' + t(W.close) + '">' + icon(X) + '</button><span></span><button id="pp" aria-label="' + t(W.prev) + '"' + (open ? "" : " disabled") + ">" + icon(L) + '</button><button id="pn" aria-label="' + t(W.next) + '"' + (open < n - 1 ? "" : " disabled") + ">" + icon(R) + "</button></div>" +
      '<div class="flatart" style="background:' + INKS[it.ink].g + '">' + artOf(it.id, it.ink) + "</div>" + '<h2 id="pt" tabindex="-1">' + esc(t(it.t)) + '</h2><p class="pain">' + esc(t(it.p)) + "</p>" +
      (it.id === "talk" ? '<a class="go" target="_blank" rel="noopener" href="' + chat(t(W.hello)) + '">' + t(W.endB) + "</a>" :
        '<p class="state' + (it.use ? " on" : "") + '">' + t(it.use ? W.use : W.made) + '</p><section class="try"><div class="cap"><b>' + esc(t(it.s.h)) + "</b><span>" + t(W.sample) + '</span></div><dl id="rows"></dl><button id="do"></button><p id="note" role="status"></p></section>' +
        (it.id === "stock" ? '<a class="more" href="../factory/">' + t(W.demo) + "</a>" : "") +
        "<h3>" + t(W.get) + '</h3><ul class="get">' + it.get.map(function (g) { return "<li>" + icon("M5 12.5l4.5 4.5L19 7.5") + "<span>" + esc(t(g)) + "</span></li>"; }).join("") + '</ul><dl class="facts"><dt>' + t(W.fit) + "</dt><dd>" + esc(t(it.fit)) + "</dd><dt>" + t(W.need) + "</dt><dd>" + esc(t(it.need)) + "</dd>" + (it.time ? "<dt>" + t(W.time) + "</dt><dd>" + esc(t(it.time)) + "</dd>" : "") + (it.id !== "checkout" && it.id !== "store" ? "<dt>" + t(W.own) + "</dt><dd>" + t(W.ownT) + "</dd>" : "") + '</dl><div class="ask"><a class="go" target="_blank" rel="noopener" href="' + chat(t(W.hello) + t(it.t)) + '">' + t(W.ask) + "</a></div>");
    P.style.setProperty("--ink-b", INKS[it.ink].g); $("px").onclick = shut; $("pp").onclick = function () { show(open - 1); }; $("pn").onclick = function () { show(open + 1); };
    if (it.s) { rows(); $("do").onclick = function () { done = !done; rows(true); }; } P.scrollTop = 0;
  }
  function rows(moved) {
    var s = items()[open].s; $("rows").innerHTML = s.r.map(function (r) { var ch = done && r[1] !== r[2]; return "<div" + (ch ? ' class="ch' + (r[3] === 1 ? " bad" : r[3] === 2 ? " good" : "") + '"' : "") + "><dt>" + esc(r[0]) + "</dt><dd>" + esc(done ? r[2] : r[1]) + "</dd></div>"; }).join("");
    $("do").textContent = t(done ? W.again : s.b); $("do").className = done ? "alt" : ""; $("note").textContent = done ? t(s.n) : "";
  }
  function show(i) {
    if (i < 0 || i >= items().length) return; var first = open < 0; if (first) back = document.activeElement; open = i; document.body.classList.add("opened"); $("panel").hidden = false; panel(); $("pt").focus({ preventScroll: true }); inert(true);
    if (hall && !listing) { walkTo(i + 1, true); hall.open(i); } var id = items()[i].id; address( "#" + id);
  }
  function shut() { if (open < 0) return; open = -1; document.body.classList.remove("opened"); $("panel").hidden = true; inert(false); if (hall) hall.open(-1); address( location.pathname + location.search); if (back && back.focus && back.isConnected) back.focus({ preventScroll: true }); }
  function inert(v) { ["tag", "grid", "intro", "top"].forEach(function (i) { $(i).inert = v; }); }

  /* ---- walking: the page scrolls, the hall follows ---- */
  function step() { return Math.max(320, innerHeight * .8); }
  function measure() { $("road").style.height = listing ? 0 : (step() * items().length + innerHeight) + "px"; }
  function walkTo(n, quiet) { at = n; var y = n * step(); scrollTo({ top: y, behavior: "instant" }); if (hall) hall.go(n); label(); }
  addEventListener("scroll", function () { if (listing || open >= 0) return; at = Math.max(0, Math.min(items().length, scrollY / step())); if (hall) { // settle in front of each banner, move quickly between them
      var a = Math.floor(at), f = at - a, k = f < .28 ? 0 : f > .72 ? 1 : (f - .28) / .44; hall.go(a + k); } label(); }, { passive: true });
  $("walk").onclick = function () { walkTo(1); $("see").focus({ preventScroll: true }); }; $("next").onclick = function () { walkTo(Math.round(at) + 1); }; $("prev").onclick = function () { walkTo(Math.round(at) - 1); };
  $("see").onclick = function () { show(Math.round(at) - 1); };
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (open >= 0) shut(); else if (listing && hall) list(false); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
    var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; if (open >= 0) show(open + d); else if (!listing) walkTo(Math.max(0, Math.min(items().length, Math.round(at) + d)));
  });
  var wide = innerWidth, high = innerHeight; addEventListener("resize", function () { if (innerWidth === wide && Math.abs(innerHeight - high) < 130) return; wide = innerWidth; high = innerHeight; var n = Math.round(at); measure(); if (!listing) walkTo(n); });

  /* ---- the plain list ---- */
  function grid() {
    $("grid").innerHTML = "<h2>" + t(W.allH) + "</h2>" + (hall ? '<button class="alt" id="gx">' + t(W.hall) + "</button>" : "") + "<div>" + items().map(function (it, i) { var k = INKS[it.ink]; return '<button class="card" data-i="' + i + '" style="background:' + k.g + ";color:" + k.w + '"><b>' + esc(t(it.t)) + "</b>" + artOf(it.id, it.ink) + "<span>" + esc(t(it.p)) + "</span></button>"; }).join("") + "</div>";
    $("grid").querySelectorAll(".card").forEach(function (b) { b.onclick = function () { show(+b.dataset.i); }; }); if ($("gx")) $("gx").onclick = function () { list(false); };
  }
  function list(v) { listing = v; document.body.classList.toggle("listing", v); $("grid").hidden = !v; $("all").setAttribute("aria-pressed", v); measure(); if (v) { grid(); scrollTo(0, 0); } else { walkTo(Math.round(at)); if (hall) hall.wake(); } }
  $("all").onclick = function () { if (hall || !listing) list(!listing); };
  $("lang").onclick = function () { hi = !hi; try { localStorage.setItem("fd_lang", hi ? "hi" : "en"); } catch (e) {} paint(); if (hall) hang(); };
  function turnTo(s) { if (s === side) return; side = s; at = 0; var q = new URLSearchParams(location.search); q.set("for", s === "s" ? "store" : "factory"); address( "?" + q); paint(); measure(); if (listing) grid(); else walkTo(0); hang(); }
  $("side-f").onclick = function () { turnTo("f"); }; $("side-s").onclick = function () { turnTo("s"); };

  /* ---- start. ?for=store opens the store hall; #messages opens that banner ---- */
  var want = location.hash.slice(1), direct = window.CATALOGUE.filter(function (x) { return x.id === want; })[0];
  if (direct) side = direct.side; else if (/[?&]for=store/.test(location.search)) side = "s";
  history.scrollRestoration = "manual";
  function flat() { hall = null; document.body.classList.add("nohall"); list(true); }
  paint(); measure();
  try { hall = window.Hall.make($("hall"), { pick: function (i) { show(i); }, away: shut, lost: flat }); } catch (e) { if (window.console) console.warn("3D hall unavailable, showing the list", e); flat(); }
  var fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load("800 90px 'Roboto Condensed'"), document.fonts.load("500 30px Roboto")]), new Promise(function (ok) { setTimeout(ok, 2500); })]) : Promise.resolve();
  fonts.catch(function () {}).then(hang).then(function () { document.body.classList.add("ready"); if (direct) show(items().indexOf(direct)); });
})();
