/* Factory store room demo: the stock rules, the guided steps and the panel. All stock here is made up.
   Nothing a visitor types leaves the page. With a personal link (?k=code) it reports time, taps and furthest step. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fmt = function (n) { return Number(n).toLocaleString("en-IN"); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var OWN = "OWN-0001";

  function stock() {
    return [
      { code: "BRG-0001", name: "Ball bearing 6204", s: "Bearing 6204", rack: "R-A1", qty: 500, min: 150, rate: 62, kind: "bearing", full: 560, one: "bearings" },
      { code: "NUT-0001", name: "Hex nut M8", s: "Nut M8", rack: "R-A2", qty: 1800, min: 500, rate: 1.4, kind: "nut", full: 2400, one: "nuts" },
      { code: "GSK-0001", name: "Flange gasket 40 mm", s: "Gasket 40", rack: "R-A3", qty: 260, min: 100, rate: 9, kind: "gasket", full: 300, one: "gaskets" },
      { code: "BLT-0001", name: "Hex bolt M8 × 25", s: "Bolt M8", rack: "R-B1", qty: 120, min: 200, rate: 3.2, kind: "bolt", full: 560, one: "bolts" },
      { code: "SEL-0001", name: "Oil seal 35 × 52 × 7", s: "Oil seal", rack: "R-B2", qty: 130, min: 100, rate: 28, kind: "seal", full: 180, one: "oil seals" },
      { code: "SPR-0001", name: "Compression spring 40 mm", s: "Spring 40", rack: "R-B3", qty: 640, min: 200, rate: 6.5, kind: "spring", full: 900, one: "springs" },
      { code: "BSH-0001", name: "Brass bush 20 mm", s: "Bush 20", rack: "R-C1", qty: 310, min: 120, rate: 41, kind: "bush", full: 420, one: "bushes" },
      { code: "WSH-0001", name: "Plain washer M12", s: "Washer M12", rack: "R-C2", qty: 2200, min: 800, rate: .9, kind: "washer", full: 3000, one: "washers" },
      { code: OWN, name: "Empty bin", s: "Empty", rack: "R-C3", qty: 0, min: 0, rate: 0, kind: "box", full: 100, one: "pieces", empty: true }
    ];
  }
  var TASKS = {
    1: { code: "BRG-0001", dir: "out", qty: 80, clock: "9:10 am", h: "Production needs 80 bearings.", p: "Tap the bearing bin on the rack to scan its label." },
    2: { code: "BLT-0001", dir: "in", qty: 400, clock: "11:40 am", h: "400 bolts have just arrived.", p: "The bolt bin is red because it is running low. Scan it to add the delivery." },
    3: { code: "SEL-0001", dir: "out", qty: 60, clock: "4:05 pm", h: "The line asks for 60 oil seals.", p: "Scan the oil seal bin and see what happens when it runs low." }
  };
  var items, log, step, view, busy, asking, room = null, sound = true, chips = {};
  var get = function (c) { return items.filter(function (i) { return i.code === c; })[0]; };
  var low = function (i) { return !i.empty && i.qty < i.min; };
  var lows = function () { return items.filter(low); };

  /* ---- barcode: Code 128 B, so the labels here scan with a real scanner ---- */
  var C128 = "11011001100 11001101100 11001100110 10010011000 10010001100 10001001100 10011001000 10011000100 10001100100 11001001000 11001000100 11000100100 10110011100 10011011100 10011001110 10111001100 10011101100 10011100110 11001110010 11001011100 11001001110 11011100100 11001110100 11101101110 11101001100 11100101100 11100100110 11101100100 11100110100 11100110010 11011011000 11011000110 11000110110 10100011000 10001011000 10001000110 10110001000 10001101000 10001100010 11010001000 11000101000 11000100010 10110111000 10110001110 10001101110 10111011000 10111000110 10001110110 11101110110 11010001110 11000101110 11011101000 11011100010 11011101110 11101011000 11101000110 11100010110 11101101000 11101100010 11100011010 11101111010 11001000010 11110001010 10100110000 10100001100 10010110000 10010000110 10000101100 10000100110 10110010000 10110000100 10011010000 10011000010 10000110100 10000110010 11000010010 11001010000 11110111010 11000010100 10001111010 10100111100 10010111100 10010011110 10111100100 10011110100 10011110010 11110100100 11110010100 11110010010 11011011110 11011110110 11110110110 10101111000 10100011110 10001011110 10111101000 10111100010 11110101000 11110100010 10111011110 10111101110 11101011110 11110101110 11010000100 11010010000 11010011100".split(" ");
  function bits(t) { var b = C128[104], s = 104; for (var i = 0; i < t.length; i++) { var v = t.charCodeAt(i) - 32; b += C128[v]; s += v * (i + 1); } return b + C128[s % 103] + "1100011101011"; }
  function label(it) {
    var c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 792; c.height = 282;
    g.fillStyle = "#fff"; g.fillRect(0, 0, 792, 282); g.fillStyle = "#111";
    if (it.empty) { g.font = "600 44px Inter,Arial,sans-serif"; g.textAlign = "center"; g.fillStyle = "#777"; g.fillText("Empty bin", 396, 156); return c; }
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
    items.forEach(function (i) {
      var b = chips[i.code]; if (!b) { b = chips[i.code] = document.createElement("button"); b.onclick = function () { pick(i.code); }; $("chips").appendChild(b); }
      var t = TASKS[step], ask = asking && view === "rack" && ((t && t.code === i.code) || (step === 5 && i.empty));
      b.className = "chip" + (ask ? " ask" : low(i) ? " low" : "");
      b.innerHTML = esc(i.s) + "<b>" + (i.empty ? "–" : fmt(i.qty)) + "</b>"; b.setAttribute("aria-label", i.empty ? "Empty bin, rack " + i.rack : i.name + ", " + fmt(i.qty) + " in stock" + (low(i) ? ", low" : "") + ". Scan");
    });
    place();
  }
  function place() { if (room) items.forEach(function (i) { var p = room.project(i.code), b = chips[i.code]; if (b) b.style.transform = "translate(-50%,-50%) translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; }); }
  function sync(jump) { items.forEach(function (i) { if (room) room.setQty(i.code, i.qty, low(i), jump); }); paintChips(); }

  /* ---- panel ---- */
  function show(html, tall) {
    $("body").innerHTML = html; $("body").scrollTop = 0; $("panel").classList.toggle("tall", tall === true); $("panel").classList.toggle("mid", tall === "mid");
    var h = $("body").querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    paintNav(); paintChips();
  }
  function on(id, fn) { var e = $(id); if (e) e.onclick = fn; }
  function dots() { var s = ""; for (var i = 1; i <= 5; i++) s += "<i" + (i <= step ? ' class="on"' : "") + "></i>"; return '<div class="steps" role="img" aria-label="Step ' + Math.min(step, 5) + ' of 5">' + s + "</div>"; }
  function paintNav() {
    $("nav").hidden = step < 1; var n = lows().length;
    $("nav").innerHTML = [["rack", "Rack"], ["stock", "Stock"], ["order", "To order" + (n ? "<em>" + n + "</em>" : "")], ["log", "Log"]].map(function (v) { return '<button data-v="' + v[0] + '" aria-current="' + (view === v[0]) + '">' + v[1] + "</button>"; }).join("");
  }
  $("nav").onclick = function (e) { var b = e.target.closest("button"); if (b && !busy) open(b.dataset.v); };
  function open(v) { view = v; if (v !== "rack") away(); ({ rack: rackView, stock: stockView, order: orderView, log: logView })[v](); }
  function away() { $("stage").classList.remove("zoom"); $("finder").className = "finder"; if (room) room.home(); }

  function rackView() {
    view = "rack"; asking = true; away(); var t = TASKS[step];
    if (t) { show(dots() + "<h2>" + t.h + '</h2><p class="lead">' + t.p + '</p><button class="go push" id="go">Scan the ' + esc(get(t.code).s.toLowerCase().replace(/ [m\d].*/, "")) + " bin</button>"); on("go", function () { pick(t.code); }); }
    else if (step === 4) { if (room) room.dusk(true); stockView(); }
    else if (step === 5) ownForm();
    else endView();
  }
  function next() { step++; reach(step); if (step === 4) view = "stock"; rackView(); }

  function pick(code) {
    if (busy || step < 1) return; var it = get(code); if (!it) return;
    if (it.empty) { if (step >= 5) { view = "rack"; ownForm(); } return; }
    view = "rack"; busy = true; $("hint").hidden = true; $("panel").classList.remove("tall", "mid"); paintNav(); $("stage").classList.add("zoom");
    var read = function () {
      $("finder").className = "finder on";
      setTimeout(function () { $("finder").className = "finder on ok"; beep(true); setTimeout(function () { $("finder").className = "finder"; busy = false; form(it); }, calm ? 0 : 320); }, calm ? 0 : 850);
    };
    if (room) room.focus(code, read); else read();
  }

  function form(it) {
    asking = false; var t = TASKS[step], mine = t && t.code === it.code, dir = mine ? t.dir : "out", q = mine ? t.qty : 10;
    show('<div class="item"><div><h2>' + esc(it.name) + "</h2><small>" + it.code + ", rack " + it.rack + '</small></div><div class="n">' + fmt(it.qty) + "<small>in stock</small></div></div>" +
      '<div class="dir"><button data-d="out">Issue out</button><button data-d="in">Receive in</button></div>' +
      '<div class="qty"><button id="less" aria-label="10 less">−</button><input id="q" type="number" inputmode="numeric" min="1" step="1" value="' + q + '" aria-label="Quantity"><button id="more" aria-label="10 more">+</button></div>' +
      '<p class="err" id="err" role="alert"></p><button class="go push" id="save"></button><button class="link" id="back">Back to the rack</button>');
    var say = function () { $("body").querySelectorAll(".dir button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.d === dir); }); $("save").textContent = (dir === "out" ? "Issue " : "Receive ") + (+$("q").value > 0 ? fmt($("q").value) + " " : "") + it.one; $("err").textContent = ""; };
    $("body").querySelector(".dir").onclick = function (e) { var b = e.target.closest("button"); if (b) { dir = b.dataset.d; say(); } };
    $("q").oninput = say; $("q").onkeydown = function (e) { if (e.key === "Enter") $("save").click(); };
    on("less", function () { $("q").value = Math.max(1, (+$("q").value || 0) - 10); say(); }); on("more", function () { $("q").value = (+$("q").value || 0) + 10; say(); });
    on("back", rackView);
    on("save", function () {
      var n = +$("q").value, bad = !(n > 0) || n % 1 ? "Enter a whole number of pieces." : dir === "out" && n > it.qty ? "Only " + fmt(it.qty) + " in stock, so it won't let you issue " + fmt(n) + "." : n > 99999 ? "That is more than this bin can hold." : "";
      if (bad) { beep(false); $("err").textContent = bad; return; }
      commit(it, dir, n, mine && dir === t.dir);
    });
    say();
  }

  function commit(it, dir, n, done) {
    var was = it.qty, wasLow = low(it); it.qty += dir === "out" ? -n : n;
    var e = { t: TASKS[step] ? TASKS[step].clock : step >= 4 ? "7:15 pm" : "", code: it.code, name: it.name, d: it.qty - was }; log.unshift(e);
    sync(); $("stage").classList.remove("zoom"); if (room) room.home();
    var isLow = low(it), body, one = step === 1 && done;
    if (one) body = '<h2>The count is right already.</h2><div class="pair"><div><span>Paper register</span><b>' + fmt(was) + '</b><span>until someone writes it</span></div><div><span>This system</span><b>' + fmt(it.qty) + "</b><span>the moment it left</span></div></div>";
    else body = "<h2>" + (dir === "out" ? "Issued " : "Received ") + fmt(n) + " " + it.one + '.</h2><div class="pair"><div><span>Before</span><b>' + fmt(was) + "</b></div><div><span>Now</span><b>" + fmt(it.qty) + "</b></div></div>";
    if (isLow && !wasLow) body += '<p class="flag">It fell below ' + fmt(it.min) + ", so it went on the <b>To order</b> list by itself.</p>";
    if (!isLow && wasLow) body += '<p class="flag ok">It is above ' + fmt(it.min) + " again, so it came off the <b>To order</b> list by itself.</p>";
    var label = !done ? "Back to the rack" : { 1: "Next: a delivery arrives", 2: "Next: one runs low", 3: "Next: your evening" }[step];
    show((done ? dots() : "") + body + '<button class="go push" id="nx">' + label + '</button><button class="link" id="undo">Undo this</button>');
    on("nx", done ? next : rackView);
    on("undo", function () { it.qty = was; log.splice(log.indexOf(e), 1); sync(); rackView(); });
  }

  /* ---- owner's views ---- */
  function stockView() {
    view = "stock"; var real = items.filter(function (i) { return !i.empty; }), eve = step === 4;
    show((eve ? dots() + '<h2>It is 7 pm. You are at home.</h2><p class="lead">This is what you see on your phone, without calling the store.</p><button class="go" id="nx">Next: try one of your own parts</button>' : "<h2>Stock right now</h2>") +
      '<div class="tot"><div><b>₹' + fmt(Math.round(real.reduce(function (s, i) { return s + i.qty * i.rate; }, 0))) + '</b>stock value</div><div><b>' + real.length + '</b>items</div><div' + (lows().length ? ' class="r"' : "") + "><b>" + lows().length + '</b>to order</div></div>' +
      '<label for="find">Find an item<input id="find" type="search" placeholder="Try: seal, M8 or R-A1" autocomplete="off"></label><div class="list" id="rows"></div>', true);
    var draw = function () {
      var q = $("find").value.trim().toLowerCase(), r = real.filter(function (i) { return (i.name + " " + i.code + " " + i.rack).toLowerCase().indexOf(q) > -1; });
      $("rows").innerHTML = r.map(function (i) { return '<button class="row" data-c="' + i.code + '"><span><b>' + esc(i.name) + "</b><small>Rack " + i.rack + ", reorder below " + fmt(i.min) + '</small></span><span class="n' + (low(i) ? " r" : "") + '">' + fmt(i.qty) + (low(i) ? "<small>Low</small>" : "") + "</span></button>"; }).join("") || '<p class="lead">No item matches. Try a part name or a rack number.</p>';
    };
    $("find").oninput = draw; $("rows").onclick = function (e) { var b = e.target.closest(".row"); if (b) pick(b.dataset.c); }; on("nx", next); draw();
  }
  function orderView() {
    var l = lows(), text = "To order:\n" + l.map(function (i) { return "- " + i.name + ": " + fmt(i.min - i.qty) + " pcs (have " + fmt(i.qty) + ")"; }).join("\n");
    show("<h2>" + (l.length ? "To order" : "Nothing to order") + '</h2><p class="lead">' + (l.length ? "Items land here when they fall below their reorder level." : "Every item is above its reorder level. Issue some oil seals to see one land here.") + '</p><div class="list">' +
      l.map(function (i) { return '<button class="row" data-c="' + i.code + '"><span><b>' + esc(i.name) + "</b><small>Have " + fmt(i.qty) + ", reorder below " + fmt(i.min) + '</small></span><span class="n r">' + fmt(i.min - i.qty) + "<small>at least</small></span></button>"; }).join("") + "</div>" +
      (l.length ? '<button class="alt" id="copy">Copy the list</button>' : ""), true);
    on("copy", function () { var b = $("copy"), ok = function () { b.textContent = "Copied. Paste it to your supplier"; }, no = function () { b.textContent = "Copying is blocked in this browser"; }; try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); } });
  }
  function logView() {
    show('<h2>Every movement</h2><p class="lead">Each scan leaves a line here, so a wrong count can be traced.</p><div class="list">' + log.map(function (e) { return '<div class="row"><span><b>' + esc(e.name) + "</b><small>" + (e.t ? e.t + ", " : "") + (e.d < 0 ? "issued" : "received") + '</small></span><span class="n ' + (e.d < 0 ? "" : "g") + '">' + (e.d < 0 ? "−" : "+") + fmt(Math.abs(e.d)) + "</span></div>"; }).join("") + "</div>", true);
  }

  /* ---- the visitor's own part ---- */
  function ownForm() {
    var had = get(OWN) ? null : items[8];
    show(dots() + "<h2>Now put your own part on the rack.</h2>" + '<label for="nm">A part you make or buy<input id="nm" maxlength="34" autocomplete="off" placeholder="Engine mount" value="' + (had ? esc(had.name) : "") + '"></label>' +
      '<div class="two"><label for="nq">How many now<input id="nq" type="number" inputmode="numeric" min="1" value="' + (had ? had.qty : 240) + '"></label><label for="nl">Reorder below<input id="nl" type="number" inputmode="numeric" min="0" value="' + (had ? had.min : 100) + '"></label></div>' +
      '<p class="err" id="err" role="alert"></p><button class="go push" id="mk">Print its label</button><p class="fine">What you type stays on this phone or computer.</p><button class="link" id="skip">Skip this</button>', "mid");
    on("skip", function () { step = 6; reach(6); rackView(); });
    on("mk", function () {
      var name = $("nm").value.trim(), q = +$("nq").value, m = +$("nl").value;
      var bad = !name ? "Type the name of one part." : !(q > 0) || q % 1 || q > 99999 ? "Enter how many you have, as a whole number up to 99,999." : !(m >= 0) || m % 1 || m > 99999 ? "Enter a whole number for the reorder level." : "";
      if (bad) { $("err").textContent = bad; return; }
      var it = items[8], old = it.code, code = ((name.toUpperCase().replace(/[^A-Z]/g, "") + "PRT").slice(0, 3)) + "-0001";
      if (items.some(function (i) { return i !== it && i.code === code; })) code = code.slice(0, 3) + "-0002";
      Object.assign(it, { name: name, s: name.length > 11 ? name.slice(0, 10) + "…" : name, qty: q, min: m, code: code, empty: false, full: Math.max(q * 1.3, 10), one: "pieces" });
      if (code !== old) { if (room) room.rename(old, code); if (chips[old]) { chips[old].remove(); delete chips[old]; } }
      if (room) { room.setFull(code, it.full); room.setLabel(code, label(it)); }
      sync(); busy = true; $("stage").classList.add("zoom");
      var done = function () { busy = false; beep(true); madeView(it); }; if (room) room.focus(code, done); else done();
    });
  }
  function madeView(it) {
    show(dots() + "<h2>" + esc(it.name) + " is on rack " + it.rack + '.</h2><div id="lab"></div><p class="lead">This is a working barcode. Any barcode scanner app can read it off this screen.</p><button class="go push" id="nx">Finish</button><button class="link" id="try">Scan it and issue some</button>', "mid");
    var c = label(it); c.className = "label"; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Barcode label for " + it.name); $("lab").appendChild(c);
    on("nx", function () { step = 6; reach(6); rackView(); }); on("try", function () { step = 6; reach(6); form(it); });
  }
  function endView() {
    show("<h2>Your store room could run like this.</h2>" + "<ul><li>We load up to 300 of your items</li><li>We prepare the barcode labels for your racks</li><li>We train your store staff</li><li>Your Tally and billing stay as they are</li></ul>" +
      '<p class="lead">One store room, ready in 7 working days. A parts manufacturer already uses this system every day.</p>' +
      '<a class="go wa push" id="wa" target="_blank" rel="noopener" href="https://wa.me/' + ((window.TARANMOS || {}).whatsapp || "919582730900") + "?text=" + encodeURIComponent("Hello Jusvin, I tried the store room demo. I want to ask about my factory.") + '">Ask Jusvin on WhatsApp</a><button class="link" id="free">Keep trying the demo</button>', "mid");
    $("wa").addEventListener("click", function () { reach(7); });
    on("free", function () { show('<h2>Tap any bin to scan it.</h2><p class="lead">Issue, receive, or look at Stock, To order and Log below.</p><button class="alt push" id="fin">What we set up for you</button>'); on("fin", endView); });
  }

  /* ---- start ---- */
  function reset() {
    items = stock(); step = 0; view = "rack"; busy = false;
    log = [{ t: "8:45 am", name: "Brass bush 20 mm", d: -40 }, { t: "8:30 am", name: "Hex nut M8", d: 600 }];
    Object.keys(chips).forEach(function (k) { chips[k].remove(); }); chips = {};
  }
  function begin() { step = 1; reach(1); $("stage").classList.remove("intro"); $("hint").hidden = !room; setTimeout(function () { $("hint").hidden = true; }, 5000); rackView(); }
  $("start").onclick = begin;
  $("again").onclick = function () {
    if (busy) return; var oldOwn = items[8].code; reset();
    if (room) { if (oldOwn !== OWN) room.rename(oldOwn, OWN); room.setFull(OWN, 100); room.setLabel(OWN, label(items[8])); room.dusk(false); }
    away(); sync(true); begin();
  };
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
    $("seen").hidden = false;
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
    room = Room.make($("room"), items, { pick: pick, moved: place, lost: flat });
    items.forEach(function (i) { room.setLabel(i.code, label(i)); });
    new ResizeObserver(function () { room && room.resize(); }).observe($("stage"));
    if (document.fonts) document.fonts.ready.then(function () { return Promise.all([document.fonts.load("700 40px Inter"), document.fonts.load("700 40px 'JetBrains Mono'")]); }).then(function () { if (room) items.forEach(function (i) { room.setLabel(i.code, label(i)); }); }).catch(function () {});
  } catch (e) { flat(); }
  function flat() { room = null; busy = false; $("stage").classList.add("flat"); $("hint").hidden = true; paintChips(); }
  sync(true);
})();
