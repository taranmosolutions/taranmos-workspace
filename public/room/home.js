/* The home page's story: one order, from 11:46 at night to 10:15 in the morning.
   The words are ordinary HTML and scroll the ordinary way. This file only moves the room behind them:
   it turns "how far down the page" into a time of night, and night.js draws the room at that time. */
(function () {
  "use strict";
  var story = document.querySelector(".story"); if (!story || !window.Night) return;
  var root = document.documentElement, $ = function (s, e) { return (e || document).querySelector(s); }, all = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var stage = $(".stage", story), canvas = $("canvas", stage), stops = all(".stop", story), pin = $(".pin", stage), rail = $(".rail", stage), clock = $(".rail b", stage), half = $(".rail i", stage), here = all(".rail a", stage), end = $("#final-cta .room"), says = all(".say", story), BASE = canvas.getAttribute("data-room");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, narrow = matchMedia("(max-width: 860px)"), mouse = matchMedia("(hover: hover) and (pointer: fine)").matches, net = navigator.connection || {}, thrifty = net.saveData || /2g/.test(net.effectiveType || "");

  /* ---------- small helpers ---------- */
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ramp(x, a, b) { return clamp((x - a) / (b - a)); }
  function soft(x, a, b) { var k = ramp(x, a, b); return k * k * (3 - 2 * k); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function mix3(a, b, k) { return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
  function lin(h, k) { return [1, 3, 5].map(function (i) { var c = parseInt(h.substr(i, 2), 16) / 255; return (c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)) * k; }); }
  function times(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }

  /* ---------- the order: the visitor may pick the cloth ---------- */
  var CLOTH = { ajrakh: { n: "Ajrakh dupatta", p: 1290, from: 12, shelf: "B2", x: .865 }, buti: { n: "Buti-print kurta", p: 1850, from: 7, shelf: "B3", x: 1.257 }, jaal: { n: "Jaal-print stole", p: 990, from: 4, shelf: "C1", x: 1.649 } }, WORDS = { 12: "Twelve", 11: "eleven", 7: "Seven", 6: "six", 4: "Four", 3: "three" }, pick = "ajrakh";
  function choose(k) {
    pick = k; var c = CLOTH[k], put = function (n, v) { all("[data-" + n + "]").forEach(function (e) { e.textContent = v; }); };
    put("item", c.n); put("price", "₹" + c.p.toLocaleString("en-IN")); put("had", WORDS[c.from]); put("left", WORDS[c.from - 1]); put("shelf", c.shelf); all(".cloth").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cloth") === k)); }); wake();
  }

  /* ---------- time ---------- */
  var MIN = [[0, 1426], [.55, 1427], [2.35, 1427.4], [2.6, 1428], [4.06, 1428.9], [4.86, 2010], [5.4, 2011], [6, 2020], [6.95, 2055]];
  function minutes(r) { for (var i = 1; i < MIN.length; i++) if (r <= MIN[i][0]) { var a = MIN[i - 1], b = MIN[i], k = (r - a[0]) / (b[0] - a[0]); if (b[1] - a[1] > 60) k = k * k * (3 - 2 * k); return mix(a[1], b[1], k); } return 2055; }
  var today = new Date(), DAY = today.toLocaleDateString("en-IN", { weekday: "long" }), shown = "";
  function tell(m) { var x = Math.floor(m) % 1440, h = Math.floor(x / 60), s = ((h + 11) % 12 + 1) + ":" + ("0" + x % 60).slice(-2); if (s + h === shown) return; shown = s + h; clock.textContent = s; half.textContent = h < 12 ? "am" : "pm"; }

  /* ---------- light ---------- */
  var C = { night: lin("#6f86e0", 1), day: lin("#d3e2ff", 1.04), moon: lin("#b6ccff", 1), phone: lin("#9db8ff", 1), chat: lin("#cfe4f2", 1), strips: lin("#dce8ff", 1.05), tube: lin("#e3edff", 1.5), laptop: lin("#bcd0ff", 1), sun: lin("#fff3e4", 2.3), sky: lin("#c4d8ff", 4.5) }, NIGHT = [11, 18, 48], DAWN = [220, 229, 240], DOOR = 2.16;
  function flicker(r) { return r < 2.40 ? 0 : r < 2.425 ? .7 : r < 2.455 ? 0 : r < 2.475 ? .9 : r < 2.51 ? .12 : 1; }

  /* ---------- cameras: where the eye is, what it looks at, how wide, how far the picture sits to the right ---------- */
  var WIDE = { e: [7.9, -6.4, 4.15], a: [2.02, 1.62, .98], f: 33.8, s: .40, r: 1.13 };
  function cams() { var x = CLOTH[pick].x; return [WIDE,
    { e: [2.80, 2.02, 1.06], a: [2.625, 2.62, .868], f: 30, s: .42, r: .72 },
    { e: [x + .98, 1.28, 1.50], a: [x + .07, 2.9, 1.17], f: 35, s: .36, r: 1.02 },
    { e: [3.30, 1.52, 1.52], a: [3.60, 2.80, .87], f: 36, s: .44, r: 1.12 },
    { e: [2.36, 1.95, 1.02], a: [2.605, 2.62, .866], f: 28, s: .42, r: .66 },
    { e: [7.6, -6.1, 3.8], a: [1.98, 1.62, .97], f: 35, s: .39, r: 1.15 },
    { e: [2.20, 1.50, 1.45], a: [3.08, 2.66, .86], f: 34, s: .46, r: .98 },
    { e: [7.7, -6.5, 4.3], a: [1.98, 1.58, .98], f: 33.8, s: .40, r: 1.13 }]; }
  function between(A, B, k) { // zoom by equal steps, so coming close never feels like a jump
    var a = mix3(A.a, B.a, 1 - Math.pow(1 - k, 1.35)), u = [A.e[0] - A.a[0], A.e[1] - A.a[1], A.e[2] - A.a[2]], v = [B.e[0] - B.a[0], B.e[1] - B.a[1], B.e[2] - B.a[2]], lu = Math.hypot(u[0], u[1], u[2]), lv = Math.hypot(v[0], v[1], v[2]), d = mix3(times(u, 1 / lu), times(v, 1 / lv), k), ld = Math.hypot(d[0], d[1], d[2]), l = lu * Math.pow(lv / lu, k) / ld; return { e: [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l], a: a, f: mix(A.f, B.f, k), s: mix(A.s, B.s, k), r: mix(A.r, B.r, k) };
  }
  function camera(t, w, h) {
    var K = cams(), i = Math.min(K.length - 2, Math.floor(t)), c = between(K[i], K[i + 1], t - i), slim = narrow.matches, f = 2 * Math.atan(Math.tan(c.f * Math.PI / 360) * Math.max(1, (slim ? c.r : 1.6) / (w / h))) * 180 / Math.PI; return { eye: c.e, at: c.a, fov: f, shift: [slim ? 0 : c.s, 0] };
  }

  /* ---------- everything in the room at one moment. r: how far the reader has scrolled; t: the same with a pause at every stop ---------- */
  function scene(r, t, w, h, time) {
    var c = CLOTH[pick], cam = camera(t, w, h), m = minutes(r), gate = DOOR * soft(r, 4.40, 4.86), open = gate / DOOR, off = 1 - soft(r, 3.22, 3.42), shelf = [ramp(r, 1.72, 1.78), ramp(r, 1.56, 1.62), ramp(r, 1.26, 1.34), ramp(r, 1.64, 1.70)].map(function (v) { return v * off; }), tube = flicker(r) * (r < 3.30 ? 1 : 0), wakeUp = soft(r, 2.5, 2.62), late = 1 - soft(r, 4.12, 4.32), eyes = soft(r, .15, .7), chat = ramp(r, 3.5, 4.02) * late, alert = soft(r, .55, .72), dawn = soft(r, 4.10, 4.80), lamp = 1 - Math.max(.35 * tube, .3 * shelf[2]), day = r > 4.4, go = soft(r, 6.22, 6.86), d = new Date(today); if (m >= 1440) d.setDate(d.getDate() + 1);
    var glow = (.9 + 2.7 * alert) * late * (1 - .6 * tube); return {
      eye: cam.eye, at: cam.at, fov: cam.fov, shift: cam.shift, shelves: shelf, gate: gate, open: open, minutes: m % 720 === 0 ? .001 : m, cloth: pick, time: time, wide: t,
      box: day, move: go > 0 ? { d: [-2.34 * go, -1.94 * go, -.7605 * go * go + .52 * Math.sin(Math.PI * go) * (1 - go * .35)], rz: -58 * go, tip: -9 * Math.sin(Math.PI * go) } : null, flaps: soft(r, 5.52, 5.80), tape: ramp(r, 5.78, 5.90), stick: soft(r, 5.90, 6),
      label: ramp(r, 2.66, 2.98) * (r < 5.88 ? 1 : 0), phone: chat > 0 ? { time: "11:48", chat: chat, item: c } : { time: day ? (r < 5.5 ? "9:30" : r < 6.5 ? "9:40" : "10:15") : r < .55 ? "11:46" : "11:47", alert: day ? 0 : alert, day: day ? "Good morning" : DAY + " night", item: c }, laptop: { wake: wakeUp, row: ramp(r, 2.6, 2.74), count: r > 2.72 ? 1 : 0, day: day ? 1 : 0, item: c }, calendar: { d: +d },
      phoneOn: mix(.62, 1, Math.max(alert, day ? 1 : 0)) * (r > 4.1 && r < 4.5 ? .25 : 1), laptopOn: wakeUp * (r > 3.4 && !day ? mix(1, .32, soft(r, 3.4, 3.6)) : 1), tube: tube, phoneGlow: glow / 3.6 * .9, laptopGlow: day ? 0 : wakeUp * off, beam: open, cut: [.141, .278, .878], outside: [.95, .975, 1],
      lights: { fill: mix3(times(C.night, mix(.66, .44, eyes) * lamp), C.day, dawn), moon: times(C.moon, mix(2.6, 1.75, eyes) * lamp * (1 - soft(r, 4.12, 4.5))), phone: times(chat > 0 ? C.chat : C.phone, glow), laptop: times(C.laptop, day ? .4 : 1.15 * wakeUp * mix(1, .3, 1 - off)), strips: C.strips, tube: times(C.tube, tube), sun: gate > 0 ? C.sun : [0, 0, 0], sky: times(C.sky, open) }
    };
  }

  /* ---------- where the reader is ---------- */
  var rests = [], goal = 0, cur = 0, mx = 0, my = 0, gx = 0, gy = 0, player = null, raf = 0, last = 0, W = 0, H = 0, seen = true, atEnd = false, dpr = 1, shine = false, small = Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory || 8) <= 3;
  function measure() { var top = story.getBoundingClientRect().top + scrollY, off = narrow.matches ? stage.offsetHeight : 0; rests = stops.map(function (s, i) { return i ? s.getBoundingClientRect().top + scrollY - off : top; }); read(); }
  function read() { var y = scrollY, i = 0, n = rests.length; while (i < n - 1 && y >= rests[i + 1]) i++; goal = i >= n - 1 ? n - 1 : i + clamp((y - rests[i]) / Math.max(1, rests[i + 1] - rests[i])); }
  function pause(r) { var i = Math.floor(r), k = r - i, a = i === 4 ? .06 : .10, b = i === 6 ? .80 : .80; k = clamp((k - a) / (b - a)); return i + k * k * k * (k * (6 * k - 15) + 10); }

  /* ---------- the page around the room follows the same clock ---------- */
  var was = {};
  function css(n, v) { if (was[n] !== v) { was[n] = v; story.style.setProperty(n, v); } }
  function around(r, t) {
    var light = soft(r, 4.34, 4.84), shade = Math.max(soft(r, .3, .6) * (1 - soft(r, 4.18, 4.42)), soft(r, 5.36, 5.54) * (1 - soft(r, 6.44, 6.6))), i = Math.min(stops.length - 1, Math.round(r)); css("--dawn", light.toFixed(3)); css("--shade", shade.toFixed(3)); if (narrow.matches) css("--bg", "rgb(" + [0, 1, 2].map(function (j) { return Math.round(mix(NIGHT[j], DAWN[j], light)); }).join(",") + ")"); css("--p", (r / (stops.length - 1)).toFixed(4)); var tone = r < 4.54 || (r > 5.46 && r < 6.52) ? "night" : "day"; if (was.tone !== tone) { was.tone = tone; story.setAttribute("data-tone", tone); } tell(minutes(r));
    if (was.i !== i) { was.i = i; here.forEach(function (a, k) { if (k === i) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); }); if (stills) still(i); }
    words();
  }
  function words() { // each block of words fades out before it reaches the top bar
    if (narrow.matches) { says.forEach(function (e, i) { if (was["w" + i] !== 1) { was["w" + i] = 1; e.style.opacity = ""; } }); return; }
    says.forEach(function (e, i) { var b = e.getBoundingClientRect(); if (b.bottom < -80 || b.top > innerHeight + 80) return; var o = +soft(b.top, i ? -70 : -170, i ? 84 : 40).toFixed(2); if (was["w" + i] !== o) { was["w" + i] = o; e.style.opacity = o; e.style.visibility = o ? "" : "hidden"; } });
  }
  function tag(s, r) { // the stock tag that hangs beside the pile
    var o = soft(r, 1.5, 1.62) * (1 - soft(r, 2.2, 2.34)); if (o > 0 && player) { var c = CLOTH[pick], p = player.spot([c.x + .02, 2.75, 1.30]); pin.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)"; var n = r > 1.86 ? c.from - 1 : c.from; if (was.n !== n) { was.n = n; $("b", pin).textContent = n; pin.classList.toggle("sold", n < c.from); } } if (was.o !== o) { was.o = o; pin.style.opacity = o; }
  }

  /* ---------- drawing, only while something moves ---------- */
  function wake() { if (!raf && player && (seen || atEnd) && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  var slow = 0, count = 0, level = 0;
  function pace(dt) { // a device that struggles gets fewer pixels, then no floor reflections
    if (dt > .25) return; count++; slow += dt > .030 ? 1 : dt > .021 ? .5 : 0; if (count < 40) return; if (slow > 18 && level < 4) { level++; fit(true); } count = slow = 0;
  }
  function fit(force) {
    var box = atEnd ? end : stage, w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; var cap = [small ? 2 : 1.75, 1.5, 1.25, 1, .8][level], d = Math.min(devicePixelRatio || 1, cap), sh = !small && level < 1; if (w * h * d * d > 5.2e6) d = Math.sqrt(5.2e6 / (w * h)); if (!force && w === W && h === H && d === dpr) return; W = w; H = h; dpr = d; if (player) { player.size(w, h, d, sh); wake(); }
  }
  function frame(now) {
    raf = 0; var dt = last ? (now - last) / 1000 : .016; if (last) pace(dt); last = now; dt = Math.min(.05, dt);
    if (atEnd) { ending(now / 1000, dt); return; }
    cur += (goal - cur) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - cur) < .0004) cur = goal; mx += (gx - mx) * (1 - Math.exp(-dt * 4)); my += (gy - my) * (1 - Math.exp(-dt * 4));
    paint(cur, now / 1000); var busy = cur !== goal || Math.abs(gx - mx) + Math.abs(gy - my) > .002, air = !small && cur > 4.5; if ((busy || air) && seen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function lean(s, far) { // the room turns a little with the pointer
    if (!mouse) return; var f = [s.at[0] - s.eye[0], s.at[1] - s.eye[1], s.at[2] - s.eye[2]], l = Math.hypot(f[0], f[1], f[2]), rx = f[1] / Math.hypot(f[0], f[1]), ry = -f[0] / Math.hypot(f[0], f[1]), k = l * far; s.eye = [s.eye[0] + rx * mx * k, s.eye[1] + ry * mx * k, s.eye[2] + my * k * .6];
  }
  function paint(r, time) { var t = pause(r), s = scene(r, t, W, H, time); lean(s, t < 1 || t > 4.2 ? .075 : .05); player.draw(s); around(r, t); tag(s, r); }

  /* ---------- at the end of the page the same room shows the visitor's own hour ---------- */
  function ending(time, dt) {
    mx += (gx - mx) * (1 - Math.exp(-dt * 4)); my += (gy - my) * (1 - Math.exp(-dt * 4)); var n = new Date(), h = n.getHours() + n.getMinutes() / 60, light = h > 8 && h < 18.5, s = scene(light ? 5.2 : h >= 18.5 && h < 22 ? 2.9 : .8, light ? 5 : 0, W, H, time), slim = narrow.matches; s.minutes = n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60 || .01; s.calendar = { d: +n }; s.box = false; s.label = 0; if (h >= 22 || h <= 8) { s.lights.fill = times(C.night, .66); s.lights.moon = times(C.moon, 2.6); } s.phone = { time: ((n.getHours() + 11) % 12 + 1) + ":" + ("0" + n.getMinutes()).slice(-2), alert: light ? 0 : 1, day: n.toLocaleDateString("en-IN", { weekday: "long" }), item: CLOTH[pick] };
    s.eye = [7.6, -6.6, 4.2]; s.at = [2.02, 1.55, 1.0]; s.fov = 2 * Math.atan(Math.tan(24.5 * Math.PI / 360) * Math.max(1, 1.3 / (W / H))) * 180 / Math.PI; s.shift = [0, 0]; lean(s, .09); player.draw(s); var busy = Math.abs(gx - mx) + Math.abs(gy - my) > .002; if (busy && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function move(there) { if (atEnd === there || !player) return; atEnd = there; (there ? end : $(".poster", stage).parentNode).insertBefore(canvas, there ? null : pin); fit(true); }

  /* ---------- pictures instead of 3D: no WebGL, no graphics chip, reduced motion, or a very slow line ---------- */
  var stills = false; function still(i) { var p = $(".poster img", stage), f = BASE + "still-" + i + ".webp"; p.classList.toggle("near", i > 0 && i !== 5 && i !== 7); if (!i || p.getAttribute("data-f") === f) { if (!i && p.getAttribute("data-f")) { p.src = BASE + "still-0.webp"; p.removeAttribute("data-f"); } return; } all("source", p.parentNode).forEach(function (s) { s.remove(); }); p.setAttribute("data-f", f); p.src = f; }
  function useStills() { stills = true; player = null; root.classList.add("stills"); stage.classList.remove("live"); around(goal, goal); still(Math.round(goal)); }

  function offer() { var ask = $(".ask3d", stage); if (!ask || !window.WebGL2RenderingContext) return; ask.hidden = false; ask.onclick = function () { ask.hidden = true; stills = false; root.classList.remove("stills"); start(true); }; }

  function start(anyway) { // anyway: the visitor asked for the 3D, so draw it even without a graphics chip
    if (calm) return useStills();
    fit(); Promise.all([Night.load(canvas, BASE + "scene/", small, anyway), document.fonts ? Promise.all([document.fonts.load("600 20px Anek", "Ab₹"), document.fonts.load("800 20px Anek")]) : 0]).then(function (a) {
      player = a[0]; W = 0; fit(true); read(); cur = goal; paint(cur, 0); cancelAnimationFrame(raf); raf = 0; if (cur > 4.5) wake(); stage.classList.add("live"); root.classList.add("room-ready");
      if (end && "IntersectionObserver" in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting) move(true); else if (atEnd && !seen) { /* stays until the story is needed again */ } }, { rootMargin: "300px 0px" }).observe(end);
    }, function () { useStills(); if (!anyway) offer(); });
  }

  /* ---------- wiring ---------- */
  all(".cloth").forEach(function (b) { b.addEventListener("click", function () { choose(b.getAttribute("data-cloth")); scrollTo({ top: rests[1], behavior: calm ? "auto" : "smooth" }); }); });
  here.concat(all("a[href='#order']")).forEach(function (a) { a.addEventListener("click", function (e) { var i = here.indexOf(a); e.preventDefault(); scrollTo({ top: rests[i < 0 ? 1 : i], behavior: calm ? "auto" : "smooth" }); }); });
  addEventListener("scroll", function () { read(); if (player) wake(); else around(goal, goal); }, { passive: true });
  addEventListener("resize", function () { measure(); fit(); wake(); }); addEventListener("load", measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (mouse) addEventListener("pointermove", function (e) { gx = (e.clientX / innerWidth - .5) * 2; gy = (e.clientY / innerHeight - .5) * 2; wake(); }, { passive: true });
  document.addEventListener("visibilitychange", wake);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) { move(false); wake(); } }, { rootMargin: "120px 0px" }).observe(story);
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; useStills(); });
  measure(); around(goal, goal);
  if (thrifty && !calm) { useStills(); offer(); }
  else if (document.readyState === "complete") start(); else addEventListener("load", function () { setTimeout(start, 60); });
  window.NightHome = { choose: choose, at: function (r) { goal = cur = r; paint(r, 3); }, rests: function () { return rests; }, player: function () { return player; }, size: function (w, h, d) { W = w; H = h; player.size(w, h, d, !small); }, scene: scene, pause: pause };
})();
