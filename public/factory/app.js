/* Factory store room demo: the stock rules, the guided steps and the panel. All stock here is made up.
   Nothing a visitor types leaves the page. With a personal link (?k=code) it reports time, taps and furthest step. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fmt = function (n) { return Number(n).toLocaleString("en-IN"); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Every line is written twice: English, then Hinglish.
  var hi = false; try { hi = localStorage.getItem("fd_lang") === "hi"; } catch (e) {}
  function t(en, hin) { return hi ? hin : en; }

  // kind, code, name, short name, in stock, reorder below, rate. Nine bins to a rack, top left first.
  var LIST = [
    "bearing BRG-0001|Ball bearing 6204|Bearing 6204|500|150|62", "nut NUT-0001|Hex nut M8|Nut M8|1800|500|1.4", "gasket GSK-0001|Flange gasket 40 mm|Gasket 40|260|100|9",
    "bolt BLT-0001|Hex bolt M8 × 25|Bolt M8|120|200|3.2", "seal SEL-0001|Oil seal 35 × 52 × 7|Oil seal|130|100|28", "spring SPR-0001|Compression spring 40 mm|Spring 40|640|200|6.5",
    "bush BSH-0001|Brass bush 20 mm|Bush 20|310|120|41", "washer WSH-0001|Plain washer M12|Washer M12|2200|800|0.9", "pin PIN-0001|Dowel pin 8 mm|Pin 8|540|200|4.5",
    "bearing BRG-0002|Ball bearing 6205|Bearing 6205|220|100|74", "bolt BLT-0002|Hex bolt M10 × 40|Bolt M10|900|300|5.8", "nut NUT-0002|Hex nut M10|Nut M10|1100|400|2.1",
    "seal SEL-0002|Oil seal 25 × 40 × 7|Oil seal 25|180|80|22", "gasket GSK-0002|Rubber gasket 60 mm|Gasket 60|340|120|12", "bush BSH-0002|Brass bush 25 mm|Bush 25|190|80|52",
    "spring SPR-0002|Tension spring 60 mm|Spring 60|420|150|8", "pin PIN-0002|Dowel pin 10 mm|Pin 10|380|150|6", "washer WSH-0002|Spring washer M8|Washer M8|3100|1000|0.6",
    "bush BSH-0003|Steel bush 30 mm|Bush 30|240|90|38", "bearing BRG-0003|Ball bearing 6206|Bearing 6206|160|60|96", "bolt BLT-0003|Stud M12 × 80|Stud M12|430|150|14",
    "washer WSH-0003|Fender washer M10|Washer M10|1500|500|1.8", "nut NUT-0003|Lock nut M12|Lock nut|760|250|4.2", "gasket GSK-0003|Head gasket 80 mm|Gasket 80|150|60|34",
    "pin PIN-0003|Cotter pin 4 mm|Cotter pin|2600|800|0.7", "spring SPR-0003|Die spring 50 mm|Die spring|210|80|46"];
  function stock() {
    var a = LIST.map(function (l) { var p = l.split("|"), k = p[0].split(" "); return { kind: k[0], code: k[1], name: p[1], s: p[2], qty: +p[3], min: +p[4], rate: +p[5], full: Math.max(p[3] * 1.15, p[4] * 2.8) }; });
    a.forEach(function (i, n) { // sample history: four older lots, this month's movements and last month's rate
      var q = i.qty, x = Math.round(q * .2 / 5) * 5, y = Math.round(q * .35 / 5) * 5; i.ven = "Vendor " + "ABC"[n % 3];
      i.lots = [["14 Oct", x], ["18 Nov", y], ["9 Dec", q - x - y]].map(function (l, k) { return { c: i.code + "-A" + k, q: l[1], d: l[0], v: i.ven }; });
      i.use = Math.round(i.min * 1.2 / 10) * 10; i.in0 = i.use; i.out0 = Math.round(i.use * .8); i.adj = 0; i.rate0 = Math.round(i.rate * [.95, 1, 1.04, .9][n % 4] * 100) / 100;
    });
    a.push({ kind: "box", code: "", name: "Empty bin", s: "Empty", qty: 0, min: 0, rate: 0, rate0: 0, full: 100, empty: true, lots: [], use: 0, in0: 0, out0: 0, adj: 0, ven: "" });
    a.forEach(function (i, n) { i.id = n; i.r = "ABC"[Math.floor(n / 9)]; i.n = n % 9 + 1; i.rack = i.r + "-" + i.n; });
    return a;
  }
  var OWN = LIST.length;
  var CATS = [["Bearings", "var(--c1)", ["bearing"]], ["Fasteners", "var(--c2)", ["bolt", "nut", "washer", "pin"]], ["Seals and gaskets", "var(--c3)", ["seal", "gasket"]], ["Springs and bushes", "var(--c4)", ["spring", "bush"]], ["Your parts", "var(--c5)", ["box"]]];
  var ICON = { scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>', stock: '<path d="M3 7l9-4 9 4-9 4-9-4zM3 12l9 4 9-4M3 17l9 4 9-4"/>', recv: '<path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>', items: '<path d="M4 6h16M4 12h16M4 18h10"/>', labels: '<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1.3"/>', log: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', order: '<path d="M4 5h3l2.2 10.5a1.6 1.6 0 0 0 1.6 1.3h7.4a1.6 1.6 0 0 0 1.6-1.3L21 8H7"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>', more: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', count: '<path d="M5 4v16M9 4v16M13 4v16M17 4v16M2 17L20 7"/>', off: '<path d="M3 3l18 18M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 5-2.7M14.5 10a10 10 0 0 1 4.5 2.5M12 19.5h.01"/>', find: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', rack: '<path d="M4 21V9l8-5 8 5v12M9 21v-7h6v7"/>' };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + "</svg>"; }
  var ONE = { bearing: "bearings", nut: "nuts", gasket: "gaskets", bolt: "bolts", seal: "oil seals", spring: "springs", bush: "bushes", washer: "washers", pin: "pins", box: "pieces" };
  function task(n) {
    return [null,
      { code: "BRG-0001", dir: "out", qty: 90, clock: "9:10 am", h: t("Production needs 90 bearings.", "Production ko 90 bearing chahiye."), p: t("This time you are the storekeeper. Scan the bin before the bearings go out.", "Is baar storekeeper aap hain. Bearing dene se pehle bin scan kijiye."), b: t("Scan the bearing bin", "Bearing ka bin scan karein"),
        you: t("The customer asks for 450. You see 410 and say so before a truck is sent.", "Customer 450 maangta hai. Aapko 410 dikhta hai, to truck aane se pehle hi bata dete hain."), nx: t("Next: a delivery arrives", "Aage: naya maal aaya") },
      { code: "BLT-0001", dir: "in", qty: 400, clock: "11:40 am", h: t("400 bolts have just arrived.", "400 bolt abhi aaye hain."), p: t("The bolt bin is yellow because it is running low. Scan it to add the delivery.", "Bolt ka bin peela hai kyunki maal kam hai. Scan karke naya maal jodiye."), b: t("Scan the bolt bin", "Bolt ka bin scan karein"),
        you: t("You know what came in today without asking anyone.", "Aaj kya maal aaya, yeh bina kisi se pooche pata chalta hai."), nx: t("Next: a part runs low", "Aage: ek part kam padta hai") },
      { code: "SEL-0001", dir: "out", qty: 60, clock: "4:05 pm", h: t("The line asks for 60 oil seals.", "Line ko 60 oil seal chahiye."), p: t("Scan the bin and see what happens when a part runs low.", "Bin scan kijiye aur dekhiye ki part kam hone par kya hota hai."), b: t("Scan the oil seal bin", "Oil seal ka bin scan karein"),
        you: t("You order before the line stops, not after.", "Line rukne se pehle order hota hai, baad mein nahi."), nx: t("Next: what you see at home", "Aage: shaam ko, ghar par") }][n];
  }
  var keys = null, off = false, mins = 0, scans = 0, left = 0;
  // The look of the page and the 3D room, remembered on this device
  var LOOKS = window.THEMES, root = document.documentElement, look = LOOKS[root.dataset.theme] ? root.dataset.theme : "pro";
  function dress() {
    root.dataset.theme = look; document.querySelector("meta[name=theme-color]").content = LOOKS[look].bar; ["--d0", "--d1"].forEach(function (n, i) { root.style.setProperty(n, LOOKS[look].dots[i]); }); $("look").lastChild.textContent = "Theme"; $("look").setAttribute("aria-label", t("Change theme, now ", "Theme badlein, abhi ") + LOOKS[look].name); $("looks").setAttribute("aria-label", t("Themes", "Themes"));
    $("looks").innerHTML = Object.keys(LOOKS).map(function (k) { var q = LOOKS[k]; return '<button data-look="' + k + '" aria-pressed="' + (k === look) + '" style="--d0:' + q.dots[0] + ";--d1:" + q.dots[1] + '"><i aria-hidden="true"></i>' + q.name + "</button>"; }).join("");
  }
  function looks(open) { $("looks").hidden = !open; $("look").setAttribute("aria-expanded", open); }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#look,#look2")) looks($("looks").hidden); });
  $("looks").onclick = function (e) { var b = e.target.closest("[data-look]"); if (!b || b.dataset.look === look) return; look = b.dataset.look; try { localStorage.setItem("fd_look", look); } catch (x) {} dress(); $("looks").querySelector("[aria-pressed=true]").focus(); if (room) room.theme(look); };
  document.addEventListener("pointerdown", function (e) { if (!$("looks").hidden && !e.target.closest("#looks,#look,#look2,#room")) looks(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("looks").hidden) { looks(false); $("look").focus(); } });
  var large = false; try { large = localStorage.getItem("fd_big") === "1"; } catch (e) {}
  var items, log, step, view, busy, asking, onMove = null, tale = 0, told = 0, cur = null, room = null, sound = true, chips = {};
  try { sound = localStorage.getItem("fd_sound") !== "0"; } catch (e) {}
  var get = function (c) { return items.filter(function (i) { return i.code === c; })[0]; };
  var low = function (i) { return !i.empty && i.qty < i.min; };
  var lows = function () { return items.filter(low); };

  /* ---- barcode: Code 128 B, so the labels here scan with a real scanner ---- */
  var C128 = "11011001100 11001101100 11001100110 10010011000 10010001100 10001001100 10011001000 10011000100 10001100100 11001001000 11001000100 11000100100 10110011100 10011011100 10011001110 10111001100 10011101100 10011100110 11001110010 11001011100 11001001110 11011100100 11001110100 11101101110 11101001100 11100101100 11100100110 11101100100 11100110100 11100110010 11011011000 11011000110 11000110110 10100011000 10001011000 10001000110 10110001000 10001101000 10001100010 11010001000 11000101000 11000100010 10110111000 10110001110 10001101110 10111011000 10111000110 10001110110 11101110110 11010001110 11000101110 11011101000 11011100010 11011101110 11101011000 11101000110 11100010110 11101101000 11101100010 11100011010 11101111010 11001000010 11110001010 10100110000 10100001100 10010110000 10010000110 10000101100 10000100110 10110010000 10110000100 10011010000 10011000010 10000110100 10000110010 11000010010 11001010000 11110111010 11000010100 10001111010 10100111100 10010111100 10010011110 10111100100 10011110100 10011110010 11110100100 11110010100 11110010010 11011011110 11011110110 11110110110 10101111000 10100011110 10001011110 10111101000 10111100010 11110101000 11110100010 10111011110 10111101110 11101011110 11110101110 11010000100 11010010000 11010011100".split(" ");
  function bits(t) { var b = C128[104], s = 104; for (var i = 0; i < t.length; i++) { var v = t.charCodeAt(i) - 32; b += C128[v]; s += v * (i + 1); } return b + C128[s % 103] + "1100011101011"; }
  function label(it, plain) {
    var c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 792; c.height = 282;
    g.fillStyle = "#fff"; g.fillRect(0, 0, 792, 282); g.fillStyle = "#111";
    if (it.empty) { g.font = "600 44px Roboto,Arial,sans-serif"; g.textAlign = "center"; g.fillStyle = "#777"; g.fillText("Empty bin", 396, 156); return c; }
    // Before the system: only a name written by hand.
    if (plain) { g.fillStyle = "#23306b"; g.textAlign = "center"; g.font = "600 74px Caveat,cursive"; g.fillText(it.s, 396, 165); return c; }
    var size = 46; do { g.font = "700 " + size + "px Roboto,Arial,sans-serif"; size -= 2; } while (g.measureText(it.name).width > 590 && size > 20);
    g.fillText(it.name, 30, 60); g.textAlign = "right"; g.font = "700 38px Roboto Mono,monospace"; g.fillText(it.rack, 762, 60);
    var b = bits(it.code), w = b.length > 145 ? 4 : 5, x = Math.round((792 - b.length * w) / 2); for (var i = 0; i < b.length; i++) if (b[i] === "1") g.fillRect(x + i * w, 84, w, 128);
    g.textAlign = "center"; g.font = "700 36px Roboto Mono,monospace"; g.fillText(it.code, 396, 256); return c;
  }

  var audio;
  function beep(ok) {
    if (navigator.vibrate) try { navigator.vibrate(ok ? 40 : [60, 50, 60]); } catch (e) {}
    if (!sound) return;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.type = "square"; o.frequency.value = ok ? 2300 : 300; g.gain.setValueAtTime(.05, t); g.gain.setValueAtTime(.05, t + .09); g.gain.linearRampToValueAtTime(0, t + .12); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .13); } catch (e) {}
  }

  /* ---- the voice: one recorded line for each guided step, in both languages, played once each ----
     Nothing plays before the first tap. One player is used throughout, because phones only allow sound from a player a tap has started. */
  var LINES = ["s1", "s2", "s3", "s4", "t1", "f1", "d1", "t2", "d2", "t3", "d3", "eve", "own", "made", "end"], voice = null, line = "", heard = {}, soon = 0;
  function clip(id) { return (window.VOICE || {})[(hi ? "hi/" : "en/") + id] || "voice/" + (hi ? "hi/" : "en/") + id + ".mp3?2"; }
  function hush() { clearTimeout(soon); if (voice) voice.pause(); $("snd").classList.remove("talk"); }
  function say(id, wait) {
    if (id === line && heard[id]) return; hush(); line = id; if (!id || !sound || heard[id]) return; heard[id] = 1;
    var go = function () {
      if (!voice) { voice = new Audio(); voice.onplaying = function () { $("snd").classList.add("talk"); }; voice.onended = voice.onerror = function () { $("snd").classList.remove("talk"); }; }
      voice.src = clip(id); var p = voice.play(); if (p) p.catch(function () {}); // blocked or offline: the words are on screen anyway
      var n = LINES[LINES.indexOf(id) + 1]; if (n && !window.VOICE) fetch(clip(n)).catch(function () {});
    };
    if (wait) soon = setTimeout(go, wait); else go();
  }
  document.addEventListener("visibilitychange", function () { if (!voice || voice.ended || !$("snd").classList.contains("talk")) return; if (document.hidden) voice.pause(); else voice.play().catch(function () {}); });

  /* ---- rack chips ---- */
  function paintChips() {
    if (room && !$("chips").firstChild) {
      ["A", "B", "C"].forEach(function (r) { chip("r" + r, function () { if (!busy && step) { toRack(r); } }).at = { r: r }; });
      [["line", [-2.5, 3.1, 8.1]], ["gate", [4.6, 2.9, 9.6]]].forEach(function (z) { var c = chip(z[0]); c.at = { at: z[1] }; c.el.className = "chip tag"; });
    }
    if (!items) return;
    if (chips.line) { chips.line.el.textContent = t("Production", "Production"); chips.gate.el.textContent = t("Gate", "Gate"); }
    var k = task(step), want = asking && view === "rack" ? (k ? get(k.code) : step === 5 ? items[OWN] : null) : null, w = room ? room.where() : { lvl: "rack", r: flatRack };
    ["A", "B", "C"].forEach(function (r) {
      var c = chips["r" + r]; if (!c) return; var n = items.filter(function (i) { return i.r === r && low(i); }).length;
      c.el.className = "chip rk" + (want && want.r === r ? " ask" : ""); c.el.innerHTML = (innerWidth < 900 ? r : "Rack " + r) + (n ? "<em>" + n + "</em>" : ""); c.show = w.lvl === "floor" && step > 0; c.el.setAttribute("aria-label", "Rack " + r + (n ? ", " + n + " low" : ""));
    });
    if (chips.line) chips.line.show = chips.gate.show = w.lvl === "floor";
    items.forEach(function (i) {
      var c = chips[i.id] || chip(i.id, function () { pick(i); }); c.at = { id: i.id }; var b = c.el; c.show = w.lvl === "rack" && w.r === i.r;
      b.className = "chip" + (want === i ? " ask" : low(i) ? " low" : ""); b.innerHTML = esc(i.s) + "<b>" + (i.empty ? "–" : fmt(i.qty)) + "</b>";
      b.setAttribute("aria-label", i.empty ? "Empty bin " + i.rack : i.name + ", " + fmt(i.qty) + " in stock" + (low(i) ? ", low" : "") + ". Scan");
    });
    $("up").hidden = !(step && w.lvl !== "floor") || busy; $("up").textContent = t("Whole factory", "Poori factory"); place();
  }
  function chip(id, fn) { var b = document.createElement(fn ? "button" : "span"); if (fn) b.onclick = fn; $("chips").appendChild(b); return chips[id] = { el: b, show: true }; }
  function place() {
    Object.keys(chips).forEach(function (k) { var c = chips[k], p = c.show && room ? room.spot(c.at) : null; c.el.hidden = room ? !p : !c.show; if (p) c.el.style.transform = "translate(-50%,-50%) translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; });
  }
  var flatRack = "A";
  function toRack(r) { flatRack = r; $("hint").hidden = true; if (room) room.go({ lvl: "rack", r: r }); if (onMove) onMove(); paintChips(); }
  function sync(jump) { items.forEach(function (i) { if (room) room.setQty(i, low(i), jump); }); paintChips(); }

  /* ---- panel ---- */
  function show(html, tall) {
    if (tall !== "form") keys = null;
    $("body").innerHTML = html; $("body").scrollTop = 0; $("panel").classList.toggle("tall", tall === true); $("panel").classList.toggle("mid", tall === "mid"); $("panel").classList.toggle("form", tall === "form");
    var h = $("body").querySelector("h2"); if (h && tall !== "form") { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    paintNav(); paintChips(); fit();
  }
  function fit() {
    // The 3D view fills the page behind the glass; this tells it, and the overlays, which part is clear.
    var s = $("stage"), h = s.clientHeight, w = s.clientWidth, side = innerWidth >= 900 || (innerWidth > innerHeight && innerHeight <= 520), top = 58;
    var px = side ? 0 : $("panel").offsetHeight + 8, right = side ? w - $("panel").offsetLeft : 0, vis = (h - top - px) / 2;
    if (room) room.inset(px, top, right);
    [["--mid", top + vis], ["--vis", vis], ["--low", h - px], ["--cx", (w - right) / 2], ["--right", right]].forEach(function (v) { s.style.setProperty(v[0], v[1] + "px"); });
  }
  function on(id, fn) { var e = $(id); if (e) e.onclick = fn; }
  function dots() { var s = ""; for (var i = 1; i <= 5; i++) s += "<i" + (i <= step ? ' class="on"' : "") + "></i>"; return '<div class="steps" role="img" aria-label="Step ' + Math.min(step, 5) + ' of 5">' + s + "</div>"; }
  function paintNav() {
    $("nav").hidden = step < 1; var n = lows().length;
    $("nav").innerHTML = [["rack", "Factory"], ["stock", "Stock"], ["order", t("To order", "Order")], ["log", t("Log", "Record")], ["more", t("More", "Aur")]].map(function (v) { return '<button data-v="' + v[0] + '" aria-current="' + (view === v[0] || (v[0] === "rack" && view === "free") || (v[0] === "stock" && view === "item")) + '">' + svg(v[0]) + v[1] + (v[0] === "order" && n ? "<em>" + n + "</em>" : "") + "</button>"; }).join("");
  }
  $("nav").onclick = function (e) { var b = e.target.closest("button"); if (b && !busy) open(b.dataset.v); };
  function open(v) { say(""); view = v; left = 14; if (v !== "rack") away(); ({ rack: rackView, stock: stockView, order: orderView, log: logView, more: moreView })[v](); }
  function away() { $("stage").classList.remove("zoom"); $("finder").className = "finder"; if (room && room.where().lvl !== "floor") room.go({ lvl: "floor" }); }

  /* ---- the owner's problem, told before anyone is asked to scan ---- */
  function board(reg, rack, note) {
    $("board").innerHTML = reg == null ? "" : '<div class="reg"><span>' + t("Register", "Register") + "</span><b>" + reg + '</b></div><div class="' + (rack === reg ? "" : "off") + '"><span>' + t("On the rack", "Rack par") + "</span><b>" + rack + "</b></div>" + (note ? "<p>" + note + "</p>" : "");
  }
  function labels(plain) { if (room) items.forEach(function (i) { room.setLabel(i, label(i, plain && !i.empty)); }); }
  function beads(n) { var s = ""; for (var i = 1; i <= 4; i++) s += "<i" + (i <= n ? ' class="on"' : "") + "></i>"; return '<div class="steps story" aria-hidden="true">' + s + "</div>"; }
  function story() {
    cur = story; var b = get("BRG-0001"), n = tale, R = room;
    var S = [null,
      [t("Your stock lives in a register.", "Aapka stock register mein rehta hai."), t("This morning it says 500 bearings. The rack has 500. So far, all good.", "Aaj subah register mein 500 bearing hain. Rack par bhi 500. Abhi sab theek hai."), t("Next", "Aage")],
      [t("90 go to production. Nobody writes it down.", "90 production mein gaye. Kisi ne likha nahi."), t("The storekeeper is busy and will write it in the evening. The register still says 500.", "Storekeeper busy hai, shaam ko likhega. Register mein abhi bhi 500 hai."), t("Next", "Aage")],
      [t("A truck comes for 450. You have 410.", "Truck 450 lene aaya. Aapke paas 410 hain."), t("You said yes because the register said 500. Now the truck waits and the customer is angry.", "Register mein 500 tha, isliye aapne haan bola. Ab truck khada hai aur customer naraaz hai."), t("How do I stop this?", "Yeh kaise rukega?")],
      [t("Put a barcode label on every bin.", "Har bin par barcode label lagaiye."), t("Whenever something goes out or comes in, your staff scan the label with a phone. The count changes then, not in the evening.", "Maal jaaye ya aaye, staff phone se label scan karta hai. Ginti usi waqt badalti hai, shaam ko nahi."), t("Try the same morning again", "Wahi subah dobara dekhiye")]][n];
    show(beads(n) + "<h2>" + S[0] + '</h2><p class="lead">' + S[1] + '</p><button class="go push" id="nx">' + S[2] + "</button>" + (n < 4 ? '<button class="link" id="skip">' + t("Skip the story", "Kahani chhodein") + "</button>" : ""));
    var bad = t("Customer: “You promised 450!”", "Customer: “Aapne 450 bola tha!”");
    if (n > 1) b.qty = 410; board.apply(null, [null, [500, 500], [500, 410], [500, 410, bad], []][n]);
    $("finder").className = n === 4 ? "finder on" : "finder";
    if (R && told !== n) { told = n;
      R.setQty(b, false);
      if (n === 1) R.go({ lvl: "desk" }, 1500);
      if (n === 2) { R.go({ lvl: "work" }, 1100); R.toLine(b); }
      if (n === 3) { R.go({ lvl: "gate" }, 1300); R.truck(true); R.running(false); }
      if (n === 4) { labels(false); R.go({ lvl: "bin", id: b.id }, 1700); R.truck(false); R.running(true); }
    }
    say("s" + n);
    on("nx", function () { if (n < 4) { tale++; story(); } else begin(); }); on("skip", begin);
  }
  function rackView() {
    cur = rackView; view = "rack"; asking = true; away(); var k = task(step);
    if (k) {
      var it = get(k.code); flatRack = it.r;
      show(dots() + "<h2>" + k.h + '</h2><p class="lead">' + k.p + '</p><button class="go push" id="go"></button>');
      var lab = function () { var w = room ? room.where() : { lvl: "rack", r: it.r }; $("go").textContent = w.lvl === "floor" ? t("Go to Rack ", "Chaliye Rack ") + it.r : k.b; };
      lab(); onMove = function () { if ($("go") && asking) lab(); };
      on("go", function () { if (room && room.where().lvl === "floor") toRack(it.r); else pick(it); });
      if (room && step === 2) { room.truck(true); } say("t" + step);
    }
    else if (step === 4) { if (room) room.dusk(true); stockView(); }
    else if (step === 5) { flatRack = "C"; ownForm(); }
    else freeView();
  }
  function next() { step++; reach(step); if (step === 4) { view = "stock"; left = 14; mins = 19 * 60; } rackView(); }

  function pick(it) {
    if (busy || step < 1 || !it) return;
    if (room && room.where().lvl === "floor" && asking) return toRack(it.r); // from above, a tap picks the rack first
    if (it.empty) { if (step >= 5) { view = "rack"; ownForm(); } return; }
    view = "rack"; busy = true; $("hint").hidden = true; flatRack = it.r; paintNav(); $("stage").classList.add("zoom");
    var read = function () {
      paintChips(); $("finder").className = "finder on";
      setTimeout(function () { $("finder").className = "finder on ok"; beep(true); setTimeout(function () { $("finder").className = "finder"; busy = false; form(it); }, calm ? 0 : 320); }, calm ? 0 : 800);
    };
    if (room) room.go({ lvl: "bin", id: it.id }, room.where().lvl === "floor" ? 1700 : 950, read); else read();
  }

  /* ---- one form for every scan: receive, issue, count or look up, with the tool's keypad ---- */
  function unit(it) { return hi ? "piece" : ONE[it.kind]; }
  function head(it) {
    return '<button class="x" id="back" aria-label="' + t("Back to the rack", "Rack par wapas") + '">×</button><div class="top"><h2>' + esc(it.name) + '</h2><div class="cd">' + it.code + " · RACK " + it.rack + '</div><div class="math"><b>' + fmt(it.qty) + "</b><span>" + unit(it) + t(" in store", " stock mein") + "</span></div></div>";
  }
  function lots(it) {
    var l = it.lots.filter(function (x) { return x.q > 0; }); if (!l.length) return "";
    return '<div class="lots"><b>' + l.length + t(l.length > 1 ? " lots on the rack, oldest first" : " lot on the rack", " lot rack par, sabse purana pehle") + "</b>" + l.map(function (x, i) { return '<div class="' + (i ? "" : "first") + '"><code>' + x.c + "</code><span>" + fmt(x.q) + "</span><small>" + x.d + " · " + esc(x.v) + "</small></div>"; }).join("") + "</div>";
  }
  function form(it, want, back) {
    asking = false; cur = function () { form(it, mode, back); }; back = back || rackView;
    var k = task(step), mine = k && k.code === it.code, mode = want || (mine ? k.dir : "out"), buf = mine && mode === k.dir ? String(k.qty) : "", fresh = true;
    var M = { in: [t("Receive", "Maal aaya"), "in"], out: [t("Issue", "Maal gaya"), "out"], count: [t("Count", "Ginti"), "adj"], look: [t("Look up", "Dekhein"), "look"] };
    var draw = function () {
      var n = +buf || 0, gap = n - it.qty, bad = "", note = "&nbsp;";
      if (mode === "out" && n > it.qty) bad = t("Only " + fmt(it.qty) + " in store", "Stock mein sirf " + fmt(it.qty) + " hain");
      if (mode === "count" && buf !== "") note = gap ? t((gap > 0 ? "+" : "−") + fmt(Math.abs(gap)) + " correction will be logged", (gap > 0 ? "+" : "−") + fmt(Math.abs(gap)) + " ka farq record hoga") : t("Matches the system", "System se match karta hai");
      if (mode === "out" && !bad && n && it.qty - n < it.min && !low(it)) note = t("This will take it below " + fmt(it.min), "Yeh " + fmt(it.min) + " se kam ho jaayega");
      var act = { in: t("Receive ", "Jodein: ") + (n ? fmt(n) + " " : "") + unit(it), out: t("Issue ", "Issue karein: ") + (n ? fmt(n) + " " : "") + unit(it), count: buf === "" ? t("Type what you counted", "Jo gina woh likhiye") : t("Record count of ", "Ginti likhein: ") + fmt(n) }[mode];
      show('<div class="modes" role="group" aria-label="' + t("Scan mode", "Scan mode") + '">' + ["in", "out", "count", "look"].map(function (m) { return '<button data-m="' + m + '" aria-pressed="' + (m === mode) + '">' + M[m][0] + "</button>"; }).join("") + "</div>" +
        '<div class="scan ' + (bad ? "bad" : mode) + '">' + head(it) +
        (mode === "look" ? '<p class="cd">' + t("Reorder below ", "Order level ") + fmt(it.min) + " · ₹" + fmt(Math.round(it.qty * it.rate)) + t(" of stock", " ka maal") + "</p>" + lots(it) + '<button class="confirm" id="led">' + t("Open its full register", "Poora register kholein") + "</button>"
          : '<div class="qtybox"><output id="q" aria-live="polite">' + (buf === "" ? "0" : fmt(n)) + "</output><small>" + unit(it) + '</small></div><div class="note" role="status">' + (bad || note) + '</div><div class="pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, "C", 0, "⌫"].map(function (x) { return '<button data-k="' + x + '"' + (x === "⌫" ? ' aria-label="Delete"' : x === "C" ? ' aria-label="Clear"' : "") + ">" + x + "</button>"; }).join("") + '</div><button class="confirm ' + M[mode][1] + '" id="save"' + (bad || buf === "" || (!n && mode !== "count") ? " disabled" : "") + ">" + act + "</button>") + "</div>", "form");
      on("back", function () { if (busy) return; if (back !== rackView) away(); back(); }); on("led", function () { find(it, back); });
      $("body").querySelector(".modes").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; mode = b.dataset.m; buf = mine && mode === k.dir ? String(k.qty) : ""; fresh = true; draw(); };
      var pad = $("body").querySelector(".pad"); if (pad) pad.onclick = function (e) { var b = e.target.closest("button"); if (b) press(b.dataset.k); };
      on("save", function () { commit(it, mode, n, mine && mode === k.dir); });
    };
    var press = function (x) {
      if (x === "C") buf = ""; else if (x === "⌫") buf = buf.slice(0, -1); else buf = String(+((fresh ? "" : buf) + x)).slice(0, 5);
      fresh = false; draw(); var b = $("body").querySelector('[data-k="' + x + '"]'); if (b) b.focus({ preventScroll: true });
    };
    keys = function (e) { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("⌫"); else if (e.key === "Enter" && !/BUTTON|A|INPUT/.test(document.activeElement.tagName) && $("save") && !$("save").disabled) $("save").click(); };
    draw(); say(mine && step === 1 && mode === "out" ? "f1" : "");
  }

  /* ---- every change goes through here, so stock, lots, lists and the log can never disagree ---- */
  function move(it, d, o) {
    var e = Object.assign({ code: it.code, name: it.name, d: d, u: unit(it), t: clock(), wait: off }, o); it.qty += d; if (it.empty) return e;
    if (d > 0) { var last = it.lots[it.lots.length - 1]; if (o && o.lot) it.lots.push(o.lot); else if (o && o.kind) last.q += d; else it.lots.push({ c: lotCode(it), q: d, d: "27 Dec", v: it.ven }); }
    else for (var n = -d, i = 0; n > 0 && i < it.lots.length; i++) { var x = Math.min(n, it.lots[i].q); it.lots[i].q -= x; n -= x; }
    if (o && o.kind) it.adj += d; else if (d > 0) it.in0 += d; else it.out0 -= d;
    log.unshift(e); scans++; paintState(); return e;
  }
  function lotCode(it) { return it.code + "-A" + it.lots.length; }
  function clock() { var k = task(step); if (k) return k.clock; mins += 2; var h = Math.floor(mins / 60); return (h % 12 || 12) + ":" + ("0" + mins % 60).slice(-2) + (h < 12 ? " am" : " pm"); }
  function roll(el, a, b) {
    if (!el) return; if (calm || a === b) { el.textContent = fmt(b); return; }
    var s = performance.now(), f = function (n) { var k = Math.min(1, (n - s) / 700); k = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(a + (b - a) * k)); if (k < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  function commit(it, mode, n, done) {
    var was = it.qty, wasLow = low(it), d = mode === "count" ? n - was : mode === "out" ? -n : n, guide = done && step < 4, first = step === 1 && done;
    beep(true); $("stage").classList.remove("zoom");
    if (d) move(it, d, mode === "count" ? { kind: "count", note: t("counted ", "gina ") + fmt(n) } : null); sync();
    if (room) { if (mode === "count") room.go({ lvl: "bin", id: it.id }, 700); else { room.go({ lvl: mode === "out" ? "work" : "floor" }, 1300); if (mode === "out") room.toLine(it); else room.toRack(it, function () { room.truck(false); }); } }
    var isLow = low(it), now = it.qty, wait = off, play = true;
    (cur = function () {
      var tag = mode === "count" ? (d ? t("Stock corrected", "Stock theek hua") : t("Count matches", "Ginti sahi hai")) : (mode === "out" ? t("Issued ", "Gaye: ") : t("Received ", "Aaye: ")) + fmt(n) + " " + unit(it);
      var b = '<div class="scan done"><div class="top"><span class="tag ' + (mode === "out" ? "out" : mode === "count" ? "adj" : "in") + '">' + tag + "</span><h2>" + (first ? t("The count changed as they left.", "Maal gaya, ginti usi waqt badli.") : esc(it.name)) + '</h2><div class="cd">' + (first ? esc(it.name) + " · " : "") + it.code + " · RACK " + it.rack + '</div><div class="math"><s>' + fmt(was) + '</s><b id="nw">' + fmt(now) + "</b><span>" + unit(it) + t(" left", " bache") + "</span></div></div>";
      if (first) b += "<p>" + t("The paper register would say 500 until evening.", "Kaagaz ka register shaam tak 500 hi dikhata.") + "</p>";
      if (mode === "count" && d) b += "<p>" + t("The gap is saved as a correction, with the time. The old number is not wiped out.", "Farq alag se record hua, samay ke saath. Purana number mita nahi.") + "</p>";
      if (isLow && !wasLow) b += '<p class="flag">' + t("It fell below " + fmt(it.min) + ", so it went on the <b>To order</b> list by itself.", fmt(it.min) + " se kam hua, to apne aap <b>Order</b> list mein aa gaya.") + "</p>";
      if (!isLow && wasLow) b += '<p class="flag ok">' + t("It is above " + fmt(it.min) + " again, so it came off the <b>To order</b> list by itself.", fmt(it.min) + " se upar aa gaya, to <b>Order</b> list se apne aap hat gaya.") + "</p>";
      if (wait) b += '<p class="flag">' + t("Saved on this phone. It will be sent when the internet is back.", "Isi phone mein save hai. Internet aate hi chala jaayega.") + "</p>";
      if (!guide) b += lots(it); b += "</div>";
      if (guide) b += '<p class="you"><b>' + t("For you:", "Aapke liye:") + "</b> " + task(step).you + "</p>";
      show((guide ? dots() : "") + b + '<button class="go push" id="nx">' + (guide ? task(step).nx : t("Back to the rack", "Rack par wapas")) + "</button>" + (d ? '<button class="link" id="undo">' + t("Undo this", "Yeh entry hatayein") + "</button>" : ""), "mid");
      if (play) { play = false; roll($("nw"), was, now); }
      // The line must match what really happened, so it stays quiet if the visitor typed a different number.
      say(guide && (first || (step === 2 && !isLow && wasLow) || (step === 3 && isLow && !wasLow)) ? "d" + step : "", 350);
      on("nx", guide ? next : rackView);
      on("undo", function () { move(it, -d, { kind: "undo", note: t("undo", "wapas") }); sync(); toast(t("Reversed. Both entries stay in the log.", "Wapas ho gaya. Dono entry record mein rahengi.")); if (room) room.go({ lvl: "floor" }); rackView(); });
    })();
  }

  /* ---- the store keeps working while the owner watches ---- */
  function toast(s) { var e = $("toast"); e.innerHTML = s; e.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { e.classList.remove("on"); }, 3400); }
  var BUSY = ["NUT-0001", "WSH-0001", "BLT-0002", "SPR-0001", "NUT-0002", "PIN-0001", "WSH-0002", "BLT-0003"], turn = 0;
  setInterval(function () {
    if (!items || busy || off || document.hidden || !(step === 4 || step > 5) || !{ stock: 1, log: 1, free: 1 }[view] || left < 1) return;
    left--; var it = get(BUSY[turn % BUSY.length]), into = turn % 4 === 3, n = [40, 60, 25, 100, 30, 50][turn % 6]; turn++;
    if (!into && it.qty - n < it.min) into = true;
    var was = it.qty, v0 = worth(); move(it, into ? n : -n); sync();
    if (room && room.where().lvl === "floor" && !into) room.toLine(it);
    toast("<i></i><b>" + t("Store room", "Store room") + "</b> " + fmt(n) + " " + unit(it) + (into ? t(" came in", " aaye") : t(" went out", " gaye")));
    if (view === "log") { cur(); var f = $("body").querySelector(".ent"); if (f) f.classList.add("new"); return; }
    var c = $("body").querySelector('[data-q="' + it.code + '"]'); if (c) { roll(c, was, it.qty); var w = c.closest(".row"); w.classList.remove("new"); void w.offsetWidth; w.classList.add("new"); }
    roll($("kv"), v0, worth()); roll($("ks"), scans - 1, scans);
  }, 5200);
  function worth() { return Math.round(items.reduce(function (s, i) { return s + (i.empty ? 0 : i.qty * i.rate); }, 0)); }
  function paintState() {
    var w = log.filter(function (e) { return e.wait; }).length; $("made").className = off ? "off" : "";
    $("made").innerHTML = "<i></i>" + (off ? (w ? w + t(" waiting", " baaki") : t("No internet", "Internet nahi")) : t("Sample stock", "Sample stock"));
  }

  /* ---- owner's views ---- */
  function tile(k, v, id, go, warn) { return "<" + (go ? 'button data-go="' + go + '"' : "div") + ' class="stat' + (warn ? " alert" : "") + '"><span>' + k + "</span><b>" + (/^₹/.test(v) ? "₹" : "") + "<i" + (id ? ' id="' + id + '"' : "") + ">" + String(v).replace("₹", "") + "</i></b>" + (go ? "<em>›</em>" : "") + "</" + (go ? "button" : "div") + ">"; }
  function goes() { $("body").querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { open(b.dataset.go); }; }); }
  function search(id, ph) { return '<label class="srch" for="' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg><input id="' + id + '" type="search" aria-label="' + ph + '" placeholder="' + ph + '" autocomplete="off"></label>'; }
  function stockView() {
    cur = stockView; view = "stock"; var real = items.filter(function (i) { return !i.empty; }), eve = step === 4, open = real.reduce(function (s, i) { return s + i.lots.filter(function (x) { return x.q > 0; }).length; }, 0);
    show((eve ? dots() + "<h2>" + t("7 pm. You are home. The evening shift is still working.", "Shaam 7 baje. Aap ghar par hain, shift abhi chal rahi hai.") + '</h2><p class="lead">' + t("Watch the numbers move as they scan. Tap a part for its full register.", "Wahan scan hota hai, yahan number badalta hai. Part par tap karke uska register dekhiye.") + '</p><button class="go" id="nx">' + t("Next: try one of your own parts", "Aage: apna ek part daaliye") + "</button>" : "<h2>" + t("Stock right now", "Abhi ka stock") + "</h2>") +
      '<div class="stats">' + tile(t("Stock value", "Stock ki keemat"), "₹" + fmt(worth()), "kv") + tile(t("Below reorder", "Order level se kam"), lows().length, "kl", "order", lows().length) + tile(t("Scans today", "Aaj ke scan"), scans, "ks", "log") + tile(t("Open lots", "Khule lot"), open) + "</div>" +
      search("find", t("Search name, code or rack", "Naam, code ya rack likhiye")) + '<div id="rows"></div>', true);
    say(eve ? "eve" : "");
    var draw = function () {
      var q = $("find").value.trim().toLowerCase(), r = real.filter(function (i) { return (i.name + " " + i.code + " " + i.rack).toLowerCase().indexOf(q) > -1; });
      $("rows").innerHTML = CATS.map(function (c) {
        var l = r.filter(function (i) { return c[2].indexOf(i.kind) > -1; }); if (!l.length) return ""; var n = l.filter(low).length;
        return '<div class="cat" style="--cc:' + c[1] + '"><div class="hd"><i></i><b>' + c[0] + "</b><span>" + l.length + " items · ₹" + fmt(Math.round(l.reduce(function (s, i) { return s + i.qty * i.rate; }, 0))) + "</span>" + (n ? "<em>" + n + t(" to order", " order") + "</em>" : "") + "</div>" + l.map(row).join("") + "</div>";
      }).join("") || '<p class="lead">' + t("No item matches. Try a part name or a rack number.", "Koi item nahi mila. Part ka naam ya rack number likhiye.") + "</p>";
    };
    $("find").oninput = draw; $("rows").onclick = function (e) { var b = e.target.closest(".row"); if (b) find(items[b.dataset.i], stockView); }; on("nx", next); goes(); draw();
  }
  function row(i) { return '<button class="row' + (low(i) ? " low" : "") + '" data-i="' + i.id + '"><span><b>' + esc(i.name) + "</b><small>" + i.code + " · " + i.rack + '</small></span><span class="n"><span data-q="' + i.code + '">' + fmt(i.qty) + "</span><small>" + (low(i) ? t("Reorder", "Order karein") : t("min ", "min ") + fmt(i.min)) + "</small></span></button>"; }
  // One item's register. The camera flies to its bin at the same time.
  function find(it, back) {
    cur = function () { find(it, back); }; flatRack = it.r; view = "item";
    var use = it.use, last = use ? it.qty / use : 0, m = months(it), rate = [it.rate0, it.rate], mine = log.filter(function (e) { return e.code === it.code; });
    var R = function (a, b) { return "<div><span>" + a + "</span><b>" + b + "</b></div>"; };
    show('<button class="x" id="bk" aria-label="' + t("Back", "Wapas") + '">×</button><div class="top"><h2>' + esc(it.name) + '</h2><div class="cd">' + it.code + " · RACK " + it.rack + " · " + esc(it.ven) + '</div></div><div class="ltiles"><div class="big' + (low(it) ? " bad" : "") + '"><span>' + t("In store now", "Abhi stock") + "</span><b>" + fmt(it.qty) + "</b><small>" + (low(it) ? t("Below reorder level", "Order level se kam") : unit(it)) + "</small></div>" +
      (use ? R(t("Used per month", "Mahine ka kharch"), fmt(use)) + R(t("Will last", "Kitna chalega"), last < .25 ? t("Under a week", "Hafte se kam") : last < 1 ? t(Math.max(1, Math.round(last * 4.3)) + " weeks", Math.max(1, Math.round(last * 4.3)) + " hafte") : t(Math.round(last * 10) / 10 + " months", Math.round(last * 10) / 10 + " mahine")) : "") + R(t("Reorder level", "Order level"), fmt(it.min)) + "</div>" +
      (use ? "<h3>" + t("Month by month", "Mahine ka hisaab") + '</h3><table><thead><tr><th scope="col">' + t("Month", "Mahina") + '</th><th scope="col">' + t("Start", "Shuru") + '</th><th scope="col">' + t("In", "Aaya") + '</th><th scope="col">' + t("Out", "Gaya") + '</th><th scope="col">' + t("Left", "Bacha") + "</th></tr></thead><tbody>" +
      m.map(function (x, i) { return "<tr" + (i ? "" : ' class="cur"') + "><td>" + x[0] + "</td><td>" + fmt(x[1]) + '</td><td class="g">+' + fmt(x[2]) + '</td><td class="o">−' + fmt(x[3]) + "</td><td><b>" + fmt(x[4]) + "</b>" + (x[5] ? "<small>" + t("count fix ", "ginti farq ") + (x[5] > 0 ? "+" : "−") + fmt(Math.abs(x[5])) + "</small>" : "") + "</td></tr>"; }).join("") + "</tbody></table>" +
      "<h3>" + t("Price you paid", "Khareed ka rate") + '</h3><p class="price"><span>Nov ₹' + rate[0] + "</span><span>Dec ₹" + rate[1] + "</span><b" + (rate[1] > rate[0] ? "" : ' class="dn"') + ">" + (rate[1] === rate[0] ? t("no change", "koi farq nahi") : (rate[1] > rate[0] ? "▲ " : "▼ ") + Math.abs(Math.round((rate[1] / rate[0] - 1) * 1000) / 10) + "%") + "</b></p>" : "") +
      lots(it) + (mine.length ? "<h3>" + t("Today", "Aaj") + "</h3>" + mine.map(entry).join("") : ""), true);
    if (room) room.go({ lvl: "bin", id: it.id }, 1500); on("bk", function () { away(); back(); });
  }
  function months(it) { // worked back from today's count, so Start + In − Out always equals Left
    var u = it.use, a = [["Dec", 0, it.in0, it.out0, it.qty, it.adj]]; a[0][1] = it.qty - it.adj - it.in0 + it.out0;
    a.push(["Nov", 0, Math.round(u * 1.1), u, a[0][1], 0]); a[1][1] = a[1][4] - a[1][2] + a[1][3]; a.push(["Oct", 0, u, Math.round(u * .9), a[1][1], 0]); a[2][1] = a[2][4] - a[2][2] + a[2][3]; return a;
  }
  function orderView() {
    cur = orderView; view = "order";
    var l = lows(), soon = items.filter(function (i) { return !i.empty && !low(i) && i.qty <= i.min * 1.5; }), buy = function (i) { return Math.max(i.use, i.min * 2 - i.qty); }, text = t("To order:", "Order karna hai:") + "\n" + l.map(function (i) { return "- " + i.name + ": " + fmt(buy(i)) + " pcs (" + t("have ", "stock ") + fmt(i.qty) + ")"; }).join("\n");
    var card = function (i, s) { return '<button class="ord' + (s ? " soon" : "") + '" data-i="' + i.id + '"><span><b>' + esc(i.name) + "</b><small>" + t("Have ", "Stock ") + fmt(i.qty) + " · " + t("reorder below ", "order level ") + fmt(i.min) + " · " + esc(i.ven) + "</small></span>" + (s ? "" : "<strong>" + fmt(buy(i)) + "<small>" + t("to order", "order") + "</small></strong>") + "</button>"; };
    show("<h2>" + (l.length ? t("Needs ordering", "Order karna hai") : t("Nothing to order", "Abhi kuch order nahi karna")) + '</h2><p class="lead">' + (l.length ? t("Items land here when they fall below the level you set.", "Aapke tay kiye level se kam hote hi item yahan aa jaata hai.") : t("Every item is above its reorder level. Issue some oil seals to see one land here.", "Har item level se upar hai. Kuch oil seal issue karke dekhiye.")) + "</p><div>" + l.map(function (i) { return card(i); }).join("") + "</div>" +
      (l.length ? '<button class="alt" id="copy">' + t("Copy the list for WhatsApp", "WhatsApp ke liye list copy karein") + "</button>" : "") + (soon.length ? "<h3>" + t("Running low soon", "Jaldi kam hone wale") + "</h3><div>" + soon.map(function (i) { return card(i, 1); }).join("") + "</div>" : ""), true);
    $("body").querySelectorAll(".ord").forEach(function (b) { b.onclick = function () { find(items[b.dataset.i], orderView); }; });
    on("copy", function () { var b = $("copy"), ok = function () { b.textContent = t("Copied. Paste it to your supplier", "Copy ho gayi. Supplier ko bhej dijiye"); }, no = function () { b.textContent = t("Copying is blocked in this browser", "Is browser mein copy band hai"); }; try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); } });
  }
  function entry(e) { var k = e.kind === "undo" ? t("undone", "wapas liya") : e.kind === "count" ? t("count fix", "ginti farq") : e.d < 0 ? t("went out", "gaya") : t("came in", "aaya"); return '<div class="ent ' + (e.kind ? "adj" : e.d < 0 ? "out" : "in") + '"><span><b>' + esc(e.name) + "</b><small>" + (e.t ? e.t + " · " : "") + k + (e.wait ? " · " + t("waiting to send", "bhejna baaki") : "") + "</small></span><strong>" + (e.d < 0 ? "−" : "+") + fmt(Math.abs(e.d)) + "</strong></div>"; }
  function logView() {
    cur = logView; view = "log"; var y = $("body").scrollTop, was = $("body").querySelector(".logs");
    show("<h2>" + t("Every movement, kept", "Har entry ka record") + '</h2><p class="lead">' + t("Nothing here is ever deleted. An undo adds a second line, so you can trace where a count went wrong.", "Yahan se kuch delete nahi hota. Undo bhi nayi line banata hai, to galti kahan hui yeh dikh jaata hai.") + '</p><div class="logs">' + log.map(entry).join("") + '</div><button class="alt" id="csv">' + t("Download for Excel (CSV)", "Excel ke liye download (CSV)") + "</button>", true); if (was) $("body").scrollTop = y;
    on("csv", function () { var a = document.createElement("a"); a.href = "data:text/csv;charset=utf-8," + encodeURIComponent("\ufeffTime,Item,Quantity,Type\r\n" + log.map(function (e) { return [e.t, '"' + e.name.replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"', e.d, e.kind || (e.d < 0 ? "issue" : "receive")].join(","); }).join("\r\n")); a.download = "sample-stock-log.csv"; document.body.appendChild(a); a.click(); a.remove(); });
  }

  /* ---- everything the tool does, each with a way to try it ---- */
  function moreView(back) {
    if (typeof back !== "function") back = null; // also used as a click handler
    cur = function () { moreView(back); }; view = "more";
    var see = function (c, m) { return function () { var i = get(c); view = "rack"; if (room) { busy = true; room.go({ lvl: "bin", id: i.id }, 1400, function () { busy = false; }); } flatRack = i.r; form(i, m, moreView); }; };
    var F = [
      ["scan", t("Receive, issue, count, look up", "Maal aaya, gaya, ginti, dekhein"), t("One scan, four jobs. It won't issue more than you have.", "Ek scan, chaar kaam. Stock se zyada issue nahi hota."), see("BRG-0002", "in")],
      ["recv", t("Book in a delivery", "Naya maal darj karein"), t("Vendor, invoice, rate and expiry are saved, and each lot gets its own label.", "Vendor, invoice, rate aur expiry save hoti hai. Har lot ka apna label banta hai."), recvView],
      ["count", t("Stocktake", "Stock ki ginti"), t("Type what you counted. The gap is logged as a correction.", "Jo gina woh likhiye. Farq alag se record hota hai."), see("SPR-0001", "count")],
      ["stock", t("Oldest lot first", "Purana lot pehle"), t("See which lot to open next, so nothing sits and expires.", "Kaunsa lot pehle kholna hai, yeh dikhta hai."), see("GSK-0001", "look")],
      ["log", t("A register for every item", "Har item ka register"), t("In, out and left each month, how long it will last, and price changes.", "Har mahine kitna aaya, gaya, bacha. Kitna chalega, aur rate kitna badla."), function () { find(get("SEL-0001"), moreView); }],
      ["order", t("Reorder list", "Order ki list"), t("Low items list themselves. Copy the list to WhatsApp.", "Kam maal apne aap list mein aata hai. List WhatsApp par bhejiye."), function () { open("order"); }],
      ["labels", t("Barcode labels", "Barcode label"), t("Print for every bin and every lot, on a label printer or a sheet.", "Har bin aur lot ke liye print, label printer ya sheet par."), labelsView],
      ["off", t("Works without internet", "Bina internet ke chalta hai"), t("Scans wait on the phone and go up when the signal returns.", "Scan phone mein rukte hain, signal aate hi chale jaate hain."), offView],
      ["log", t("Undo without hiding", "Undo, par chhupta nahi"), t("Mistakes are reversed, never erased. Download it all for Excel.", "Galti wapas hoti hai, mitti nahi. Sab Excel mein download hota hai."), function () { open("log"); }],
      ["find", t("Value by category", "Category ki keemat"), t("Stock value and low items for each kind of part.", "Har tarah ke maal ki keemat aur kami."), function () { open("stock"); }],
      ["lock", t("Simple screen for staff", "Staff ke liye simple screen"), t("Staff see big buttons only. Setup stays locked for you.", "Staff ko sirf bade button dikhte hain. Setup aapke paas lock rehta hai.")],
      ["items", t("Load many items at once", "Ek saath saare item"), t("Paste a list and codes are made by category.", "List paste kijiye, code category se bante hain.")]];
    show(tabs(0, back) + "<h2>" + t("What Store Control does", "Store Control kya karta hai") + '</h2><p class="lead">' + t("The same kind of tool runs every day at a parts manufacturer. Tap one to try it.", "Aisa hi tool ek parts manufacturer mein roz chalta hai. Kisi par tap karke dekhiye.") + '</p><div class="feats">' + F.map(function (f, i) { return "<" + (f[3] ? "button" : "div") + ' class="feat" data-f="' + i + '">' + svg(f[0]) + "<span><b>" + f[1] + "</b><small>" + f[2] + "</small></span>" + (f[3] ? "<em>" + t("Try", "Dekhein") + "</em></button>" : "</div>"); }).join("") + '</div><button class="go" id="fin">' + t("How it starts in your store room", "Aapke yahan kaise shuru hoga") + "</button>", true);
    $("body").querySelectorAll("button.feat").forEach(function (b) { b.onclick = function () { if (busy) return; if (step < 1) { begin(); $("hint").hidden = true; } F[b.dataset.f][3](); }; }); wire(back); on("fin", function () { if (step < 6) { step = 6; reach(6); board(); if (room) room.dusk(false); } endView(); });
  }
  function recvView() {
    cur = recvView; view = "more"; if (room) { room.go({ lvl: "gate" }, 1300); room.truck(true); }
    var F = function (id, l, v, x) { return '<label for="' + id + '">' + l + '<input id="' + id + '" value="' + v + '" autocomplete="off" ' + (x || 'maxlength="24"') + "></label>"; };
    show('<button class="x" id="back" aria-label="' + t("Back", "Wapas") + '">×</button><h2>' + t("Book in a delivery", "Naya maal darj karein") + '</h2><label for="di">' + t("Item", "Item") + '<select id="di">' + items.filter(function (i) { return !i.empty; }).map(function (i) { return '<option value="' + i.id + '"' + (i.code === "GSK-0003" ? " selected" : "") + ">" + esc(i.name) + "</option>"; }).join("") + '</select></label><div class="two">' + F("dq", t("Quantity received", "Kitna aaya"), 200, 'type="number" inputmode="numeric" min="1" step="1"') + F("dv", t("Vendor", "Vendor"), "Vendor B") + F("dl", t("Invoice no.", "Invoice no."), "INV-4471") + F("de", t("Expiry, if any", "Expiry, agar ho"), "", 'type="date"') + '</div><p class="err" id="err" role="alert"></p><button class="go push" id="bk">' + t("Book in and make label", "Darj karein, label banayein") + "</button>", "mid");
    on("back", function () { if (room) room.truck(false); away(); moreView(); });
    on("bk", function () {
      var it = items[$("di").value], q = +$("dq").value; if (!(q > 0) || q % 1 || q > 99999) { $("err").textContent = t("Enter a whole number up to 99,999.", "99,999 tak poora number daaliye."); return; }
      var lot = { c: lotCode(it), q: q, d: "27 Dec", v: $("dv").value.trim() || it.ven }, inv = $("dl").value.trim(), ex = $("de").value, was = it.qty; move(it, q, { lot: lot }); beep(true); sync(); if (room) { room.go({ lvl: "floor" }, 1300); room.toRack(it, function () { room.truck(false); }); }
      (cur = function () {
        show('<div class="scan done"><div class="top"><span class="tag in">' + t("Received ", "Aaye: ") + fmt(q) + " " + unit(it) + "</span><h2>" + esc(it.name) + '</h2><div class="cd">' + esc(lot.v) + (inv ? " · " + esc(inv) : "") + (ex ? " · exp " + ex.split("-").reverse().join("/") : "") + '</div><div class="math"><s>' + fmt(was) + "</s><b>" + fmt(was + q) + "</b><span>" + unit(it) + '</span></div></div></div><div class="feed" id="lab"></div><p class="lead">' + t("This lot has its own code. Months later you can still tell which vendor it came from.", "Is lot ka apna code hai. Mahino baad bhi pata chalega kis vendor se aaya tha.") + '</p><button class="go push" id="nx">' + t("See everything it does", "Aur kya karta hai, dekhiye") + "</button>", "mid");
        pic({ name: it.name, rack: it.rack, code: lot.c }, "lab"); on("nx", moreView);
      })();
    });
  }
  function pic(o, into) { var c = label(o); c.className = "label"; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Barcode label for " + o.name); $(into).appendChild(c); }
  function labelsView() {
    cur = labelsView; view = "more"; var l = items.filter(function (i) { return !i.empty && (i.r === "A" || i.id === OWN); });
    show('<button class="x" id="back" aria-label="' + t("Back", "Wapas") + '">×</button><h2>' + t("Labels for Rack A", "Rack A ke label") + '</h2><p class="lead">' + t("Real barcodes, one for each bin. Your items get their own.", "Asli barcode, har bin ke liye ek. Aapke items ke apne banenge.") + '</p><button class="go" id="pr">' + t("Print " + l.length + " labels", l.length + " label print karein") + '</button><div class="sheet" id="lab"></div>', true);
    l.forEach(function (i) { pic(i, "lab"); }); on("back", moreView);
    on("pr", function () { var s = $("lab"); s.classList.remove("print"); void s.offsetWidth; s.classList.add("print"); s.querySelectorAll(".label").forEach(function (c, i) { c.style.animationDelay = i * .22 + "s"; }); toast(t("Shown only. The real tool sends these to your label printer.", "Yahan sirf dikhaya hai. Asli tool label printer par bhejta hai.")); });
  }
  function offView() {
    cur = offView; view = "more"; var w = log.filter(function (e) { return e.wait; }).length;
    show('<button class="x" id="back" aria-label="' + t("Back", "Wapas") + '">×</button><h2>' + (off ? t("The internet is down. Keep working.", "Internet band hai. Kaam chalta rahega.") : t("Switch off the internet", "Internet band karke dekhiye")) + '</h2><p class="lead">' + (off ? t("Scan a few parts. They are saved on the phone and counted here.", "Kuch part scan kijiye. Woh phone mein save hote hain aur yahan ginte hain.") : t("This only pretends, so your own connection is not touched.", "Yeh sirf dikhane ke liye hai. Aapka internet band nahi hoga.")) + '</p><button class="sw" id="sw" role="switch" aria-checked="' + !off + '"><i></i><span>' + (off ? t("Internet is off", "Internet band hai") : t("Internet is on", "Internet chalu hai")) + "</span></button>" +
      (off ? '<div class="stats">' + tile(t("Waiting to send", "Bhejna baaki"), w, "", "", w) + tile(t("Lost", "Khoya"), 0) + '</div><button class="go push" id="sc">' + t("Scan a part now", "Ab ek part scan karein") + "</button>" : ""), "mid");
    on("back", moreView); on("sc", function () { var i = get("PIN-0002"); view = "rack"; form(i, "out", offView); if (room) room.go({ lvl: "bin", id: i.id }, 1300); });
    on("sw", function () { off = !off; if (!off) { log.forEach(function (e) { e.wait = false; }); if (w) { beep(true); toast(t(w + (w > 1 ? " scans" : " scan") + " sent. Nothing was lost.", "Saare scan pahunch gaye. Kuch nahi khoya.")); } } paintState(); offView(); });
  }

  /* ---- the visitor's own part ---- */
  function ownForm() {
    cur = ownForm; say("own"); if (room) room.dusk(false); var had = items[OWN].empty ? null : items[OWN];
    show(dots() + "<h2>" + t("Now put your own part on the rack.", "Ab apna ek part rack par rakhiye.") + '</h2><label for="nm">' + t("A part you make or buy", "Jo part aap banate ya khareedte hain") + '<input id="nm" maxlength="34" autocomplete="off" placeholder="Engine mount" value="' + (had ? esc(had.name) : "") + '"></label>' +
      '<div class="two"><label for="nq">' + t("How many now", "Abhi kitne hain") + '<input id="nq" type="number" inputmode="numeric" min="1" value="' + (had ? had.qty : 240) + '"></label><label for="nl">' + t("Reorder below", "Order level") + '<input id="nl" type="number" inputmode="numeric" min="0" value="' + (had ? had.min : 100) + '"></label></div>' +
      '<p class="err" id="err" role="alert"></p><button class="go push" id="mk">' + t("Make its label", "Label banaiye") + '</button><p class="fine">' + t("What you type stays on this phone or computer.", "Jo aap likhte hain, isi phone ya computer mein rehta hai.") + '</p><button class="link" id="skip">' + t("Skip this", "Rehne dein") + "</button>", "mid");
    on("skip", function () { step = 6; reach(6); away(); endView(); });
    on("mk", function () {
      var name = $("nm").value.trim(), q = +$("nq").value, m = +$("nl").value;
      var bad = !name ? t("Type the name of one part.", "Ek part ka naam likhiye.") : !(q > 0) || q % 1 || q > 99999 ? t("Enter how many you have, as a whole number up to 99,999.", "Kitne hain, poora number daaliye, 99,999 tak.") : !(m >= 0) || m % 1 || m > 99999 ? t("Enter a whole number for the reorder level.", "Order level ke liye poora number daaliye.") : "";
      if (bad) { $("err").textContent = bad; return; }
      var it = items[OWN], code = ((name.toUpperCase().replace(/[^A-Z]/g, "") + "PRT").slice(0, 3)) + "-0001";
      if (items.some(function (i) { return i !== it && i.code === code; })) code = code.slice(0, 3) + "-0002";
      Object.assign(it, { ven: t("Your vendor", "Aapka vendor"), lots: [{ c: code + "-A0", q: q, d: "27 Dec", v: t("Your vendor", "Aapka vendor") }], adj: 0, in0: 0, out0: 0, name: name, s: name.length > 11 ? name.slice(0, 10) + "…" : name, qty: q, min: m, code: code, empty: false, full: Math.max(q * 1.3, 10)});
      if (room) room.setLabel(it, label(it));
      sync(); busy = true; $("stage").classList.add("zoom");
      var done = function () { busy = false; beep(true); madeView(it); }; flatRack = it.r; if (room) room.go({ lvl: "bin", id: it.id }, 1700, done); else done();
    });
  }
  function madeView(it) {
    cur = function () { madeView(it); }; say("made", 350);
    show(dots() + "<h2>" + esc(it.name) + t(" now has its own label.", " ka apna label ban gaya.") + '</h2><div id="lab"></div><p class="lead">' + t("This barcode is real. Any barcode scanner app can read it off this screen. Every bin in your store room would get one.", "Yeh asli barcode hai. Koi bhi barcode scanner app ise screen se padh sakta hai. Aapke har bin par aisa label lagega.") + '</p><button class="go push" id="nx">' + t("How would this start in my factory?", "Meri factory mein kaise hoga?") + '</button><button class="link" id="try">' + t("Scan it and issue some", "Ise scan karke dekhein") + "</button>", "mid");
    var c = label(it); c.className = "label"; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Barcode label for " + it.name); $("lab").appendChild(c);
    on("nx", function () { step = 6; reach(6); away(); endView(); }); on("try", function () { step = 6; reach(6); form(it, "out"); });
  }
  /* ---- questions owners ask, and what could be built next ---- */
  function chat(text) { return "https://wa.me/" + ((window.TARANMOS || {}).whatsapp || "919582730900") + "?text=" + encodeURIComponent(text); }
  function wa() { return '<a class="go wa" id="wa" target="_blank" rel="noopener" href="' + chat(t("Hello Jusvin, I tried the store room demo. I want to ask about my factory.", "Namaste Jusvin, maine store room ka demo dekha. Apni factory ke baare mein baat karni hai.")) + '">' + t("Ask Jusvin on WhatsApp", "Jusvin se WhatsApp par poochhein") + "</a>"; }
  function asked() { $("wa").addEventListener("click", function () { reach(7); }); }
  function qa(l) { return l.map(function (x) { return "<details><summary>" + x[0] + "</summary><p>" + x[1] + "</p></details>"; }).join(""); }
  function questions() {
    return [
      [t("Before you start", "Shuru karne se pehle"), "", [
        [t("Do I have to leave Tally?", "Kya Tally chhodna padega?"), t("No. This works beside Tally. Your billing and accounts stay as they are.", "Nahi. Yeh Tally ke saath chalta hai. Billing aur accounts waise hi rehte hain.")],
        [t("What do I need to buy?", "Mujhe kya khareedna padega?"), t("Staff can scan with a phone. You need a printer for the labels, and a USB scanner if you prefer one. We don't supply printers or scanners.", "Staff phone se scan kar sakta hai. Label ke liye printer chahiye, aur chahein to USB scanner. Printer aur scanner hum nahi dete.")],
        [t("Are there running costs?", "Baad mein bhi kharcha hai?"), t("Yes. Your stock data lives in an online database. You pay its hosting and database subscription, separate from the setup.", "Haan. Aapka stock data online database mein rehta hai. Uski hosting aur database ka subscription aap dete hain, setup se alag.")],
        [t("My staff don't use computers.", "Mera staff computer nahi chalata."), t("They scan, enter a number and press one button. You can try the same thing in this demo.", "Scan karna, number daalna, ek button dabana. Isi demo mein aap khud karke dekh sakte hain.")],
        [t("What if someone forgets to scan?", "Koi scan karna bhool jaaye to?"), t("That item will be wrong until the bin is counted again. The log helps you find where it went wrong.", "Us item ki ginti galat rahegi, jab tak bin dobara na gina jaaye. Record se pata chalta hai galti kahan hui.")],
        [t("My stock is only in a register. Can we still start?", "Stock sirf register mein likha hai. Shuru ho sakta hai?"), t("Yes, but the items have to be typed into a list first. The 7 working days start when we get that list.", "Haan, par pehle items ki list type karni hogi. 7 working days list milne ke baad shuru hote hain.")],
        [t("Must the factory stop for counting?", "Kya ginti ke liye factory band karni hogi?"), t("No. You can count one rack at a time. An item is right from the moment its bin is counted.", "Nahi. Ek baar mein ek rack gin sakte hain. Jis bin ki ginti ho gayi, uska number sahi ho jaata hai.")],
        [t("I have 2,000 items. Will all of them go in?", "Mere paas 2,000 items hain. Kya sab aa jaayenge?"), t("Yes. Every item in one store room goes in, whether that is 300 or 2,000. The 7 working days start when we get your item list.", "Haan. Ek store room ke saare items aate hain, chahe 300 hon ya 2,000. 7 working days item list milne ke baad shuru hote hain.")]]],
      [t("Every day in the store", "Store mein roz"), "", [
        [t("Does every single piece need a label?", "Kya har piece par label lagega?"), t("No. The label goes on the bin or the pack. Staff scan it once and enter how many.", "Nahi. Label bin ya packet par lagta hai. Staff ek baar scan karke quantity daalta hai.")],
        [t("What if a label tears or gets oily?", "Label phat jaaye ya tel lag jaaye to?"), t("Type the item code instead, and print the same label again.", "Item code type kar dijiye, aur wahi label dobara print kar lijiye.")],
        [t("Someone entered the wrong quantity.", "Kisi ne galat quantity daal di."), t("Undo it. The wrong entry and the correction both stay in the log.", "Undo kar dijiye. Galat entry aur sudhaar, dono record mein rehte hain.")],
        [t("Can two people scan at the same time?", "Kya do log ek saath scan kar sakte hain?"), t("Yes, each on their own phone. With internet, the phones share one count.", "Haan, apne apne phone se. Internet ho to sab phone ek hi ginti dikhate hain.")],
        [t("Can I see who took the stock?", "Kya pata chalega maal kisne nikaala?"), t("The log shows the name set on each phone. If two people share a phone, it shows one name.", "Record mein us phone par set kiya naam aata hai. Do log ek phone chalayein to ek hi naam aayega.")],
        [t("Will this stop theft?", "Kya isse chori rukegi?"), t("Not by itself. Nothing can record a part that leaves without a scan. Regular counts show the gap and which days to check.", "Sirf isse nahi. Bina scan ke gaya maal kisi system mein nahi dikhta. Baar baar ginti se farq dikhta hai, aur kaunse din dekhne hain.")]]],
      [t("Your data", "Aapka data"), "", [
        [t("What if a phone is lost or breaks?", "Phone kho jaaye ya toot jaaye to?"), t("Scans already sent are safe in the shared database. Only scans still waiting on that phone would be lost.", "Jo scan bhej diye gaye, woh shared database mein safe hain. Sirf us phone mein ruke hue scan jaayenge.")],
        [t("Can I take my data out?", "Kya main apna data nikaal sakta hoon?"), t("Yes. Download the stock and the log for Excel, or one backup file with everything.", "Haan. Stock aur record Excel ke liye download kijiye, ya sab kuch ek backup file mein.")],
        [t("Does it make GST bills?", "Kya yeh GST bill banata hai?"), t("No. It only counts stock. Bills stay in Tally or wherever you make them now.", "Nahi. Yeh sirf stock ginta hai. Bill Tally mein, ya jahan abhi bante hain, wahin banenge.")]]]];
  }
  function extras() {
    return [
      [t("Can it cover two plants or godowns?", "Kya do plant ya godown jud sakte hain?"), t("Can be added. Each place keeps its own count, with one total for you and a record of what moved between them.", "Jud sakta hai. Har jagah ki apni ginti, aapke liye ek total, aur kya kahan gaya uska record.")],
      [t("Can it message me when stock runs low?", "Stock kam hone par mujhe message aa sakta hai?"), t("Can be added. Today you open the reorder list yourself. This would send it to your WhatsApp.", "Jud sakta hai. Abhi order list aapko kholni padti hai. Phir woh khud WhatsApp par aayegi.")],
      [t("Can I get one message every evening?", "Roz shaam ek message mil sakta hai?"), t("Can be added: what came in, what went out, what is low and what the stock is worth.", "Jud sakta hai: kya aaya, kya gaya, kya kam hai, aur stock ki keemat.")],
      [t("Can it make the purchase order?", "Kya yeh purchase order bana sakta hai?"), t("Can be added. The reorder list would become a PDF order for each vendor, ready for you to check and send.", "Jud sakta hai. Order list se har vendor ka PDF order banega, aap dekh kar bhej dein.")],
      [t("Can making a part reduce its raw material?", "Part bante hi uska raw material kam ho sakta hai?"), t("Can be added. You tell us what goes into each part, and the count falls when you enter how many were made.", "Jud sakta hai. Aap bataiye ek part mein kya lagta hai. Kitne bane yeh daalte hi ginti kam ho jaayegi.")],
      [t("Can I see which machine or job used it?", "Kaunsi machine ya job mein laga, dikh sakta hai?"), t("Can be added. Staff would pick the machine, department or job when they issue.", "Jud sakta hai. Issue karte waqt staff machine, department ya job chunega.")],
      [t("Can it record rejects and scrap?", "Reject aur scrap ka record ho sakta hai?"), t("Can be added, with a reason each time, so you see which vendor or part wastes the most.", "Jud sakta hai, har baar wajah ke saath. Phir dikhega kis vendor ya part mein sabse zyada nuksaan hai.")],
      [t("Can stock go into Tally by itself?", "Kya stock apne aap Tally mein ja sakta hai?"), t("Perhaps. We would need to see your Tally version and how your items are named before promising it.", "Shayad. Pehle aapka Tally version aur item ke naam dekhne honge, uske baad hi haan kahenge.")]];
  }
  function software() { // the first one exists and is in use; the rest are ideas, and say so
    return [
      ["rack", t("Factory ledger", "Factory ledger"), t("Pieces at each stage from cutting to packing, who did the work, and what is with outside job workers and owed to them.", "Cutting se packing tak har stage par kitne piece, kaam kisne kiya, aur job work par kitna maal aur paisa baaki hai."), 1],
      ["recv", t("Order and dispatch tracker", "Order aur dispatch tracker"), t("Which order is due, what is ready, and an answer when a customer asks where it is.", "Kaunsa order kab dena hai, kya taiyaar hai, aur customer poochhe to turant jawab.")],
      ["items", t("Quotation and costing", "Quotation aur costing"), t("Material, labour and margin go in. A clean PDF quote comes out, and old quotes stay easy to find.", "Material, labour aur margin daaliye, saaf PDF quote milega. Purane quote bhi turant milenge.")],
      ["scan", t("Quality check record", "Quality check record"), t("Readings and photos for each batch, ready when a customer complains or asks for a report.", "Har batch ki reading aur photo. Customer complaint kare ya report maange, sab taiyaar.")],
      ["log", t("Machine service reminders", "Machine service reminder"), t("What is due for service, what broke down, and how long each machine stood idle.", "Kis machine ki service baaki hai, kya kharab hua, aur machine kitni der band rahi.")],
      ["lock", t("Die and tool register", "Die aur tool register"), t("Where each die is, how many pieces it has made, and when it needs sharpening.", "Kaunsi die kahan hai, kitne piece bana chuki hai, aur dhaar kab lagani hai.")],
      ["count", t("Attendance and piece-rate pay", "Haazri aur piece-rate hisaab"), t("Days worked and pieces made, added up into what each person is owed.", "Kitne din aaye, kitne piece banaye, aur kisko kitna dena hai.")],
      ["off", t("Payment follow-up", "Payment follow-up"), t("Who owes you, for how many days, with a polite WhatsApp reminder ready to send.", "Kisse kitna lena hai, kitne din ho gaye, aur WhatsApp reminder likha hua taiyaar.")],
      ["order", t("Ordering page for your dealers", "Dealers ke liye order page"), t("Dealers see your parts and place orders on their phone, instead of calling.", "Dealer phone par part dekh kar order dete hain, call karne ki zaroorat nahi.")],
      ["find", t("Owner's daily screen", "Owner ki daily screen"), t("Stock, production, dispatch and money due, on one page you can open from anywhere.", "Stock, production, dispatch aur baaki paisa, ek hi page par, kahin se bhi.")]];
  }
  // Features, questions and add-ons sit side by side, reachable from the first screen too.
  function tabs(n, back) {
    return (back ? '<button class="x" id="back" aria-label="' + t("Back", "Wapas") + '">×</button>' : "") + '<div class="tabs" role="group" aria-label="' + t("More about the tool", "Tool ke baare mein") + '">' + [t("Features", "Features"), t("Questions", "Sawaal"), t("What else", "Aur kya")].map(function (x, i) { return '<button data-tab="' + i + '" aria-pressed="' + (i === n) + '">' + x + "</button>"; }).join("") + "</div>" + bigger();
  }
  function wire(back) {
    $("body").querySelectorAll("[data-tab]").forEach(function (b) { b.onclick = function () { if (!busy) [moreView, askView, addView][b.dataset.tab](back); }; });
    on("back", back);
  }
  function bigger() { return '<div class="ways"><button class="size" id="big" aria-pressed="' + large + '"><b aria-hidden="true">A+</b>' + t("Larger text", "Bade akshar") + '</button><button class="size" id="look2"><i aria-hidden="true"></i>' + t("Change theme", "Theme badlein") + "</button></div>"; }
  function size() { $("panel").classList.toggle("large", large); }
  document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest("#big")) return; large = !large; try { localStorage.setItem("fd_big", large ? "1" : ""); } catch (x) {} size(); $("big").setAttribute("aria-pressed", large); fit(); });
  function addView(back) {
    cur = function () { addView(back); }; view = "more"; away(); say("");
    show(tabs(2, back) + "<h2>" + t("What we can add or make for you", "Aapke liye aur kya bana sakte hain") + '</h2><h3>' + t("Other software for your factory", "Factory ke liye doosre software") + '</h3><p class="lead">' + t("The first one is already used at a parts manufacturer. The others would be made for you, after we see how you work today.", "Pehla ek parts manufacturer mein chal raha hai. Baaki aapke kaam ka tareeka dekh kar aapke liye banenge.") + '</p><div class="feats">' +
      software().map(function (x) { return '<a class="feat ask" target="_blank" rel="noopener" href="' + chat(t("Hello Jusvin, I tried the store room demo. I want to ask about this for my factory: ", "Namaste Jusvin, maine store room ka demo dekha. Apni factory ke liye iske baare mein poochhna hai: ") + x[1]) + '">' + svg(x[0]) + "<span><b>" + x[1] + "</b>" + (x[3] ? '<u>' + t("In use today", "Aaj chal raha hai") + "</u>" : "") + "<small>" + x[2] + "</small></span><em>" + t("Ask", "Poochhein") + "</em></a>"; }).join("") + '</div><h3>' + t("Added to this stock tool", "Isi stock tool mein jud sakta hai") + '</h3><p class="lead">' + t("None of these are in the tool today. Each is built for your factory and agreed separately, once the first store room runs well.", "Yeh abhi tool mein nahi hain. Pehla store room theek chalne ke baad, har cheez aapki factory ke hisaab se alag se banegi.") + "</p><div>" + qa(extras()) + "</div><p class=\"lead\">" + t("Something else slows you down? Tell us.", "Kuch aur kaam atakta hai? Bataiye.") + "</p>" + wa(), true);
    asked(); wire(back); $("body").querySelectorAll(".ask").forEach(function (a) { a.addEventListener("click", function () { reach(7); }); });
  }
  function askView(back) {
    cur = function () { askView(back); }; view = "more"; away(); say("");
    show(tabs(1, back) + '<h2>' + t("Questions owners ask", "Owners ke sawaal") + "</h2>" + questions().map(function (g, i) { return '<h3 id="q' + i + '">' + g[0] + "</h3>" + (g[1] ? '<p class="lead">' + g[1] + "</p>" : "") + "<div>" + qa(g[2]) + "</div>"; }).join("") + '<p class="lead">' + t("Something else you need?", "Kuch aur chahiye?") + "</p>" + wa(), true);
    asked(); wire(back);
  }
  function endView() {
    cur = endView; say("end");
    var how = [t("You give us your item list: every item in one store room, whether that is 300 or 2,000.", "Aap apni item list dete hain: ek store room ke saare items, chahe 300 hon ya 2,000."), t("We load it and prepare a barcode label for each item.", "Hum list daalte hain aur har item ka barcode label taiyaar karte hain."), t("The labels go on your bins and racks.", "Label aapke bin aur rack par lagte hain."), t("We train your store staff until they can do it alone.", "Hum store staff ko sikhate hain, jab tak woh khud na kar lein.")];
    show("<h2>" + t("How it starts in your store room", "Aapke store room mein kaise shuru hoga") + "</h2><ol>" + how.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ol><p class="lead">' + t("One store room, running in 7 working days from your item list. A parts manufacturer already uses this kind of system every day.", "Ek store room, item list milne ke 7 working days mein chalu. Ek parts manufacturer aisa system roz use karta hai.") + "</p>" +
      wa() + "<div>" +
      qa(questions()[0][2].slice(0, 4)) + '</div><button class="alt" id="faq">' + t("More questions, answered", "Aur sawaal-jawab") + '</button><button class="alt" id="add">' + t("What else we can make", "Aur kya bana sakte hain") + '</button><button class="alt" id="all">' + t("See everything it does", "Aur kya karta hai, dekhiye") + '</button><button class="link" id="free">' + t("Keep trying the demo", "Demo aur chalayein") + "</button>", true);
    asked(); on("free", freeView); on("faq", function () { askView(endView); }); on("add", function () { addView(endView); }); on("all", function () { open("more"); });
  }
  function freeView() {
    cur = freeView; say(""); asking = false; view = "free"; left = 14; away();
    show("<h2>" + t("Tap any bin to scan it.", "Kisi bhi bin par tap karke scan karein.") + '</h2><p class="lead">' + t("The store keeps working around you. Issue, receive or count anything.", "Store ka kaam chalta rahega. Kuch bhi nikaaliye, jodiye ya giniye.") + '</p><button class="alt push" id="fin">' + t("How it starts in your store room", "Aapke yahan kaise shuru hoga") + '</button><button class="link" id="all">' + t("See everything it does", "Aur kya karta hai, dekhiye") + "</button>"); on("fin", endView); on("all", function () { open("more"); });
  }

  /* ---- start ---- */
  function reset() {
    items = stock(); step = 0; view = "rack"; busy = false; off = false; keys = null; mins = 16 * 60 + 5; scans = 14; left = 0; turn = 0;
    log = [{ t: "8:45 am", code: "BSH-0001", name: "Brass bush 20 mm", d: -40 }, { t: "8:30 am", code: "NUT-0001", name: "Hex nut M8", d: 600 }];
    told = 0; heard = {}; say(""); onMove = null; flatRack = "A"; $("chips").textContent = ""; chips = {};
  }
  function intro() {
    cur = intro; paintState(); $("nav").hidden = true; board(); labels(true);
    show("<h1>" + t("Your register says 500. The rack has 410.", "Register mein 500. Rack par 410.") + '</h1><p class="lead">' + t("Which number do you believe when a customer is waiting? See how one store room keeps a single, correct count. It takes two minutes. The stock here is made up.", "Customer intezaar kar raha ho, to kaunsa number sahi maanein? Dekhiye ek store room apni ginti sahi kaise rakhta hai. Do minute lagenge. Yahan ka stock sirf sample hai.") + '</p><button class="go push" id="start">' + t("Show me", "Dikhaiye") + '</button><div class="pair"><button class="alt" id="faq">' + t("Questions", "Sawaal") + '</button><button class="alt" id="add">' + t("More software", "Aur software") + "</button></div>" + bigger() +
      (key ? '<p class="fine">' + t("This link was made for your factory. We can see that it was opened, how long it was used and which steps were tried. ", "Yeh link aapki factory ke liye bana hai. Hum dekh sakte hain ki link khula, kitni der chala aur kaunse step dekhe gaye. ") + '<a href="../privacy/">Privacy</a></p>' : ""));
    on("faq", function () { askView(first); }); on("add", function () { addView(first); });
    on("start", function () { reach(1); tale = 1; story(); });
  }
  function first() { view = "rack"; intro(); }
  function begin() {
    reach(1); step = 1; tale = 0; get("BRG-0001").qty = 500; board(); labels(false); sync(); if (room) { room.truck(false); room.running(true); if (room.where().lvl !== "floor") room.go({ lvl: "floor" }, 1500); } $("finder").className = "finder"; $("stage").classList.remove("intro"); $("hint").textContent = t("Drag to turn the factory", "Factory ghumaane ke liye drag karein"); $("hint").hidden = !room; setTimeout(function () { $("hint").hidden = true; }, 5000); rackView();
  }
  function lang() { $("lang").textContent = hi ? "English" : "Hinglish"; document.documentElement.lang = hi ? "hi-Latn" : "en"; dress(); paintSound(); if (items) paintState(); }
  $("lang").onclick = function () { if (busy) return; hi = !hi; try { localStorage.setItem("fd_lang", hi ? "hi" : "en"); } catch (e) {} heard = {}; lang(); cur(); };
  addEventListener("keydown", function (e) { if (keys && !busy && !e.ctrlKey && !e.metaKey && !e.altKey) keys(e); });
  // Buttons ripple from the finger, as they do in the tool.
  document.addEventListener("pointerdown", function (e) { var b = e.target.closest && e.target.closest(".go,.alt,.confirm,.pad button,.modes button,nav button,.feat,.stat"); if (!b || calm) return; var q = b.getBoundingClientRect(), d = Math.max(q.width, q.height) * 2, i = document.createElement("i"); i.className = "rip"; i.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - q.left - d / 2) + "px;top:" + (e.clientY - q.top - d / 2) + "px"; b.appendChild(i); setTimeout(function () { i.remove(); }, 520); });
  $("again").onclick = function () {
    if (busy) return; reset(); if (room) { room.dusk(false); room.truck(false); room.running(true); }
    $("stage").classList.add("intro"); $("hint").hidden = true; away(); sync(true); intro();
  };
  $("up").onclick = function () { if (busy) return; view = "rack"; asking = true; rackView(); };
  function paintSound() { $("snd").setAttribute("aria-pressed", sound); $("snd").setAttribute("aria-label", t("Voice and sounds", "Awaaz")); $("snd").lastChild.textContent = sound ? t("Voice on", "Awaaz chalu") : t("Voice off", "Awaaz band"); $("wave").setAttribute("d", sound ? "M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12" : "M17 9l5 6M22 9l-5 6"); }
  $("snd").onclick = function () { sound = !sound; try { localStorage.setItem("fd_sound", sound ? "1" : "0"); } catch (e) {} paintSound(); if (!sound) return hush(); var l = line; line = ""; heard[l] = 0; say(l); }; // switched back on, it says the current step again

  /* ---- time spent, only for a personal link ---- */
  var key = (/[?&]k=([a-z0-9]{8})(?:&|$)/.exec(location.search) || [])[1], T = window.TARANMOS || {}, secs = 0, taps = 0, far = 0, last = 0, sent = "", sid;
  if (navigator.globalPrivacyControl || !T.supabaseUrl || !window.crypto || !crypto.randomUUID) key = null;
  function reach(n) { if (n > far) { far = n; ping(); } }
  function ping() {
    if (!key) return; var b = JSON.stringify({ p_code: key, p_session: sid, p_seconds: secs, p_taps: taps, p_step: far, p_device: innerWidth < 700 ? "mobile" : innerWidth < 1100 ? "tablet" : "desktop" });
    if (b === sent) return; sent = b; save();
    fetch(T.supabaseUrl + "/rest/v1/rpc/demo_ping", { method: "POST", keepalive: true, headers: { apikey: T.supabaseKey, "Content-Type": "application/json" }, body: b }).catch(function () {});
  }
  function save() { try { sessionStorage.setItem("fd_" + key, JSON.stringify([sid, secs, taps, far])); } catch (e) {} }
  if (key) {
    try { var o = JSON.parse(sessionStorage.getItem("fd_" + key)); if (o) { sid = o[0]; secs = o[1]; taps = o[2]; far = o[3]; } } catch (e) {}
    sid = sid || crypto.randomUUID();
    ["pointerdown", "keydown"].forEach(function (n) { addEventListener(n, function (e) { if (e.isTrusted) { last = Date.now(); taps++; } }, true); });
    // A second counts only while the page is in front and was touched in the last 30 seconds.
    setInterval(function () { if (!document.hidden && Date.now() - last < 30000) { secs++; if (secs % 15 === 0) ping(); } }, 1000);
    document.addEventListener("visibilitychange", function () { if (document.hidden) ping(); });
    ping();
  }

  reset(); size();
  try {
    room = Room.make($("room"), items, { pick: function (i) { if (i.id != null) pick(items[i.id]); }, moved: place, level: function () { paintChips(); }, lost: flat, lite: function () { document.body.classList.add("lite"); } }, look);
    new ResizeObserver(function () { if (room) { room.resize(); fit(); } }).observe($("stage"));
    if (document.fonts) document.fonts.ready.then(function () { return Promise.all([document.fonts.load("700 40px Roboto"), document.fonts.load("700 40px 'Roboto Mono'"), document.fonts.load("600 40px Caveat")]); }).then(function () { labels(step < 1 && tale < 4); if (room) room.register("500"); }).catch(function () {});
  } catch (e) { flat(); }
  function flat() { room = null; busy = false; $("stage").classList.add("flat"); $("hint").hidden = true; paintChips(); }
  lang(); sync(true); intro();
})();
