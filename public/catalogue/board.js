/* The pin board: lays everything out, moves the camera along the cord, and opens a sheet when a photo is tapped. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var view = $("view"), world = $("world"), sheet = $("sheet"), shade = $("shade");
  var hi = false, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  try { hi = localStorage.getItem("fd_lang") === "hi"; } catch (e) {}
  function t(p) { return p[hi ? 1 : 0]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function chat(text) { return "https://wa.me/919582730900?text=" + encodeURIComponent(text); }

  var W = {
    f: ["Factory", "Factory"], s: ["Online store", "Online store"], w: ["Our work", "Hamara kaam"],
    prev: ["Back", "Peeche"], next: ["Next", "Aage"], start: ["Start", "Shuru"], again: ["Start again", "Phir se"], all: ["Photo list", "Photo list"], big: ["Larger text", "Bada text"], small: ["Normal text", "Normal text"], here: ["Now showing: ", "Ab saamne: "], close: ["Close", "Band karein"],
    h: ["What slows your work down?", "Kaam kahan atakta hai?"],
    h1: ["Follow the thread. Every photo is a job people still do by hand.", "Dhaage ke saath chaliye. Har photo ek kaam hai jo aaj bhi haath se hota hai."],
    h2: ["Tap a photo to see what we would make for you.", "Photo par tap kijiye, dekhiye hum kya banayenge."],
    drag: ["Drag the board. Pinch or scroll to zoom.", "Board ko kheenchiye. Zoom ke liye pinch ya scroll."],
    fh: ["On the factory floor", "Factory mein"], fp: ["Two of these run at a parts manufacturer every day. We make the rest after we see how you work.", "Inmein se do roz ek parts manufacturer mein chalte hain. Baaki aapka kaam dekh kar bante hain."],
    sh: ["In your online store", "Aapke online store mein"], sp: ["For shops on Shopify, WooCommerce, or still on Instagram.", "Shopify, WooCommerce, ya sirf Instagram wali dukaan ke liye."],
    wh: ["Things we have made", "Jo hum bana chuke hain"], wp: ["Real screens with sample data. Tap one to watch it work.", "Asli screen, sample data. Tap karke chalta dekhiye."],
    eh: ["Yours is not here?", "Aapka kaam yahan nahi?"], ep: ["Tell us what your people still write by hand. We will say honestly if software can help.", "Bataiye aapke log kya aaj bhi haath se likhte hain. Software se fayda hoga ya nahi, hum seedha batayenge."], eb: ["Tell Jusvin on WhatsApp", "Jusvin ko WhatsApp karein"],
    get: ["What you will get", "Aapko kya milega"], what: ["What it does", "Kya karta hai"], fit: ["Works with", "Kiske saath"], need: ["We need", "Humein chahiye"], time: ["Time", "Samay"], own: ["Your data", "Aapka data"],
    ownT: ["Sits in an account in your name. You pay that provider directly, and it stays yours if you stop working with us.", "Aapke naam ke account mein. Uska paisa aap seedha dete hain, aur hamare saath kaam band ho tab bhi woh aapka hai."],
    use: ["In use at a parts manufacturer today", "Aaj ek parts manufacturer mein chal raha hai"], made: ["Made for you, after we see how you work", "Aapka kaam dekh kar, aapke liye banega"], proto: ["Prototype", "Prototype"], demo: ["Demo you can try", "Demo, chala kar dekhiye"], inuse: ["In use today", "Aaj chal raha hai"],
    photo: ["Photo shows the kind of work, not our client.", "Photo sirf kaam dikhati hai, hamare client ki nahi."], credits: ["Photo credits", "Photo credits"], shot: ["Real screen, sample data.", "Asli screen, sample data."],
    try0: ["Try it. Sample data.", "Chala kar dekhiye. Sample data."], redo: ["Try again", "Dobara"], ask: ["Ask Jusvin about this", "Jusvin se poochhein"], on: ["Next photo", "Agli photo"], openIt: ["Open it", "Kholiye"], like: ["See the version for you", "Aapke liye kaisa hoga"],
    hello: ["Hello Jusvin, I saw your catalogue. I want to ask about: ", "Namaste Jusvin, maine aapka catalogue dekha. Iske baare mein poochhna hai: "], helloX: ["Hello Jusvin, I saw your catalogue. The work that slows us down is: ", "Namaste Jusvin, maine aapka catalogue dekha. Hamara jo kaam atakta hai: "]
  };

  /* ---- where everything hangs ---- */
  var H = 2820, CW = 700, CH = 780, TOP = 400;
  var NOTES = ["y", "p", "b", "m"], PINS = ["w", "y", "r", "b", "w"];
  var signs = [], zones = {}, stops = [], byId = {}, width = 0, cat = window.CATALOGUE;
  function jit(n, a) { var s = Math.sin(n * 127.1 + 11.7) * 43758.5; return ((s - Math.floor(s)) - .5) * 2 * a; }
  function place() {
    var x = 180;
    function zone(key, head, list, cols) {
      zones[key] = stops.length;
      stops.push({ kind: "head", key: key, x: x, y: 960, w: 620, h: 760, z: key, words: head });
      signs.push({ key: key, x: x + 20 }); x += 720;
      list.forEach(function (it, i) {
        var col = Math.floor(i / 3), r = i % 3, row = col % 2 ? 2 - r : r, last = col === cols - 1 && list.length % 3;
        var s = { kind: "item", it: it, z: key, n: i, x: x + col * CW + jit(i + x, 16), y: TOP + row * CH + (last ? CH / 2 * (col % 2 ? -1 : 1) : 0) + jit(i * 3 + x, 18), w: 610, h: 690 };
        stops.push(s); byId[it.id] = stops.length - 1;
      });
      x += cols * CW + 120;
    }
    stops.push({ kind: "intro", x: x, y: 940, w: 950, h: 930, z: "" }); x += 1060;
    zone("f", ["fh", "fp"], cat.filter(function (c) { return c.side === "f"; }), 4);
    zone("s", ["sh", "sp"], cat.filter(function (c) { return c.side === "s"; }), 2);
    zone("w", ["wh", "wp"], window.WORK, 2);
    stops.push({ kind: "end", x: x, y: 960, w: 720, h: 860, z: "" }); width = x + 860;
  }

  function el(cls, css, html) { return '<div class="' + cls + '" style="' + css + '">' + (html || "") + "</div>"; }
  function box(x, y, w, r) { return "left:" + x + "px;top:" + y + "px;" + (w ? "width:" + w + "px;" : "") + (r ? "rotate:" + r.toFixed(1) + "deg;" : ""); }
  function snap(id, x, y, w, h, r) { return '<img class="snap" alt="" src="pics/' + id + '.webp" style="' + box(x, y, w, r) + "height:" + h + 'px">'; }
  function arrow(flip) { // a quick chalk arrow from the note up to the photo
    return '<svg class="chalk" style="' + box(flip ? 40 : 480, 336) + (flip ? "" : "transform:scaleX(-1);") + '" width="96" height="86" viewBox="0 0 96 86"><path d="M12 80C6 46 30 22 78 20M60 6C68 12 74 16 80 20C73 25 67 31 63 38"/></svg>';
  }
  function pin(x, y, i) { return el("pin " + PINS[i % 5], box(x - 13, y - 13)); }

  function draw() {
    var html = "";
    stops.forEach(function (s, i) {
      var g = "", it = s.it;
      if (s.kind === "intro") {
        g = snap("bolts", 610, 0, 330, 248, 5) + snap("sparks", 590, 640, 340, 236, -3) + snap("messages", 0, 690, 260, 230, -6) +
          el("sheet0", box(50, 130, 600, -1.2), "<h1>" + esc(t(W.h)) + "</h1><p>" + esc(t(W.h1)) + "</p><p>" + esc(t(W.h2)) + "</p>") + pin(350, 150, 0) +
          el("note y", box(690, 330, 240, 3), esc(t(W.drag))) + el("tape", box(735, -12, 0, 7)) + el("tape", box(710, 628, 0, -5)) + el("tape", box(80, 678, 0, -8)) +
          '<button class="go" data-go="1" style="left:320px;top:735px;rotate:-2deg">' + esc(t(W.start)) + "</button>";
        s.px = 350; s.py = 150;
      } else if (s.kind === "head") {
        var pics = { f: "gears", s: "pearls", w: "boxes" }; g = snap(pics[s.key], 250, 480, 320, 230, 4) + el("tape", box(360, 466, 0, 2)) + el("sheet0", box(10, 40, 560, -1), "<h2>" + esc(t(W[s.words[0]])) + "</h2><p>" + esc(t(W[s.words[1]])) + "</p>") + pin(290, 62, i);
        s.px = 290; s.py = 62;
      } else if (s.kind === "end") {
        g = snap("sparks", 60, 545, 300, 215, -4) + el("tape", box(150, 530, 0, -5)) + el("sheet0", box(10, 30, 660, 1), "<h2>" + esc(t(W.eh)) + "</h2><p>" + esc(t(W.ep)) + "</p>") + pin(340, 52, 0) +
          '<a class="go wa" target="_blank" rel="noopener" style="left:270px;top:445px;rotate:-1deg" href="' + esc(chat(t(W.helloX))) + '">' + esc(t(W.eb)) + "</a>";
        s.px = 340; s.py = 52;
      } else {
        var work = s.z === "w", r = jit(i * 7, 2.6), flip = s.n % 2, tall = it.id === "owner", w = tall ? 330 : 440, ph = tall ? 400 : work ? 275 : 306, px = flip ? 150 : 20, mark = it.mark || (it.use ? "use" : ""), kind = work ? 0 : [0, 2, 1][s.n % 3], paper = ["", " grid", " torn", ""][(s.n * 3 + 1) % 4];
        g = '<button class="print k' + kind + '" aria-label="' + esc(t(it.t) + (/[.?!”]$/.test(t(it.t)) ? " " : ". ") + t(it.p) + (mark ? " " + t(W[mark === "use" ? "inuse" : mark]) + "." : "")) + '" data-i="' + i + '" style="' + box(px, 30, w, r) + '"><img class="ph" alt="" src="' + (work ? "work/" : "pics/") + it.id + '.webp" style="height:' + ph + 'px"><span class="cap">' + esc(t(it.t)) + "</span></button>";
        var nx = flip ? 0 : tall ? 330 : 350, ny = tall ? 300 : 420;
        g += el("note " + NOTES[(s.n + (work ? 2 : 0)) % 4] + paper, box(nx, ny, 262, -r * 1.4 + (flip ? -2 : 2)), esc(t(it.p)));
        if (mark) g += el("stamp " + mark, box(px + w - 190, 6, 0, 5), esc(t(W[mark === "use" ? "inuse" : mark])));
        if (it.id === "stock") g += el("label", box(30, 480, 190, -4), "<i></i>Brass bush 20 mm");
        s.px = px + w / 2; s.py = 44;
        if (s.n % 4 !== 1) g += arrow(flip);
        if (kind === 2) g += el("tape t" + (s.n / 3 | 0) % 3, box(px - 34, 24, 0, -42)) + (mark ? "" : el("tape t" + (s.n / 3 | 0) % 3, box(px + w - 66, 24, 0, 40)));
        g += kind === 1 ? '<svg class="clip" style="' + box(s.px - 38, -14) + '" width="76" height="76" viewBox="0 0 76 76"><path d="M22 30V14a9 9 0 0 1 18 0M54 30V14a9 9 0 0 0-18 0" fill="none" stroke="#c9ced6" stroke-width="4"/><path d="M10 30H66L72 62H4Z" fill="#20242c"/><path d="M12 34H64L65 40H11Z" fill="#565d6b"/></svg>' : "";
        g += pin(s.px, kind === 1 ? 26 : s.py, i); if (kind === 1) s.py = 26;
      }
      html += '<div class="group" style="left:' + s.x + "px;top:" + s.y + "px;width:" + s.w + "px;height:" + s.h + 'px">' + g + "</div>";
    });
    // the red cord, pin to pin, hanging a little
    var d = "";
    stops.forEach(function (s, i) {
      var x = s.x + s.px, y = s.y + s.py;
      if (!i) { d = "M" + x + " " + y; return; }
      var p = stops[i - 1], a = p.x + p.px, b = p.y + p.py, sag = 26 + Math.hypot(x - a, y - b) * .07;
      if (Math.abs(x - a) < 200) { var o = stops[i].n % 2 ? 340 : -340; d += "C" + [a + o, b + 40, x + o, y - 10, x, y].map(Math.round).join(" "); return; } // go round the photo, not across it
      d += "Q" + ((a + x) / 2).toFixed(0) + " " + ((b + y) / 2 + sag).toFixed(0) + " " + x.toFixed(0) + " " + y.toFixed(0);
    });
    world.style.width = width + "px"; world.style.height = H + "px";
    world.innerHTML = '<svg id="cord" width="' + width + '" height="' + H + '" fill="none" stroke-linecap="round"><path d="' + d + '" stroke="rgba(45,20,0,.38)" stroke-width="5" transform="translate(4 9)"/><path d="' + d + '" class="c1" stroke-width="5"/><path d="' + d + '" class="c2" stroke-width="1.6" stroke-dasharray="5 6"/></svg>' + signs.map(function (z) { return '<div class="sign" aria-hidden="true" style="left:' + z.x + 'px">' + esc(t(W[z.key])) + "</div>"; }).join("") + html;
    document.documentElement.lang = hi ? "hi-Latn" : "en";
    $("zones").innerHTML = ["f", "s", "w"].map(function (k) { return '<button type="button" data-z="' + k + '">' + esc(t(W[k])) + "</button>"; }).join("");
    $("lang").textContent = hi ? "English" : "Hinglish";
    $("prev").textContent = t(W.prev); $("all").textContent = t(W.all); size0(); bars();
  }

  var big = false; try { big = localStorage.getItem("cat_big") === "1"; } catch (e) {}
  function size0() { document.documentElement.classList.toggle("big", big); var b = $("size"); b.setAttribute("aria-pressed", String(big)); b.setAttribute("aria-label", t(W.big)); b.title = t(big ? W.small : W.big); }

  /* ---- camera ---- */
  var cam = { x: 0, y: 0, k: 1 }, at = 0, raf = 0, calm = 0;
  function apply() {
    world.style.transform = "translate(" + cam.x.toFixed(2) + "px," + cam.y.toFixed(2) + "px) scale(" + cam.k.toFixed(5) + ")";
    world.classList.add("move"); clearTimeout(calm); calm = setTimeout(function () { world.classList.remove("move"); }, 180);
  }
  function least() { return Math.max(innerHeight / (H + 500), .16); }
  function hold(c) {
    c.k = Math.min(2.2, Math.max(least(), c.k));
    var mx = innerWidth * .4, my = innerHeight * .4;
    c.x = Math.min(mx, Math.max(innerWidth - mx - width * c.k, c.x)); c.y = Math.min(my, Math.max(innerHeight - my - H * c.k, c.y)); return c;
  }
  function frame(s) {
    var top = 66, low = 78, side = innerWidth < 760 ? 10 : 60, k = Math.min((innerWidth - side * 2) / s.w, (innerHeight - top - low) / s.h, 1.15);
    if (innerWidth > 1000 && s.kind === "item") k *= .86; // leave room to see the neighbours
    return { k: k, x: innerWidth / 2 - (s.x + s.w / 2) * k, y: top + (innerHeight - top - low) / 2 - (s.y + s.h / 2) * k };
  }
  function fly(to, quick) {
    cancelAnimationFrame(raf);
    if (still || quick) { cam = to; apply(); return; }
    var a = { x: (innerWidth / 2 - cam.x) / cam.k, y: (innerHeight / 2 - cam.y) / cam.k, k: cam.k }, b = { x: (innerWidth / 2 - to.x) / to.k, y: (innerHeight / 2 - to.y) / to.k, k: to.k };
    var dist = Math.hypot(b.x - a.x, b.y - a.y), far = Math.min(1, dist * Math.min(a.k, b.k) / innerWidth / 3), time = 620 + far * 900, t0 = performance.now();
    (function step(now) {
      var u = Math.min(1, Math.max(0, (now - t0) / time)), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      var k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * e) * (1 - Math.sin(Math.PI * e) * (.12 + far * .4)), x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e;
      cam = { k: k, x: innerWidth / 2 - x * k, y: innerHeight / 2 - y * k }; apply();
      if (u < 1) raf = requestAnimationFrame(step); else arm();
    })(t0);
  }
  function bars() {
    var z = stops[at].z;
    [].forEach.call($("zones").children, function (b) { b.setAttribute("aria-current", String(b.dataset.z === z)); });
    $("prev").disabled = at === 0; $("next").textContent = t(at === 0 ? W.start : at === stops.length - 1 ? W.again : W.next);
  }
  function go(i, quick) { at = (i + stops.length) % stops.length; fly(frame(stops[at]), quick); bars(); if (quick) arm(); say(); }
  function say() { var s = stops[at]; $("live").textContent = s.it ? t(W.here) + t(s.it.t) : ""; }

  /* If nobody taps, the photo in front opens by itself after 2 seconds. It opens once per photo, never for people on a
     keyboard or with reduced motion, and it stops for good once two in a row are closed straight away. */
  var idle = 0, seen = {}, keys = false, shy = 0, self = 0;
  function disarm() { clearTimeout(idle); var p = world.querySelector(".soon"); if (p) p.classList.remove("soon"); }
  function arm() {
    disarm(); var s = stops[at]; if (still || keys || shy > 1 || !sheet.hidden) return;
    if (s.kind === "intro") { idle = setTimeout(function () { if (!document.hidden) { var i = at; while (!stops[i].it) i++; go(i); } }, 6000); return; }
    if (!s.it || seen[s.it.id]) return;
    var i = at; world.querySelector('[data-i="' + i + '"]').classList.add("soon");
    idle = setTimeout(function () { disarm(); if (!document.hidden) { open(i); self = performance.now(); } }, 2000);
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) disarm(); else arm(); });
  addEventListener("keydown", function () { keys = true; disarm(); }, true); addEventListener("pointerdown", function () { keys = false; disarm(); }, true); addEventListener("wheel", function () { keys = false; disarm(); }, { capture: true, passive: true });

  /* ---- hands on the board ---- */
  var ptr = {}, moved = 0, last = null, vel = { x: 0, y: 0 }, pinch = null;
  function zoomAt(px, py, f) { cancelAnimationFrame(raf); var k = Math.min(2.2, Math.max(least(), cam.k * f)), r = k / cam.k; cam = hold({ k: k, x: px - (px - cam.x) * r, y: py - (py - cam.y) * r }); apply(); near(); }
  function near() { // which stop is in front of you now
    var x = (innerWidth / 2 - cam.x) / cam.k, y = (innerHeight / 2 - cam.y) / cam.k, best = 1e9, was = at;
    stops.forEach(function (s, i) { var d = Math.hypot(s.x + s.w / 2 - x, s.y + s.h / 2 - y); if (d < best) { best = d; at = i; } });
    if (was !== at) bars();
  }
  view.addEventListener("pointerdown", function (e) {
    if (e.button) return; cancelAnimationFrame(raf); ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; vel = { x: 0, y: 0 };
    if (Object.keys(ptr).length === 1) { moved = 0; last = e.timeStamp; }
    pinch = null;
  });
  addEventListener("pointermove", function (e) {
    var p = ptr[e.pointerId]; if (!p) return;
    var ids = Object.keys(ptr), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (ids.length === 2) {
      var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (pinch) { cam.x += mx - pinch.x; cam.y += my - pinch.y; zoomAt(mx, my, d / pinch.d); }
      pinch = { d: d, x: mx, y: my }; return;
    }
    if (moved < 7) return;
    view.classList.add("drag"); var dt = Math.max(1, e.timeStamp - last); last = e.timeStamp; vel = { x: vel.x * .6 + dx / dt * .4, y: vel.y * .6 + dy / dt * .4 };
    cam.x += dx; cam.y += dy; hold(cam); apply();
  });
  function up(e) {
    if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; pinch = null; view.classList.remove("drag");
    if (moved < 7 || Object.keys(ptr).length) return; near();
    if (still || e.timeStamp - last > 60) { arm(); return; } // let go while moving: glide
    var t0 = performance.now(); (function glide(n) { var dt = Math.min(32, n - t0); t0 = n; var f = Math.pow(.995, dt); vel.x *= f; vel.y *= f; cam.x += vel.x * dt; cam.y += vel.y * dt; hold(cam); apply(); if (Math.hypot(vel.x, vel.y) > .03) raf = requestAnimationFrame(glide); else { near(); arm(); } })(t0);
  }
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  var rest = 0;
  view.addEventListener("wheel", function (e) {
    e.preventDefault(); clearTimeout(rest); rest = setTimeout(arm, 350); var wheel = e.deltaMode || (!e.deltaX && Math.abs(e.deltaY) >= 90);
    if (e.ctrlKey || wheel) zoomAt(e.clientX, e.clientY, Math.exp(-Math.max(-120, Math.min(120, e.deltaMode ? e.deltaY * 30 : e.deltaY)) * (e.ctrlKey && !wheel ? .01 : .0018)));
    else { cancelAnimationFrame(raf); cam.x -= e.deltaX; cam.y -= e.deltaY; hold(cam); apply(); near(); }
  }, { passive: false });
  view.addEventListener("click", function (e) {
    if (moved >= 7 && e.detail) { e.preventDefault(); return; }
    var b = e.target.closest("[data-i],[data-go]"); if (!b) return;
    if (b.dataset.go) go(+b.dataset.go); else { shy = 0; open(+b.dataset.i); }
  });
  world.addEventListener("focusin", function (e) { var b = e.target.closest("[data-i]"); view.scrollLeft = view.scrollTop = 0; if (b && b.matches(":focus-visible") && at !== +b.dataset.i) go(+b.dataset.i); });
  view.addEventListener("scroll", function () { view.scrollLeft = view.scrollTop = 0; });
  view.addEventListener("dragstart", function (e) { e.preventDefault(); });

  /* ---- a sheet taken off the board ---- */
  var shown = -1, back = null;
  function row(a, b) { return b ? "<dt>" + esc(t(a)) + "</dt><dd>" + esc(t(b)) + "</dd>" : ""; }
  function body(i) {
    var s = stops[i], it = s.it, work = s.z === "w", pic, right;
    if (work) pic = it.clip ? '<video src="work/' + it.id + '.mp4" poster="work/' + it.id + '.webp" muted loop playsinline ' + (still ? "controls" : "autoplay") + "></video>" : '<img alt="" src="work/' + it.id + '.webp">';
    else pic = '<img alt="" src="pics/' + it.id + '.webp">';
    var left = '<div class="pic"><div class="tape"></div>' + pic + "<small>" + esc(t(work ? W.shot : W.photo)) + (work ? "" : ' <a href="credits.html">' + esc(t(W.credits)) + "</a>") + '</small></div><p class="say">' + esc(t(it.p)) + "</p>";
    var using = it.use || it.mark === "use";
    var head = '<h2 id="sh">' + esc(t(it.t)) + '</h2><p class="st' + (using ? "" : " no") + '">' + esc(t(using ? W.use : it.mark ? W[it.mark] : W.made)) + "</p>"; right = "<h3>" + esc(t(work ? W.what : W.get)) + "</h3><ul>" + it.get.map(function (g) { return "<li>" + esc(t(g)) + "</li>"; }).join("") + "</ul>";
    if (!work) {
      left += '<div class="try" id="try"></div>';
      right += "<dl>" + row(W.fit, it.fit) + row(W.need, it.need) + row(W.time, it.time) + row(W.own, W.ownT) + "</dl>";
    }
    right += '<div class="act">' + (it.url ? '<a target="_blank" rel="noopener" href="' + it.url + '">' + esc(t(W.openIt)) + "</a>" : "") + '<a class="wa" target="_blank" rel="noopener" href="' + esc(chat(t(W.hello) + t(it.t))) + '">' + esc(t(W.ask)) + "</a>" +
      (it.see ? '<button type="button" data-see="' + it.see + '">' + esc(t(W.like)) + "</button>" : "") + '<button type="button" data-on="1">' + esc(t(W.on)) + "</button></div>";
    return '<button class="x" type="button" aria-label="' + esc(t(W.close)) + '">×</button><div class="in"><div class="hd0">' + head + '</div><div class="lf">' + left + '</div><div class="rt">' + right + "</div></div>";
  }
  function sample(it, done) {
    var s = it.s, b = $("try"); if (!b) return;
    b.innerHTML = '<b class="hd">' + esc(t(s.h)) + "</b>" + s.r.map(function (r) { return '<div class="rw ' + (done && r[3] ? (r[3] === 1 ? "bad" : "ok") : "") + '"><span>' + esc(r[0]) + "</span><span>" + esc(done ? r[2] : r[1]) + "</span></div>"; }).join("") +
      '<button type="button">' + esc(t(done ? W.redo : s.b)) + '</button><p aria-live="polite">' + esc(t(done ? s.n : W.try0)) + "</p>";
    b.querySelector("button").onclick = function () { sample(it, !done); b.querySelector("button").focus({ preventScroll: true }); };
  }
  function show(html, from) {
    var first = sheet.hidden; if (first) back = document.activeElement;
    sheet.innerHTML = html; sheet.hidden = shade.hidden = false; sheet.scrollTop = 0; view.inert = $("top").inert = $("bar").inert = true;
    if (!still) {
      if (first) shade.animate([{ opacity: 0 }, { opacity: 1 }], 240);
      var r = from && from.getBoundingClientRect(), q = sheet.getBoundingClientRect();
      sheet.animate(r && r.width ? [{ transform: "translate(" + (r.x + r.width / 2 - q.x - q.width / 2) + "px," + (r.y + r.height / 2 - q.y - q.height / 2) + "px) scale(" + r.width / q.width + ") rotate(-3deg)", opacity: .3 }, { transform: "none", opacity: 1 }] : [{ transform: "translateY(26px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    sheet.focus({ preventScroll: true });
  }
  function open(i) {
    disarm(); shown = i; at = i; bars(); var it = stops[i].it; seen[it.id] = 1; self = 0; var near = world.querySelector('[data-i="' + i + '"]');
    show(body(i), near); if (it.s) sample(it, false); fly(frame(stops[i]));
    try { history.replaceState(null, "", "#" + it.id); } catch (e) {}
  }
  function shut() {
    if (sheet.hidden) return; if (self) shy = performance.now() - self < 2500 ? shy + 1 : 0; self = 0; sheet.hidden = shade.hidden = true; sheet.innerHTML = ""; view.inert = $("top").inert = $("bar").inert = false; shown = -1;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (back && back.isConnected) back.focus({ preventScroll: true });
  }
  function index() {
    show('<button class="x" type="button" aria-label="' + esc(t(W.close)) + '">×</button><h2 id="sh" style="padding:30px 38px 0">' + esc(t(W.all)) + '</h2><div class="index">' + ["f", "s", "w"].map(function (z) {
      return "<section><h3>" + esc(t(W[z])) + "</h3><ul>" + stops.map(function (s, i) { return s.kind === "item" && s.z === z ? '<li><button type="button" data-open="' + i + '"><img alt="" loading="lazy" src="' + (z === "w" ? "work/" : "pics/") + s.it.id + '.webp"><span><b>' + esc(t(s.it.t)) + "</b>" + esc(t(s.it.p)) + "</span></button></li>" : ""; }).join("") + "</ul></section>";
    }).join("") + '<p><a href="credits.html">' + esc(t(W.credits)) + "</a></p></div>");
  }
  sheet.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.className === "x") shut();
    else if (b.dataset.open) open(+b.dataset.open);
    else if (b.dataset.see) open(byId[b.dataset.see]);
    else if (b.dataset.on) { var i = shown; do { i = (i + 1) % stops.length; } while (!stops[i].it); open(i); }
  });
  sheet.addEventListener("keydown", function (e) { // keep Tab inside the sheet
    if (e.key !== "Tab") return; var f = sheet.querySelectorAll("a[href],button,video[controls]"), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === sheet)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  shade.addEventListener("click", shut);

  $("prev").onclick = function () { go(at - 1); }; $("next").onclick = function () { go(at + 1); }; $("all").onclick = index;
  $("size").onclick = function () { big = !big; try { localStorage.setItem("cat_big", big ? "1" : "0"); } catch (e) {} size0(); };
  $("zones").onclick = function (e) { var b = e.target.closest("button"); if (b) go(zones[b.dataset.z]); };
  $("lang").onclick = function () { hi = !hi; try { localStorage.setItem("fd_lang", hi ? "hi" : "en"); } catch (e) {} draw(); };
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") return shut(); if (!sheet.hidden) return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") go(at + 1); else if ((e.key === "ArrowLeft" || e.key === "ArrowUp") && at) go(at - 1);
  });
  var size = 0; addEventListener("resize", function () { clearTimeout(size); size = setTimeout(function () { go(at, true); }, 120); });

  place(); draw();
  var side = /[?&]for=(store|factory|work)/.exec(location.search), pick = byId[location.hash.slice(1)];
  go(pick != null ? pick : side ? zones[{ store: "s", factory: "f", work: "w" }[side[1]]] : 0, true);
  if (pick != null) open(pick);
})();
