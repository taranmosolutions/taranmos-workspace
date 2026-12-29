/* The factory's world: one store room, first with a paper register, then seven working days later with a label on every bin. */
(function () {
  "use strict";
  if (!window.NightStory) return; var K = NightStory.kit, $ = K.$, all = K.all, ramp = K.ramp, soft = K.soft, mix = K.mix, mix3 = K.mix3, times = K.times, lin = K.lin, put = K.put, D = Screens.kit;

  /* ---------- the count ---------- */
  var BOOK = 500, OUT = 90, LEFT = BOOK - OUT, BINS = [300, 500, 1200, 900, 640, 130, 75, 2200], B2 = [.9665, 2.744, 1.099], left = LEFT, going = OUT;
  function show() { put("now", left); put("going", going); if (story) story.wake(); }
  function take(n) { going = Math.min(n, left); left -= going; show(); if (story) story.hold(STEPS[3][0] - .05); }   // the visitor scans some out, on the first screen

  /* ---------- lamps and glows ---------- */
  var C = { night: lin("#ffe6c8", .95), day: lin("#fff8ec", 1.16), moon: lin("#8f9ede", 1), strips: lin("#ffdca8", 1.3), tube: lin("#fff1dd", 1.5), row: lin("#ffe6c4", 1), sun: lin("#ffe6bd", 2.1), sky: lin("#fff6e8", 4.6) }, DOOR = 2.16, OUTSIDE = [1, .945, .845], CUT = K.rgb("#d8c6a6");
  var HUE = { off: [.86, .82, .75], bar: [1, .93, .80], tube: [1, .90, .74], strip: [1, .74, .40], beam: [.42, .34, .22] }, GLOW = { call: [1, .74, .42], in: [1, .74, .42], bin: [1, .80, .55], out: [1, .80, .55], told: [.62, 1, .74] };
  var today = new Date(), later = new Date(today); (function () { for (var n = 0; n < 7;) { later.setDate(later.getDate() + 1); if (later.getDay()) n++; } })();   // Sundays are off

  /* The first screen works by itself. t is in seconds: register and bin disagree, a label goes on, 90 are scanned out, phone and bin agree. */
  var STEPS = [[.4, 3.9], [1.5, 4.3], [4.5, 6.6], [6.6, 8.8], [8.8, 11.6]];

  function view(r, m) { // what the phone on the table shows
    var t = K.hour(m % 1440), T = r < .5 && story ? story.t() : 0; if (T > 6.9 && r < .1) return T < 8.6 ? { v: "out", q: going, n: left, k: T > 8 ? 1 : 0 } : { v: "told", q: going, n: left, t: "11:21" };
    return r < 1.5 ? { v: "call", t: t, a: soft(r, .35, .62) } : r < 2.5 ? { v: "in", k: r > 1.9 ? 1 : 0 } : r < 3.4 ? { v: "bin", n: BOOK } : r < 4.35 ? { v: "out", q: OUT, n: r > 3.9 ? LEFT : BOOK, k: r > 3.9 ? 1 : 0 } : { v: "told", q: OUT, n: LEFT, t: t };
  }
  function scene(r, m) {
    var pass = soft(r, 1.16, 1.34) * (1 - soft(r, 1.52, 1.72)), shut = Math.max(pass, soft(r, 6.16, 6.72)), gate = DOOR * (1 - shut), open = gate / DOOR, light = open, lit = soft(r, 2.52, 2.7) * (1 - soft(r, 3.3, 3.5)), shelf = [ramp(r, 2.72, 2.80), ramp(r, 2.60, 2.68), ramp(r, 2.50, 2.58), ramp(r, 2.64, 2.72)].map(function (v) { return v * (1 - soft(r, 3.3, 3.5)); }), go = r < 4 ? 1 - soft(r, 1.60, 1.88) : soft(r, 5.42, 5.94), scan = ramp(r, 3.62, 3.92), p = view(r, m), told = r > 4.35, T = r < .1 && story ? story.t() : 0, zap = T ? ramp(T, 7.0, 8.0) : scan, near = soft(r, .5, .9) * (1 - soft(r, 5.2, 5.5)), dusk = soft(r, 6.16, 6.72), bright = r > 3.9 && r < 5.6 ? 1 : r < 1.2 ? soft(r, .35, .62) : .6;
    return {
      shelves: shelf, gate: gate, open: open, box: r > 1.58 && r < 6.6, move: go > 0 ? { d: [-2.98 * go, -1.30 * go, -.7605 * go * go + .52 * Math.sin(Math.PI * go) * (1 - go * .35)], rz: -40 * go, tip: -8 * Math.sin(Math.PI * go) } : null, flaps: r < 4 ? 1 - soft(r, 1.87, 1.97) : soft(r, 5.30, 5.42), tape: r < 4 ? 1 - ramp(r, 1.84, 1.90) : ramp(r, 5.38, 5.46), stick: 0, label: ramp(r, 1.90, 2.04) * (r < 5 ? 1 : 0),
      phone: p, calendar: { d: +(m >= 1440 ? later : today) }, scan: zap > 0 && zap < 1 ? [B2[0], B2[1], B2[2] + .022 * Math.cos(zap * Math.PI * 3), 1] : null,
      phoneOn: mix(.8, 1, bright), laptopOn: 0, tube: 0, phoneGlow: pass * .8, laptopGlow: 0, beam: open, cut: CUT, melt: true, outside: OUTSIDE, hue: { off: HUE.off, bar: HUE.bar, tube: HUE.tube, strip: HUE.strip, phone: GLOW[p.v], laptop: HUE.strip, beam: HUE.beam },
      lights: { fill: mix3(times(C.night, .62), C.day, Math.max(light, dusk)), moon: times(C.moon, 2.2 * (1 - Math.max(light, dusk))), phone: times(GLOW[p.v], bright * mix(2.6, .5, Math.max(light, dusk))), laptop: times(C.row, .9 * soft(r, 3.45, 3.7) * (1 - soft(r, 4.2, 4.4))), strips: times(C.strips, told ? 1 : 1 + lit), tube: times(C.tube, Math.max(.22 * light, .8 * near * light, .9 * dusk)), sun: gate > 0 ? C.sun : [0, 0, 0], sky: times(C.sky, open) }
    };
  }

  /* ---------- the phone: a made-up store room in the stock system ---------- */
  function phone(g, W, H, s) {
    var k = W / 360, INK = "#14131a", INDIGO = "#1b2559", SAFFRON = "#e8891c", MID = "#5c5750"; g.save(); g.scale(k, k); H /= k; W = 360;
    if (s.v === "call") {
      var sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, INDIGO); sky.addColorStop(1, "#33418f"); g.fillStyle = sky; g.fillRect(0, 0, W, H); D.text(g, s.t, W / 2, 190, 98, 500, "#fff", "center"); D.text(g, "Store room", W / 2, 224, 21, 500, "#cdd4f2", "center"); var a = D.ease(s.a);
      if (a > 0) { g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -60); D.box(g, 16, 270, W - 32, 176, 24, "#fff"); D.box(g, 34, 290, 30, 30, 15, SAFFRON); D.text(g, "T", 49, 312, 20, 700, INK, "center"); D.text(g, "Truck driver", 76, 312, 19, 600, MID); D.text(g, "now", W - 36, 312, 17, 450, MID, "right"); D.text(g, "At your gate.", 34, 358, 31, 700, INK); D.text(g, "Where are the 450", 34, 392, 22, 500, INK); D.text(g, "bearings?", 34, 420, 22, 500, INK); g.restore(); }
    } else {
      g.fillStyle = "#f8f4ec"; g.fillRect(0, 0, W, H); g.fillStyle = INDIGO; g.fillRect(0, 0, W, 132); D.text(g, { in: "Delivery in", bin: "Bin B2", out: "Going out", told: "Ball bearing 6204" }[s.v], 28, 74, s.v === "told" ? 30 : 36, 700, "#fff"); D.text(g, { in: "Demo Bearings, invoice 1187", bin: "Ball bearing 6204", out: "Ball bearing 6204", told: "Bin B2" }[s.v], 28, 106, 20, 450, "#c3c9e6");
      D.text(g, { in: "+200", bin: String(s.n), out: "−" + s.q, told: String(s.n) }[s.v], W / 2, 330, s.v === "in" ? 146 : 164, 740, INDIGO, "center"); D.text(g, { in: "Ball bearing 6204", bin: "in the bin now", out: "to the line", told: "in the store room" }[s.v], W / 2, 376, 25, 500, MID, "center");
      if (s.v === "told") { [["11:20", "Out " + s.q + ", line 2"], ["10:10", "In 200, lot 5"]].forEach(function (q, i) { var y = 436 + i * 74; D.box(g, 20, y, W - 40, 62, 16, "#fff"); D.box(g, 34, y + 25, 12, 12, 6, i ? INDIGO : SAFFRON); D.text(g, q[0], 58, y + 39, 20, 500, MID); D.text(g, q[1], 124, y + 39, 22, 640, INK); }); }
      else { var ok = s.k; D.box(g, 20, H - 156, W - 40, 88, 44, ok ? "#1b8046" : INDIGO); D.text(g, { in: ok ? "Saved. Label printed" : "Save and print label", bin: "Scan or search", out: ok ? s.n + " left" : "Confirm" }[s.v], W / 2, H - 102, 27, 650, "#fff", "center"); }
    } g.restore();
  }
  function calendar(g, W, H, s) {
    var d = new Date(s.d), k = W / 300; g.save(); g.scale(k, k); H /= k; W = 300; g.fillStyle = "#fffdf8"; g.fillRect(0, 0, W, H); g.fillStyle = "#1b2559"; g.fillRect(0, 0, W, 92); D.text(g, d.toLocaleDateString("en-IN", { weekday: "long" }), W / 2, 62, 44, 650, "#fff", "center"); D.text(g, String(d.getDate()), W / 2, 300, 230, 800, "#14131a", "center", "condensed"); D.text(g, d.toLocaleDateString("en-IN", { month: "long" }), W / 2, 372, 40, 600, "#14131a", "center"); g.fillStyle = "#e4dacb"; g.fillRect(0, H - 14, W, 3); g.fillRect(0, H - 6, W, 3); g.restore();
  }

  var story = NightStory({
    look: { phone: phone, calendar: calendar, paper: "register.webp" },
    stops: [{ wide: true }, {}, {}, {}, {}, {}, { wide: true }, { wide: true }],
    loop: {
      long: 12.8, moves: [[.3, .8], [6.9, 8.1], [8.5, 9]], next: function () { left = LEFT; going = OUT; show(); },
      bubbles: function (t) { return [[3.05, 2.60, .80], [B2[0], 2.72, 1.24], [B2[0], 2.72, 1.24], [B2[0], 2.72, 1.24], [2.605, 2.62, .93]].map(function (at, i) { return { at: at, on: t >= STEPS[i][0] && t < STEPS[i][1], done: i === 3 && t >= STEPS[3][1] && t < 11.6 }; }); },
      done: function (t) { return t > 11.9 ? 0 : t > 9.6 ? 5 : t > 9 ? 4 : t > 8 ? 3 : t > 7.2 ? 2 : t > 4.9 ? 1 : 0; }
    },
    clock: [[0, 930], [.9, 932], [1.1, 932], [1.72, 2050], [2.4, 2051], [3, 2055], [3.7, 2120], [4.4, 2121], [5, 2121], [6, 2370], [6.9, 2610]],
    cams: function () { return [
      { e: [7.9, -6.4, 4.15], a: [2.06, 1.62, .96], f: 29.6, s: .40, r: 1.06 },
      { e: [3.22, 1.78, 1.42], a: [3.05, 2.66, .78], f: 30, s: .42, r: .80 },
      { e: [3.50, 1.45, 1.50], a: [3.62, 2.80, .86], f: 36, s: .42, r: 1.0 },
      { e: [2.56, .46, 1.72], a: [1.40, 2.95, 1.15], f: 41, s: .40, r: 1.05 },
      { e: [B2[0] + .50, 1.70, 1.60], a: [B2[0] - .10, 2.85, 1.14], f: 33, s: .40, r: .92 },
      { e: [2.36, 1.95, 1.02], a: [2.605, 2.62, .866], f: 28, s: .42, r: .66 },
      { e: [7.6, -6.1, 3.8], a: [2.02, 1.62, .97], f: 30.6, s: .39, r: 1.08 },
      { e: [7.7, -6.5, 4.3], a: [2.02, 1.58, .98], f: 29.6, s: .40, r: 1.06 }]; },
    scene: scene, air: function (r) { return r < 1.2 || r > 1.7 && r < 6.6; },
    tags: function (r) {
      var sold = r > 3.9, each = soft(r, 2.62, 2.78) * (1 - soft(r, 3.12, 3.26));
      return [{ o: soft(r, 3.5, 3.62) * (1 - soft(r, 4.2, 4.34)), at: [B2[0], 2.72, 1.24], n: sold ? LEFT : BOOK, sold: sold }].concat(BINS.map(function (n, i) { return { o: soft(each, i * .09, i * .09 + .3), at: [.7735 + i * .193, 2.73, 1.215], n: n.toLocaleString("en-IN") }; }));
    },
    now: function (n, light, h) {
      var m = n.getHours() * 60 + n.getMinutes(), s = scene(light ? 5.2 : 7, light ? 2121 : 2610); s.calendar = { d: +n }; s.box = false; s.move = null; s.label = 0; s.phone = { v: "told", q: 90, n: 410, t: K.hour(m) }; return s;
    }
  });
  if (story) all("[data-take]").forEach(function (b) { b.addEventListener("click", function () { take(+b.getAttribute("data-take")); }); });
})();
