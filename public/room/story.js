/* The scroll story both home pages share. The words are ordinary HTML and scroll the ordinary way; this file only moves the room behind them:
   it turns "how far down the page" into a time of day, and night.js draws the room at that time.
   store.js and factory.js each hand over one world: its cameras, lamps, screens and colours. See the notes at NightStory below. */
(function () {
  "use strict";
  var root = document.documentElement, $ = function (s, e) { return (e || document).querySelector(s); }, all = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };

  /* ---------- small helpers ---------- */
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ramp(x, a, b) { return clamp((x - a) / (b - a)); }
  function soft(x, a, b) { var k = ramp(x, a, b); return k * k * (3 - 2 * k); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function mix3(a, b, k) { return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
  function times(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function lin(h, k) { return rgb(h).map(function (c) { return (c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)) * k; }); }
  function put(name, value) { all("[data-" + name + "]").forEach(function (e) { e.textContent = value; }); }
  function hour(m) { return ((Math.floor(m / 60) + 11) % 12 + 1) + ":" + ("0" + Math.floor(m) % 60).slice(-2); }

  /* A world is an object with
     stops    one entry per .stop, in order: { c: colour name, wide: true when the whole room is in the picture }
     clock    [[how far, minutes since midnight], ...]; a jump of more than an hour is eased
     cams()   one camera per stop: e the eye, a what it looks at, f how wide, s how far the picture sits to the right, r how wide it must be on a phone
     scene(r, m)  everything in the room when the reader is at r and the clock says m: lamps, screens, what is on the table
     tags(r)  one entry per .pin in the page: { o: how visible, at: [x, y, z] in the room, n: the number on it, sold: true once it has changed }
     now(date, light)  the same room at the visitor's own hour, for the end of the page
     look     how the screens in the room are drawn; see night.js */
  function NightStory(world) {
    var story = $(".story"); if (!story || !window.Night) return null;
    var stage = $(".stage", story), canvas = $("canvas", stage), stops = all(".stop", story), pins = all(".pin", stage), clock = $(".rail b", stage), half = $(".rail i", stage), here = all(".rail li", stage), end = $("#final-cta .room"), says = all(".say", story), BASE = canvas.getAttribute("data-room"), last_ = stops.length - 1;
    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, narrow = matchMedia("(max-width: 860px)"), mouse = matchMedia("(hover: hover) and (pointer: fine)").matches, net = navigator.connection || {}, thrifty = net.saveData || /2g/.test(net.effectiveType || "");

    /* ---------- time ---------- */
    function minutes(r) { var M = world.clock; for (var i = 1; i < M.length; i++) if (r <= M[i][0]) { var a = M[i - 1], b = M[i], k = (r - a[0]) / (b[0] - a[0]); if (b[1] - a[1] > 60) k = k * k * (3 - 2 * k); return mix(a[1], b[1], k); } return M[M.length - 1][1]; }
    var shown = "";
    function tell(m) { var x = Math.floor(m) % 1440, s = hour(x), h = x < 720 ? "am" : "pm"; if (s + h === shown) return; shown = s + h; clock.textContent = s; half.textContent = h; }

    /* ---------- cameras ---------- */
    function between(A, B, k) { // zoom by equal steps, so coming close never feels like a jump
      var a = mix3(A.a, B.a, 1 - Math.pow(1 - k, 1.35)), u = [A.e[0] - A.a[0], A.e[1] - A.a[1], A.e[2] - A.a[2]], v = [B.e[0] - B.a[0], B.e[1] - B.a[1], B.e[2] - B.a[2]], lu = Math.hypot(u[0], u[1], u[2]), lv = Math.hypot(v[0], v[1], v[2]), d = mix3(times(u, 1 / lu), times(v, 1 / lv), k), ld = Math.hypot(d[0], d[1], d[2]), l = lu * Math.pow(lv / lu, k) / ld; return { e: [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l], a: a, f: mix(A.f, B.f, k), s: mix(A.s, B.s, k), r: mix(A.r, B.r, k) };
    }
    function lens(f, ratio, w, h) { return 2 * Math.atan(Math.tan(f * Math.PI / 360) * Math.max(1, ratio / (w / h))) * 180 / Math.PI; }
    function scene(r, t, w, h, time) {
      var K = world.cams(), i = Math.min(K.length - 2, Math.floor(t)), c = between(K[i], K[i + 1], t - i), slim = narrow.matches, m = minutes(r), s = world.scene(r, m);
      s.eye = c.e; s.at = c.a; s.fov = lens(c.f, slim ? c.r : 1.6, w, h); s.shift = [slim ? 0 : c.s, 0]; s.minutes = m % 720 === 0 ? .001 : m; s.time = time; return s;
    }

    /* ---------- where the reader is ---------- */
    var rests = [], goal = 0, cur = 0, mx = 0, my = 0, gx = 0, gy = 0, player = null, raf = 0, last = 0, W = 0, H = 0, seen = true, atEnd = false, dpr = 1, small = Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory || 8) <= 3;
    function measure() { var top = story.getBoundingClientRect().top + scrollY, off = narrow.matches ? stage.offsetHeight : 0; rests = stops.map(function (s, i) { return i ? s.getBoundingClientRect().top + scrollY - off : top; }); read(); }
    function read() { var y = scrollY, i = 0, n = rests.length; while (i < n - 1 && y >= rests[i + 1]) i++; goal = i >= n - 1 ? n - 1 : i + clamp((y - rests[i]) / Math.max(1, rests[i + 1] - rests[i])); }
    function pause(r) { var i = Math.floor(r), k = clamp((r - i - .10) / .70); return i + k * k * k * (k * (6 * k - 15) + 10); }   // the camera rests at every stop

    /* ---------- the page around the room follows the same clock ---------- */
    var was = {};
    function css(n, v) { if (was[n] !== v) { was[n] = v; story.style.setProperty(n, v); } }
    function colour(e, key, c) { if (was[key] !== c) { was[key] = c; e.setAttribute("data-c", c); } }
    function around(r) {
      var i = Math.min(last_, Math.floor(r)), k = r - i, S = world.stops, a = S[i], b = S[Math.min(last_, i + 1)], slim = narrow.matches;
      // the flat colour behind the room changes while the least of it can be seen
      colour(stage, "stage", k < (slim ? .5 : a.wide === b.wide ? .44 : a.wide ? .86 : .14) ? a.c : b.c);
      // the top bar changes when the next block of words slides under it, so it goes by the page itself, not by the camera that follows; between two whole-room stops it goes with the flat colour
      var h = Math.min(last_, Math.floor(goal)), A = S[h], B = S[Math.min(last_, h + 1)]; colour(story, "bar", slim || A.wide && B.wide ? was.stage : goal - h < (A.wide ? .86 : .92) ? A.c : B.c);
      // beside close-ups the room is cut off where the words' own block of colour begins
      css("--cut", (a.wide && b.wide ? 0 : a.wide ? soft(k, .04, .16) : b.wide ? 1 - soft(k, .80, .93) : 1).toFixed(3)); tell(minutes(r));
      var n = Math.min(last_, Math.round(r)); if (was.i !== n) { was.i = n; here.forEach(function (li) { var on = li.getAttribute("data-of").split(" ").indexOf(String(n)) >= 0; li.classList.toggle("on", on); if (on) $("a", li).setAttribute("aria-current", "step"); else $("a", li).removeAttribute("aria-current"); }); story.classList.toggle("begun", n > 0); if (stills) still(n); }
      says.forEach(function (e, j) { // each block of words fades out before it reaches the top bar
        if (slim) { if (was["w" + j] !== 1) { was["w" + j] = 1; e.style.opacity = e.style.visibility = ""; } return; }
        var b = e.getBoundingClientRect(); if (b.bottom < -80 || b.top > innerHeight + 80) return; var o = +soft(b.top, j ? -70 : -170, j ? 84 : 40).toFixed(2); if (was["w" + j] !== o) { was["w" + j] = o; e.style.opacity = o; e.style.visibility = o ? "" : "hidden"; } });
    }
    function tags(r) { // paper tags that hang in the room; where each one goes is worked out from the camera, and its box slides along rather than leave the picture
      var edge = narrow.matches ? 0 : $(".rail", stage).offsetLeft * was["--cut"], bar = narrow.matches ? 70 : 86;   // clear of the top bar
      world.tags(r).forEach(function (T, i) { var e = pins[i], w = was["t" + i] || (was["t" + i] = {}), p, b, x, y, d; if (!e) return; if (T.o > 0 && player) { p = player.spot(T.at); e.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)";
        if (!e.classList.contains("each")) { b = e.firstElementChild; x = p[0] + b.offsetLeft; y = p[1] + b.offsetTop; d = "translate(" + Math.round(Math.max(edge + 10 - x, 0) || Math.min(W - 10 - x - b.offsetWidth, 0)) + "px," + Math.round(Math.max(bar - y, 0)) + "px)"; if (w.d !== d) { w.d = d; b.style.transform = d; } }
        if (w.n !== T.n) { w.n = T.n; $("b", e).textContent = T.n; } if (w.s !== !!T.sold) { w.s = !!T.sold; e.classList.toggle("sold", w.s); } } if (w.o !== T.o) { w.o = T.o; e.style.opacity = T.o; } });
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
      raf = 0; var dt = last ? (now - last) / 1000 : .016; if (last) pace(dt); last = now; dt = Math.min(.05, dt); mx += (gx - mx) * (1 - Math.exp(-dt * 4)); my += (gy - my) * (1 - Math.exp(-dt * 4)); var busy = Math.abs(gx - mx) + Math.abs(gy - my) > .002;
      if (atEnd) ending(now / 1000); else { cur += (goal - cur) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - cur) < .0004) cur = goal; paint(cur, now / 1000); busy = (busy || cur !== goal || !small && world.air && world.air(cur)) && seen; }
      if (busy && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function lean(s, far) { // the room turns a little with the pointer
      if (!mouse) return; var f = [s.at[0] - s.eye[0], s.at[1] - s.eye[1], s.at[2] - s.eye[2]], l = Math.hypot(f[0], f[1], f[2]), rx = f[1] / Math.hypot(f[0], f[1]), ry = -f[0] / Math.hypot(f[0], f[1]), k = l * far; s.eye = [s.eye[0] + rx * mx * k, s.eye[1] + ry * mx * k, s.eye[2] + my * k * .6];
    }
    function paint(r, time) { var t = pause(r), s = scene(r, t, W, H, time); lean(s, world.stops[Math.round(t)].wide ? .075 : .05); player.draw(s); around(r); tags(r); }

    /* ---------- at the end of the page the same room shows the visitor's own hour ---------- */
    function ending(time) {
      var n = new Date(), h = n.getHours() + n.getMinutes() / 60, s = world.now(n, h > 8 && h < 18.5, h); s.minutes = n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60 || .01; s.time = time;
      s.eye = [7.6, -6.6, 4.2]; s.at = [2.02, 1.55, 1.0]; s.fov = lens(24.5, 1.3, W, H); s.shift = [0, 0]; lean(s, .09); player.draw(s);
    }
    function move(there) { if (atEnd === there || !player) return; atEnd = there; (there ? end : stage).insertBefore(canvas, there ? null : pins[0]); fit(true); }

    /* ---------- pictures instead of 3D: no WebGL, no graphics chip, reduced motion, or a very slow line ---------- */
    var stills = false; function still(i) { var p = $(".poster img", stage), f = BASE + "still-" + i + ".webp"; p.classList.toggle("near", !world.stops[i].wide); if (!i || p.getAttribute("data-f") === f) { if (!i && p.getAttribute("data-f")) { p.src = BASE + "still-0.webp"; p.removeAttribute("data-f"); } return; } all("source", p.parentNode).forEach(function (s) { s.remove(); }); p.setAttribute("data-f", f); p.src = f; }
    function useStills() { stills = true; player = null; root.classList.add("stills"); stage.classList.remove("live"); around(goal); still(Math.round(goal)); }
    function offer() { var ask = $(".ask3d", stage); if (!ask || !window.WebGL2RenderingContext) return; ask.hidden = false; ask.onclick = function () { ask.hidden = true; stills = false; root.classList.remove("stills"); start(true); }; }
    function start(anyway) { // anyway: the visitor asked for the 3D, so draw it even without a graphics chip
      if (calm) return useStills();
      fit(); Promise.all([Night.load(canvas, BASE + "scene/", small, anyway, world.look), document.fonts ? Promise.all([document.fonts.load("600 20px Anek", "Ab₹"), document.fonts.load("800 20px Anek")]) : 0]).then(function (a) {
        player = a[0]; W = 0; fit(true); read(); cur = goal; paint(cur, 0); cancelAnimationFrame(raf); raf = 0; if (!small && world.air && world.air(cur)) wake(); stage.classList.add("live"); root.classList.add("room-ready");
        if (end && "IntersectionObserver" in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting) move(true); }, { rootMargin: "300px 0px" }).observe(end);
      }, function () { useStills(); if (!anyway) offer(); });
    }

    /* ---------- wiring ---------- */
    function go(i) { scrollTo({ top: rests[i], behavior: calm ? "auto" : "smooth" }); }
    all(".rail a", stage).concat(all("a[href='#order']")).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); go(+(a.getAttribute("href").match(/#s(\d)/) || [0, 1])[1]); }); });
    addEventListener("scroll", function () { read(); if (player) wake(); else around(goal); }, { passive: true });
    addEventListener("resize", function () { measure(); fit(); wake(); }); addEventListener("load", measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if (mouse) addEventListener("pointermove", function (e) { gx = (e.clientX / innerWidth - .5) * 2; gy = (e.clientY / innerHeight - .5) * 2; wake(); }, { passive: true });
    document.addEventListener("visibilitychange", wake);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) { move(false); wake(); } }, { rootMargin: "120px 0px" }).observe(story);
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; useStills(); });
    measure(); around(goal);
    if (thrifty && !calm) { useStills(); offer(); }
    else if (document.readyState === "complete") start(); else addEventListener("load", function () { setTimeout(start, 60); });
    // the last lines are for the picture-taking and test scripts
    return window.NightHome = { wake: wake, go: go, at: function (r) { goal = cur = r; paint(r, 3); }, rests: function () { return rests; }, player: function () { return player; }, size: function (w, h, d) { W = w; H = h; player.size(w, h, d, !small); }, scene: scene, pause: pause };
  }
  NightStory.kit = { $: $, all: all, clamp: clamp, ramp: ramp, soft: soft, mix: mix, mix3: mix3, times: times, rgb: rgb, lin: lin, put: put, hour: hour };
  window.NightStory = NightStory;
})();
