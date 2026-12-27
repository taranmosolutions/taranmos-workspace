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
    a.push({ kind: "box", code: "", name: "Empty bin", s: "Empty", qty: 0, min: 0, rate: 0, full: 100, empty: true });
    a.forEach(function (i, n) { i.id = n; i.r = "ABC"[Math.floor(n / 9)]; i.n = n % 9 + 1; i.rack = i.r + "-" + i.n; });
    return a;
  }
  var OWN = LIST.length;
  var ONE = { bearing: "bearings", nut: "nuts", gasket: "gaskets", bolt: "bolts", seal: "oil seals", spring: "springs", bush: "bushes", washer: "washers", pin: "pins", box: "pieces" };
  function task(n) {
    return [null,
      { code: "BRG-0001", dir: "out", qty: 80, clock: "9:10 am", h: t("Production needs 80 bearings.", "Production ko 80 bearing chahiye."), p: t("This time you are the storekeeper. Scan the bin before the bearings go out.", "Is baar storekeeper aap hain. Bearing dene se pehle bin scan kijiye."), b: t("Scan the bearing bin", "Bearing ka bin scan karein"),
        you: t("The customer asks for 450. You see 420 and say so before a truck is sent.", "Customer 450 maangta hai. Aapko 420 dikhta hai, to truck aane se pehle hi bata dete hain."), nx: t("Next: a delivery arrives", "Aage: naya maal aaya") },
      { code: "BLT-0001", dir: "in", qty: 400, clock: "11:40 am", h: t("400 bolts have just arrived.", "400 bolt abhi aaye hain."), p: t("The bolt bin is red because it is running low. Scan it to add the delivery.", "Bolt ka bin laal hai kyunki maal kam hai. Scan karke naya maal jodiye."), b: t("Scan the bolt bin", "Bolt ka bin scan karein"),
        you: t("You know what came in today without asking anyone.", "Aaj kya maal aaya, yeh bina kisi se pooche pata chalta hai."), nx: t("Next: a part runs low", "Aage: ek part kam padta hai") },
      { code: "SEL-0001", dir: "out", qty: 60, clock: "4:05 pm", h: t("The line asks for 60 oil seals.", "Line ko 60 oil seal chahiye."), p: t("Scan the bin and see what happens when a part runs low.", "Bin scan kijiye aur dekhiye ki part kam hone par kya hota hai."), b: t("Scan the oil seal bin", "Oil seal ka bin scan karein"),
        you: t("You order before the line stops, not after.", "Line rukne se pehle order hota hai, baad mein nahi."), nx: t("Next: what you see at home", "Aage: shaam ko, ghar par") }][n];
  }
  var items, log, step, view, busy, asking, onMove = null, tale = 0, told = 0, cur = null, room = null, sound = true, chips = {};
  var get = function (c) { return items.filter(function (i) { return i.code === c; })[0]; };
  var low = function (i) { return !i.empty && i.qty < i.min; };
  var lows = function () { return items.filter(low); };

  /* ---- barcode: Code 128 B, so the labels here scan with a real scanner ---- */
  var C128 = "11011001100 11001101100 11001100110 10010011000 10010001100 10001001100 10011001000 10011000100 10001100100 11001001000 11001000100 11000100100 10110011100 10011011100 10011001110 10111001100 10011101100 10011100110 11001110010 11001011100 11001001110 11011100100 11001110100 11101101110 11101001100 11100101100 11100100110 11101100100 11100110100 11100110010 11011011000 11011000110 11000110110 10100011000 10001011000 10001000110 10110001000 10001101000 10001100010 11010001000 11000101000 11000100010 10110111000 10110001110 10001101110 10111011000 10111000110 10001110110 11101110110 11010001110 11000101110 11011101000 11011100010 11011101110 11101011000 11101000110 11100010110 11101101000 11101100010 11100011010 11101111010 11001000010 11110001010 10100110000 10100001100 10010110000 10010000110 10000101100 10000100110 10110010000 10110000100 10011010000 10011000010 10000110100 10000110010 11000010010 11001010000 11110111010 11000010100 10001111010 10100111100 10010111100 10010011110 10111100100 10011110100 10011110010 11110100100 11110010100 11110010010 11011011110 11011110110 11110110110 10101111000 10100011110 10001011110 10111101000 10111100010 11110101000 11110100010 10111011110 10111101110 11101011110 11110101110 11010000100 11010010000 11010011100".split(" ");
  function bits(t) { var b = C128[104], s = 104; for (var i = 0; i < t.length; i++) { var v = t.charCodeAt(i) - 32; b += C128[v]; s += v * (i + 1); } return b + C128[s % 103] + "1100011101011"; }
  function label(it, plain) {
    var c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 792; c.height = 282;
    g.fillStyle = "#fff"; g.fillRect(0, 0, 792, 282); g.fillStyle = "#111";
    if (it.empty) { g.font = "600 44px Inter,Arial,sans-serif"; g.textAlign = "center"; g.fillStyle = "#777"; g.fillText("Empty bin", 396, 156); return c; }
    // Before the system: only a name written by hand.
    if (plain) { g.fillStyle = "#23306b"; g.textAlign = "center"; g.font = "600 74px Caveat,cursive"; g.fillText(it.s, 396, 165); return c; }
    var size = 46; do { g.font = "700 " + size + "px Inter,Arial,sans-serif"; size -= 2; } while (g.measureText(it.name).width > 590 && size > 20);
    g.fillText(it.name, 30, 60); g.textAlign = "right"; g.font = "700 38px JetBrains Mono,monospace"; g.fillText(it.rack, 762, 60);
    var b = bits(it.code), w = 5, x = Math.round((792 - b.length * w) / 2); for (var i = 0; i < b.length; i++) if (b[i] === "1") g.fillRect(x + i * w, 84, w, 128);
    g.textAlign = "center"; g.font = "700 36px JetBrains Mono,monospace"; g.fillText(it.code, 396, 256); return c;
  }

  var audio;
  function beep(ok) {
    if (navigator.vibrate) try { navigator.vibrate(ok ? 40 : [60, 50, 60]); } catch (e) {}
    if (!sound) return;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.type = "square"; o.frequency.value = ok ? 2300 : 300; g.gain.setValueAtTime(.05, t); g.gain.setValueAtTime(.05, t + .09); g.gain.linearRampToValueAtTime(0, t + .12); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .13); } catch (e) {}
  }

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
    $("body").innerHTML = html; $("body").scrollTop = 0; $("panel").classList.toggle("tall", tall === true); $("panel").classList.toggle("mid", tall === "mid");
    var h = $("body").querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    paintNav(); paintChips(); fit();
  }
  function fit() {
    var h = $("stage").clientHeight, px = innerWidth < 900 && innerHeight > 520 ? $("panel").offsetHeight : 0; if (room) room.inset(px);
    $("stage").style.setProperty("--mid", (h - px) / 2 + "px");
  }
  function on(id, fn) { var e = $(id); if (e) e.onclick = fn; }
  function dots() { var s = ""; for (var i = 1; i <= 5; i++) s += "<i" + (i <= step ? ' class="on"' : "") + "></i>"; return '<div class="steps" role="img" aria-label="Step ' + Math.min(step, 5) + ' of 5">' + s + "</div>"; }
  function paintNav() {
    $("nav").hidden = step < 1; var n = lows().length;
    $("nav").innerHTML = [["rack", t("Factory", "Factory")], ["stock", "Stock"], ["order", t("To order", "Order") + (n ? "<em>" + n + "</em>" : "")], ["log", t("Log", "Record")]].map(function (v) { return '<button data-v="' + v[0] + '" aria-current="' + (view === v[0]) + '">' + v[1] + "</button>"; }).join("");
  }
  $("nav").onclick = function (e) { var b = e.target.closest("button"); if (b && !busy) open(b.dataset.v); };
  function open(v) { view = v; if (v !== "rack") away(); ({ rack: rackView, stock: stockView, order: orderView, log: logView })[v](); }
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
      [t("80 go to production. Nobody writes it down.", "80 production mein gaye. Kisi ne likha nahi."), t("The storekeeper is busy and will write it in the evening. The register still says 500.", "Storekeeper busy hai, shaam ko likhega. Register mein abhi bhi 500 hai."), t("Next", "Aage")],
      [t("A truck comes for 450. You have 420.", "Truck 450 lene aaya. Aapke paas 420 hain."), t("You said yes because the register said 500. Now the truck waits and the customer is angry.", "Register mein 500 tha, isliye aapne haan bola. Ab truck khada hai aur customer naraaz hai."), t("How do I stop this?", "Yeh kaise rukega?")],
      [t("Put a barcode label on every bin.", "Har bin par barcode label lagaiye."), t("Whenever something goes out or comes in, your staff scan the label with a phone. The count changes then, not in the evening.", "Maal jaaye ya aaye, staff phone se label scan karta hai. Ginti usi waqt badalti hai, shaam ko nahi."), t("Try the same morning again", "Wahi subah dobara dekhiye")]][n];
    show(beads(n) + "<h2>" + S[0] + '</h2><p class="lead">' + S[1] + '</p><button class="go push" id="nx">' + S[2] + "</button>" + (n < 4 ? '<button class="link" id="skip">' + t("Skip the story", "Kahani chhodein") + "</button>" : ""));
    var bad = t("Customer: “You promised 450!”", "Customer: “Aapne 450 bola tha!”");
    if (n > 1) b.qty = 420; board.apply(null, [null, [500, 500], [500, 420], [500, 420, bad], []][n]);
    $("finder").className = n === 4 ? "finder on" : "finder";
    if (R && told !== n) { told = n;
      R.setQty(b, false);
      if (n === 1) R.go({ lvl: "desk" }, 1500);
      if (n === 2) { R.go({ lvl: "work" }, 1100); R.toLine(b); }
      if (n === 3) { R.go({ lvl: "gate" }, 1300); R.truck(true); R.running(false); }
      if (n === 4) { labels(false); R.go({ lvl: "bin", id: b.id }, 1700); R.truck(false); R.running(true); }
    }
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
      if (room && step === 2) { room.truck(true); }
    }
    else if (step === 4) { if (room) room.dusk(true); stockView(); }
    else if (step === 5) { flatRack = "C"; ownForm(); }
    else endView();
  }
  function next() { step++; reach(step); if (step === 4) view = "stock"; rackView(); }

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

  function unit(it) { return hi ? "piece" : ONE[it.kind]; }
  function form(it) {
    asking = false; cur = function () { form(it); };
    var k = task(step), mine = k && k.code === it.code, dir = mine ? k.dir : "out", q = mine ? k.qty : 10;
    show('<div class="item"><div><h2>' + esc(it.name) + "</h2><small>" + it.code + ", rack " + it.rack + '</small></div><div class="n">' + fmt(it.qty) + "<small>" + t("in stock", "stock mein") + "</small></div></div>" +
      '<div class="dir"><button data-d="out">' + t("Going out", "Maal gaya") + '</button><button data-d="in">' + t("Coming in", "Maal aaya") + "</button></div>" +
      '<div class="qty"><button id="less" aria-label="10 less">−</button><input id="q" type="number" inputmode="numeric" min="1" step="1" value="' + q + '" aria-label="Quantity"><button id="more" aria-label="10 more">+</button></div>' +
      '<p class="err" id="err" role="alert"></p><button class="go push" id="save"></button><button class="link" id="back">' + t("Back to the rack", "Rack par wapas") + "</button>");
    var say = function () { var n = +$("q").value > 0 ? fmt($("q").value) + " " : ""; $("body").querySelectorAll(".dir button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.d === dir); }); $("save").textContent = dir === "out" ? t("Issue " + n + unit(it), n + "piece issue karein") : t("Receive " + n + unit(it), n + "piece jodein"); $("err").textContent = ""; };
    $("body").querySelector(".dir").onclick = function (e) { var b = e.target.closest("button"); if (b) { dir = b.dataset.d; say(); } };
    $("q").oninput = say; $("q").onkeydown = function (e) { if (e.key === "Enter") $("save").click(); };
    on("less", function () { $("q").value = Math.max(1, (+$("q").value || 0) - 10); say(); }); on("more", function () { $("q").value = (+$("q").value || 0) + 10; say(); });
    on("back", rackView);
    on("save", function () {
      var n = +$("q").value, bad = !(n > 0) || n % 1 ? t("Enter a whole number of pieces.", "Poora number daaliye.") : dir === "out" && n > it.qty ? t("Only " + fmt(it.qty) + " in stock, so it won't let you issue " + fmt(n) + ".", "Stock mein sirf " + fmt(it.qty) + " hain, isliye " + fmt(n) + " issue nahi honge.") : n > 99999 ? t("That is more than this bin can hold.", "Itna maal is bin mein nahi aayega.") : "";
      if (bad) { beep(false); $("err").textContent = bad; return; }
      commit(it, dir, n, mine && dir === k.dir);
    });
    say();
  }

  function commit(it, dir, n, done) {
    var was = it.qty, wasLow = low(it), k = task(step); it.qty += dir === "out" ? -n : n;
    var e = { t: k ? k.clock : step >= 4 ? "7:15 pm" : "", code: it.code, name: it.name, d: it.qty - was }; log.unshift(e);
    sync(); $("stage").classList.remove("zoom");
    if (room) { room.go({ lvl: dir === "out" ? "work" : "floor" }, 1300); if (dir === "out") room.toLine(it); else { room.toRack(it, function () { room.truck(false); }); } }
    var isLow = low(it), first = step === 1 && done;
    (cur = function () {
      var pair = function (a, x, a2, b, y, b2) { return '<div class="pair"><div><span>' + a + "</span><b>" + fmt(x) + "</b><span>" + a2 + "</span></div><div><span>" + b + "</span><b>" + fmt(y) + "</b><span>" + b2 + "</span></div></div>"; };
      var body = first ? "<h2>" + t("The count changed as they left.", "Maal gaya, ginti usi waqt badli.") + "</h2>" + pair(t("Old register", "Purana register"), was, t("until evening", "shaam tak"), t("Now", "Ab"), it.qty, t("same as the rack", "rack ke barabar"))
        : "<h2>" + (dir === "out" ? t("Issued ", "Gaye: ") : t("Received ", "Aaye: ")) + fmt(n) + " " + unit(it) + ".</h2>" + pair(t("Before", "Pehle"), was, "", t("Now", "Ab"), it.qty, "");
      if (isLow && !wasLow) body += '<p class="flag">' + t("It fell below " + fmt(it.min) + ", so it went on the <b>To order</b> list by itself.", fmt(it.min) + " se kam hua, to apne aap <b>Order</b> list mein aa gaya.") + "</p>";
      if (!isLow && wasLow) body += '<p class="flag ok">' + t("It is above " + fmt(it.min) + " again, so it came off the <b>To order</b> list by itself.", fmt(it.min) + " se upar aa gaya, to <b>Order</b> list se apne aap hat gaya.") + "</p>";
      if (done) body += '<p class="you"><b>' + t("For you:", "Aapke liye:") + "</b> " + task(step).you + "</p>";
      show((done ? dots() : "") + body + '<button class="go push" id="nx">' + (done ? task(step).nx : t("Back to the rack", "Rack par wapas")) + '</button><button class="link" id="undo">' + t("Undo this", "Yeh entry hatayein") + "</button>", "mid");
      on("nx", done ? next : rackView);
      on("undo", function () { it.qty = was; log.splice(log.indexOf(e), 1); sync(); if (room) room.go({ lvl: "floor" }); rackView(); });
    })();
  }

  /* ---- owner's views ---- */
  function stockView() {
    cur = stockView; view = "stock"; var real = items.filter(function (i) { return !i.empty; }), eve = step === 4;
    show((eve ? dots() + "<h2>" + t("7 pm. Now you are the owner, at home.", "Shaam 7 baje. Ab aap malik hain, ghar par.") + '</h2><p class="lead">' + t("What is left? What must be ordered? You see it on your phone, without calling the store. Tap a part to see where it is.", "Kya bacha? Kya order karna hai? Store mein phone kiye bina, sab aapke phone par. Part par tap karke dekhiye kahan rakha hai.") + '</p><button class="go" id="nx">' + t("Next: try one of your own parts", "Aage: apna ek part daaliye") + "</button>" : "<h2>" + t("Stock right now", "Abhi ka stock") + "</h2>") +
      '<div class="tot"><div><b>₹' + fmt(Math.round(real.reduce(function (s, i) { return s + i.qty * i.rate; }, 0))) + "</b>" + t("stock value", "stock ki keemat") + "</div><div><b>" + real.length + "</b>items</div><div" + (lows().length ? ' class="r"' : "") + "><b>" + lows().length + "</b>" + t("to order", "order karna hai") + "</div></div>" +
      '<label for="find">' + t("Find an item", "Item dhoondhein") + '<input id="find" type="search" placeholder="' + t("Try: seal, M8 or A-1", "Jaise: seal, M8 ya A-1") + '" autocomplete="off"></label><div class="list" id="rows"></div>', true);
    var draw = function () {
      var q = $("find").value.trim().toLowerCase(), r = real.filter(function (i) { return (i.name + " " + i.code + " " + i.rack).toLowerCase().indexOf(q) > -1; });
      $("rows").innerHTML = r.map(function (i) { return '<button class="row" data-c="' + i.code + '"><span><b>' + esc(i.name) + "</b><small>Rack " + i.rack + ", " + t("reorder below ", "order level ") + fmt(i.min) + '</small></span><span class="n' + (low(i) ? " r" : "") + '">' + fmt(i.qty) + (low(i) ? "<small>" + t("Low", "Kam") + "</small>" : "") + "</span></button>"; }).join("") || '<p class="lead">' + t("No item matches. Try a part name or a rack number.", "Koi item nahi mila. Part ka naam ya rack number likhiye.") + "</p>";
    };
    $("find").oninput = draw; $("rows").onclick = function (e) { var b = e.target.closest(".row"); if (b) find(get(b.dataset.c), stockView); }; on("nx", next); draw();
  }
  // The owner asks "where is it?" and is flown to the bin.
  function find(it, back) {
    cur = function () { find(it, back); }; flatRack = it.r; $("panel").classList.remove("tall");
    var last = log.filter(function (e) { return e.name === it.name; })[0];
    show('<div class="item"><div><h2>' + esc(it.name) + "</h2><small>Rack " + it.r + ", bin " + it.n + '</small></div><div class="n">' + fmt(it.qty) + "<small>" + t("in stock", "stock mein") + "</small></div></div>" +
      (low(it) ? '<p class="flag">' + t("Low. Your reorder level is " + fmt(it.min) + ".", "Kam hai. Aapka order level " + fmt(it.min) + " hai.") + "</p>" : "") +
      '<p class="lead">' + (last ? t("Last movement: ", "Aakhri entry: ") + fmt(Math.abs(last.d)) + (last.d < 0 ? t(" went out", " gaye") : t(" came in", " aaye")) + (last.t ? ", " + last.t : "") + "." : t("Nothing moved today.", "Aaj koi entry nahi hui.")) + '</p><button class="go push" id="bk">' + t("Back to the list", "List par wapas") + "</button>");
    if (room) room.go({ lvl: "bin", id: it.id }, 1700); on("bk", function () { away(); back(); });
  }
  function orderView() {
    cur = orderView;
    var l = lows(), text = t("To order:", "Order karna hai:") + "\n" + l.map(function (i) { return "- " + i.name + ": " + fmt(i.min - i.qty) + " pcs (" + t("have ", "stock ") + fmt(i.qty) + ")"; }).join("\n");
    show("<h2>" + (l.length ? t("To order", "Order karna hai") : t("Nothing to order", "Abhi kuch order nahi karna")) + '</h2><p class="lead">' + (l.length ? t("Items land here when they fall below the level you set.", "Aapke tay kiye level se kam hote hi item yahan aa jaata hai.") : t("Every item is above its reorder level. Issue some oil seals to see one land here.", "Har item level se upar hai. Kuch oil seal issue karke dekhiye.")) + '</p><div class="list">' +
      l.map(function (i) { return '<button class="row" data-c="' + i.code + '"><span><b>' + esc(i.name) + "</b><small>" + t("Have ", "Stock ") + fmt(i.qty) + ", " + t("reorder below ", "order level ") + fmt(i.min) + '</small></span><span class="n r">' + fmt(i.min - i.qty) + "<small>" + t("at least", "kam se kam") + "</small></span></button>"; }).join("") + "</div>" +
      (l.length ? '<button class="alt" id="copy">' + t("Copy the list", "List copy karein") + "</button>" : ""), true);
    $("body").querySelectorAll(".row").forEach(function (b) { b.onclick = function () { find(get(b.dataset.c), orderView); }; });
    on("copy", function () { var b = $("copy"), ok = function () { b.textContent = t("Copied. Paste it to your supplier", "Copy ho gayi. Supplier ko bhej dijiye"); }, no = function () { b.textContent = t("Copying is blocked in this browser", "Is browser mein copy band hai"); }; try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); } });
  }
  function logView() {
    cur = logView;
    show("<h2>" + t("Every movement", "Har entry ka record") + '</h2><p class="lead">' + t("Each scan leaves a line here, so you can trace where a wrong count began.", "Har scan yahan likha rehta hai, to galti kahan hui yeh dhoondh sakte hain.") + '</p><div class="list">' + log.map(function (e) { return '<div class="row"><span><b>' + esc(e.name) + "</b><small>" + (e.t ? e.t + ", " : "") + (e.d < 0 ? t("issued", "gaya") : t("received", "aaya")) + '</small></span><span class="n ' + (e.d < 0 ? "" : "g") + '">' + (e.d < 0 ? "−" : "+") + fmt(Math.abs(e.d)) + "</span></div>"; }).join("") + "</div>", true);
  }

  /* ---- the visitor's own part ---- */
  function ownForm() {
    cur = ownForm; if (room) room.dusk(false); var had = items[OWN].empty ? null : items[OWN];
    show(dots() + "<h2>" + t("Now put your own part on the rack.", "Ab apna ek part rack par rakhiye.") + '</h2><label for="nm">' + t("A part you make or buy", "Jo part aap banate ya khareedte hain") + '<input id="nm" maxlength="34" autocomplete="off" placeholder="Engine mount" value="' + (had ? esc(had.name) : "") + '"></label>' +
      '<div class="two"><label for="nq">' + t("How many now", "Abhi kitne hain") + '<input id="nq" type="number" inputmode="numeric" min="1" value="' + (had ? had.qty : 240) + '"></label><label for="nl">' + t("Reorder below", "Order level") + '<input id="nl" type="number" inputmode="numeric" min="0" value="' + (had ? had.min : 100) + '"></label></div>' +
      '<p class="err" id="err" role="alert"></p><button class="go push" id="mk">' + t("Make its label", "Label banaiye") + '</button><p class="fine">' + t("What you type stays on this phone or computer.", "Jo aap likhte hain, isi phone ya computer mein rehta hai.") + '</p><button class="link" id="skip">' + t("Skip this", "Rehne dein") + "</button>", "mid");
    on("skip", function () { step = 6; reach(6); rackView(); });
    on("mk", function () {
      var name = $("nm").value.trim(), q = +$("nq").value, m = +$("nl").value;
      var bad = !name ? t("Type the name of one part.", "Ek part ka naam likhiye.") : !(q > 0) || q % 1 || q > 99999 ? t("Enter how many you have, as a whole number up to 99,999.", "Kitne hain, poora number daaliye, 99,999 tak.") : !(m >= 0) || m % 1 || m > 99999 ? t("Enter a whole number for the reorder level.", "Order level ke liye poora number daaliye.") : "";
      if (bad) { $("err").textContent = bad; return; }
      var it = items[OWN], code = ((name.toUpperCase().replace(/[^A-Z]/g, "") + "PRT").slice(0, 3)) + "-0001";
      if (items.some(function (i) { return i !== it && i.code === code; })) code = code.slice(0, 3) + "-0002";
      Object.assign(it, { name: name, s: name.length > 11 ? name.slice(0, 10) + "…" : name, qty: q, min: m, code: code, empty: false, full: Math.max(q * 1.3, 10)});
      if (room) room.setLabel(it, label(it));
      sync(); busy = true; $("stage").classList.add("zoom");
      var done = function () { busy = false; beep(true); madeView(it); }; flatRack = it.r; if (room) room.go({ lvl: "bin", id: it.id }, 1700, done); else done();
    });
  }
  function madeView(it) {
    cur = function () { madeView(it); };
    show(dots() + "<h2>" + esc(it.name) + t(" now has its own label.", " ka apna label ban gaya.") + '</h2><div id="lab"></div><p class="lead">' + t("This barcode is real. Any barcode scanner app can read it off this screen. Every bin in your store room would get one.", "Yeh asli barcode hai. Koi bhi barcode scanner app ise screen se padh sakta hai. Aapke har bin par aisa label lagega.") + '</p><button class="go push" id="nx">' + t("How would this start in my factory?", "Meri factory mein kaise hoga?") + '</button><button class="link" id="try">' + t("Scan it and issue some", "Ise scan karke dekhein") + "</button>", "mid");
    var c = label(it); c.className = "label"; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Barcode label for " + it.name); $("lab").appendChild(c);
    on("nx", function () { step = 6; reach(6); rackView(); }); on("try", function () { step = 6; reach(6); form(it); });
  }
  function endView() {
    cur = endView;
    var how = [t("You give us your item list, up to 300 items.", "Aap apni item list dete hain, 300 items tak."), t("We load it and prepare a barcode label for each item.", "Hum list daalte hain aur har item ka barcode label taiyaar karte hain."), t("The labels go on your bins and racks.", "Label aapke bin aur rack par lagte hain."), t("We train your store staff until they can do it alone.", "Hum store staff ko sikhate hain, jab tak woh khud na kar lein.")];
    var ask = [
      [t("Do I have to leave Tally?", "Kya Tally chhodna padega?"), t("No. This works beside Tally. Your billing and accounts stay as they are.", "Nahi. Yeh Tally ke saath chalta hai. Billing aur accounts waise hi rehte hain.")],
      [t("What do I need to buy?", "Mujhe kya khareedna padega?"), t("Staff can scan with a phone. You need a printer for the labels, and a USB scanner if you prefer one. We don't supply printers or scanners.", "Staff phone se scan kar sakta hai. Label ke liye printer chahiye, aur chahein to USB scanner. Printer aur scanner hum nahi dete.")],
      [t("My staff don't use computers.", "Mera staff computer nahi chalata."), t("They scan, enter a number and press one button. You just did the same thing.", "Scan karna, number daalna, ek button dabana. Aapne abhi yahi kiya.")],
      [t("What if someone forgets to scan?", "Koi scan karna bhool jaaye to?"), t("That item will be wrong until the bin is counted again. The log helps you find where it went wrong.", "Us item ki ginti galat rahegi, jab tak bin dobara na gina jaaye. Record se pata chalta hai galti kahan hui.")]];
    show("<h2>" + t("How it starts in your store room", "Aapke store room mein kaise shuru hoga") + "</h2><ol>" + how.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ol><p class="lead">' + t("One store room, running in 7 working days from your item list. A parts manufacturer already uses this kind of system every day.", "Ek store room, item list milne ke 7 working days mein chalu. Ek parts manufacturer aisa system roz use karta hai.") + "</p>" +
      '<a class="go wa" id="wa" target="_blank" rel="noopener" href="https://wa.me/' + ((window.TARANMOS || {}).whatsapp || "919582730900") + "?text=" + encodeURIComponent(t("Hello Jusvin, I tried the store room demo. I want to ask about my factory.", "Namaste Jusvin, maine store room ka demo dekha. Apni factory ke baare mein baat karni hai.")) + '">' + t("Ask Jusvin on WhatsApp", "Jusvin se WhatsApp par poochhein") + "</a><div>" +
      ask.map(function (x) { return "<details><summary>" + x[0] + "</summary><p>" + x[1] + "</p></details>"; }).join("") + '</div><button class="link" id="free">' + t("Keep trying the demo", "Demo aur chalayein") + "</button>", true);
    $("wa").addEventListener("click", function () { reach(7); });
    on("free", freeView);
  }
  function freeView() {
    cur = freeView; asking = false;
    show("<h2>" + t("Tap any bin to scan it.", "Kisi bhi bin par tap karke scan karein.") + '</h2><p class="lead">' + t("Send parts out, take them in, or open Stock, To order and Log below.", "Maal nikaaliye, jodiye, ya neeche Stock, Order aur Record dekhiye.") + '</p><button class="alt push" id="fin">' + t("How it starts in your store room", "Aapke yahan kaise shuru hoga") + "</button>"); on("fin", endView);
  }

  /* ---- start ---- */
  function reset() {
    items = stock(); step = 0; view = "rack"; busy = false;
    log = [{ t: "8:45 am", name: "Brass bush 20 mm", d: -40 }, { t: "8:30 am", name: "Hex nut M8", d: 600 }];
    told = 0; onMove = null; flatRack = "A"; $("chips").textContent = ""; chips = {};
  }
  function intro() {
    cur = intro; $("nav").hidden = true; board(); labels(true);
    show("<h1>" + t("Your register says 500. The rack has 420.", "Register mein 500. Rack par 420.") + '</h1><p class="lead">' + t("Which number do you believe when a customer is waiting? See how one store room keeps a single, correct count. It takes two minutes. The stock here is made up.", "Customer intezaar kar raha ho, to kaunsa number sahi maanein? Dekhiye ek store room apni ginti sahi kaise rakhta hai. Do minute lagenge. Yahan ka stock sirf sample hai.") + '</p><button class="go push" id="start">' + t("Show me", "Dikhaiye") + "</button>" +
      (key ? '<p class="fine">' + t("This link was made for your factory. We can see that it was opened, how long it was used and which steps were tried. ", "Yeh link aapki factory ke liye bana hai. Hum dekh sakte hain ki link khula, kitni der chala aur kaunse step dekhe gaye. ") + '<a href="../privacy/">Privacy</a></p>' : ""));
    on("start", function () { reach(1); tale = 1; story(); });
  }
  function begin() {
    reach(1); step = 1; tale = 0; get("BRG-0001").qty = 500; board(); labels(false); sync(); if (room) { room.truck(false); room.running(true); if (room.where().lvl !== "floor") room.go({ lvl: "floor" }, 1500); } $("finder").className = "finder"; $("stage").classList.remove("intro"); $("hint").textContent = t("Drag to turn the factory", "Factory ghumaane ke liye drag karein"); $("hint").hidden = !room; setTimeout(function () { $("hint").hidden = true; }, 5000); rackView();
  }
  function lang() { $("lang").textContent = hi ? "English" : "Hinglish"; document.documentElement.lang = hi ? "hi-Latn" : "en"; $("made").textContent = t("Sample stock", "Sample stock"); }
  $("lang").onclick = function () { if (busy) return; hi = !hi; try { localStorage.setItem("fd_lang", hi ? "hi" : "en"); } catch (e) {} lang(); cur(); };
  $("again").onclick = function () {
    if (busy) return; reset(); if (room) { room.dusk(false); room.truck(false); room.running(true); }
    $("stage").classList.add("intro"); $("hint").hidden = true; away(); sync(true); intro();
  };
  $("up").onclick = function () { if (busy) return; view = "rack"; asking = true; rackView(); };
  $("snd").onclick = function () { sound = !sound; $("snd").setAttribute("aria-pressed", sound); $("wave").setAttribute("d", sound ? "M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12" : "M17 9l5 6M22 9l-5 6"); };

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

  reset();
  try {
    room = Room.make($("room"), items, { pick: function (i) { if (i.id != null) pick(items[i.id]); }, moved: place, level: function () { paintChips(); }, lost: flat });
    new ResizeObserver(function () { if (room) { room.resize(); fit(); } }).observe($("stage"));
    if (document.fonts) document.fonts.ready.then(function () { return Promise.all([document.fonts.load("700 40px Inter"), document.fonts.load("700 40px 'JetBrains Mono'"), document.fonts.load("600 40px Caveat")]); }).then(function () { labels(step < 1 && tale < 4); if (room) room.register("500"); }).catch(function () {});
  } catch (e) { flat(); }
  function flat() { room = null; busy = false; $("stage").classList.add("flat"); $("hint").hidden = true; paintChips(); }
  lang(); sync(true); intro();
})();
