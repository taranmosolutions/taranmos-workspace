/* The factory's world: one store room, first with a paper register, then seven working days later with a label on every bin. */
(function () {
  "use strict";
  if (!window.NightStory) return; var K = NightStory.kit, $ = K.$, all = K.all, ramp = K.ramp, soft = K.soft, mix = K.mix, mix3 = K.mix3, times = K.times, lin = K.lin, put = K.put, D = Screens.kit;

  /* ---------- the count: the visitor may take more out without writing it down ---------- */
  var BOOK = 500, out = 90, book = BOOK, rack = BOOK - out, BINS = [300, 500, 1200, 900, 640, 130, 75, 2200], B2 = [.9665, 2.744, 1.099];
  function take(n) {
    if (n) { rack = Math.max(0, rack - n); out = Math.max(out, book - rack); } else book = rack;
    put("reg", book); put("rack", rack); put("gone", book - rack ? book - rack + " pieces gone, and the register doesn't know." : "Register and rack agree again. That is what a scan does, every time."); put("out", out); put("left", BOOK - out); if (story) story.wake();
  }

  /* ---------- lamps and glows ---------- */
  var C = { night: lin("#5fd98c", .9), day: lin("#f2fff4", 1.04), moon: lin("#a9ffd0", 1), strips: lin("#c79dff", 1.3), tube: lin("#eafff2", 1.5), row: lin("#ffe2ea", 1), sun: lin("#fff6e4", 2.3), sky: lin("#e2ffea", 4.2) }, DOOR = 2.16, BOTTLE = K.rgb("#04261b");
  var HUE = { off: [.30, .42, .36], bar: [.86, .70, 1], tube: [.72, 1, .86], strip: [.62, .35, 1], beam: [.95, 1, .90] }, GLOW = { call: [1, .18, .24], in: [1, .22, .55], bin: [.55, .25, 1], out: [1, .16, .22], told: [.2, 1, .5] };
  var today = new Date(), later = new Date(today); (function () { for (var n = 0; n < 7;) { later.setDate(later.getDate() + 1); if (later.getDay()) n++; } })();   // Sundays are off

  function view(r, m) { // what the phone on the table shows
    var t = K.hour(m % 1440); return r < 1.5 ? { v: "call", t: t, a: soft(r, .35, .62) } : r < 2.5 ? { v: "in", k: r > 1.9 ? 1 : 0 } : r < 3.4 ? { v: "bin", n: BOOK } : r < 4.35 ? { v: "out", q: out, n: r > 3.9 ? BOOK - out : BOOK, k: r > 3.9 ? 1 : 0 } : { v: "told", q: out, n: BOOK - out, t: t };
  }
  function scene(r, m) {
    var pass = soft(r, 1.16, 1.34) * (1 - soft(r, 1.52, 1.72)), shut = Math.max(pass, soft(r, 6.16, 6.72)), gate = DOOR * (1 - shut), open = gate / DOOR, light = open, lit = soft(r, 2.52, 2.7) * (1 - soft(r, 3.3, 3.5)), shelf = [ramp(r, 2.72, 2.80), ramp(r, 2.60, 2.68), ramp(r, 2.50, 2.58), ramp(r, 2.64, 2.72)].map(function (v) { return v * (1 - soft(r, 3.3, 3.5)) + soft(r, 6.62, 6.74); }), go = r < 4 ? 1 - soft(r, 1.60, 1.88) : soft(r, 5.42, 5.94), scan = ramp(r, 3.62, 3.92), p = view(r, m), told = r > 4.35, bright = r > 3.9 && r < 5.6 ? 1 : r < 1.2 ? soft(r, .35, .62) : .6;
    return {
      shelves: shelf, gate: gate, open: open, box: r > 1.58 && r < 6.6, move: go > 0 ? { d: [-2.98 * go, -1.30 * go, -.7605 * go * go + .52 * Math.sin(Math.PI * go) * (1 - go * .35)], rz: -40 * go, tip: -8 * Math.sin(Math.PI * go) } : null, flaps: r < 4 ? 1 - soft(r, 1.87, 1.97) : soft(r, 5.30, 5.42), tape: r < 4 ? 1 - ramp(r, 1.84, 1.90) : ramp(r, 5.38, 5.46), stick: 0, label: ramp(r, 1.90, 2.04) * (r < 5 ? 1 : 0),
      phone: p, calendar: { d: +(m >= 1440 ? later : today) }, scan: scan > 0 && scan < 1 ? [B2[0], B2[1], B2[2] + .022 * Math.cos(scan * Math.PI * 3), 1] : null,
      phoneOn: mix(.7, 1, bright), laptopOn: 0, tube: soft(r, 6.40, 6.44) * (1 - soft(r, 6.60, 6.62)), phoneGlow: .5 * bright * (light < .5 ? 1.6 : 1), laptopGlow: 0, beam: open, cut: BOTTLE, outside: [.95, 1, .96], hue: { off: HUE.off, bar: HUE.bar, tube: HUE.tube, strip: HUE.strip, phone: GLOW[p.v], laptop: HUE.strip, beam: HUE.beam },
      lights: { fill: mix3(times(C.night, .62), C.day, light), moon: times(C.moon, 2.4 * (1 - light)), phone: times(GLOW[p.v], bright * mix(2.6, 1, light)), laptop: times(C.row, .9 * soft(r, 3.45, 3.7) * (1 - soft(r, 4.2, 4.4))), strips: times(C.strips, told ? 1 : 1 + lit), tube: times(C.tube, soft(r, 6.40, 6.44) * (1 - soft(r, 6.60, 6.62))), sun: gate > 0 ? C.sun : [0, 0, 0], sky: times(C.sky, open) }
    };
  }

  /* ---------- the phone: a made-up store room, in the colours of the job being done ---------- */
  function phone(g, W, H, s) {
    var k = W / 360, INK = "#04261b", col = { call: "#04261b", in: "#ff2e88", bin: "#6a1fd8", out: "#e3112c", told: "#12b85f" }[s.v], on = s.v === "in" || s.v === "told" ? INK : "#fff"; g.save(); g.scale(k, k); H /= k; W = 360; g.fillStyle = col; g.fillRect(0, 0, W, H);
    if (s.v === "call") {
      D.text(g, s.t, W / 2, 190, 98, 500, "#fff", "center"); D.text(g, "Store room", W / 2, 224, 21, 500, "#a9f0c6", "center"); var a = D.ease(s.a);
      if (a > 0) { g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -60); D.box(g, 16, 270, W - 32, 176, 6, "#fff0f6"); D.box(g, 34, 290, 30, 30, 4, "#e3112c"); D.text(g, "T", 49, 312, 20, 750, "#fff", "center"); D.text(g, "Truck driver", 76, 312, 19, 600, "#6b3350"); D.text(g, "now", W - 36, 312, 17, 450, "#6b3350", "right"); D.text(g, "At your gate.", 34, 358, 31, 720, "#2a0620"); D.text(g, "Where are the 450", 34, 392, 22, 500, "#2a0620"); D.text(g, "bearings?", 34, 420, 22, 500, "#2a0620"); g.restore(); }
    } else {
      D.text(g, { in: "Delivery in", bin: "Bin B2", out: "Going out", told: "Ball bearing 6204" }[s.v], 28, 70, s.v === "told" ? 29 : 36, 740, on); D.text(g, { in: "Demo Bearings, invoice 1187", bin: "Ball bearing 6204", out: "Ball bearing 6204", told: "Bin B2" }[s.v], 28, 100, 20, 500, on);
      D.text(g, { in: "+200", bin: String(s.n), out: "−" + s.q, told: String(s.n) }[s.v], 22, 330, s.v === "in" ? 158 : 184, 780, on, "left", "condensed"); D.text(g, { in: "Ball bearing 6204", bin: "in the bin now", out: "to the line", told: "in the store room" }[s.v], 28, 372, 25, 600, on);
      if (s.v === "told") { [["11:20", "Out " + s.q + ", line 2"], ["10:10", "In 200, lot 5"]].forEach(function (q, i) { var y = 446 + i * 74; D.box(g, 20, y, W - 40, 62, 5, i ? "#ff2e88" : "#e3112c"); D.text(g, q[0], 36, y + 39, 21, 600, i ? INK : "#fff"); D.text(g, q[1], 108, y + 39, 23, 680, i ? INK : "#fff"); }); }
      else { D.box(g, 20, H - 150, W - 40, 86, 6, s.v === "in" ? INK : "#fff"); D.text(g, { in: s.k ? "Saved. Label printed" : "Save and print label", bin: "Scan or search", out: s.k ? s.n + " left" : "Confirm" }[s.v], W / 2, H - 96, 27, 700, s.v === "in" ? "#fff" : col, "center"); }
    } g.restore();
  }
  function calendar(g, W, H, s) {
    var d = new Date(s.d), k = W / 300; g.save(); g.scale(k, k); H /= k; W = 300; g.fillStyle = "#effff5"; g.fillRect(0, 0, W, H); g.fillStyle = "#e3112c"; g.fillRect(0, 0, W, 92); D.text(g, d.toLocaleDateString("en-IN", { weekday: "long" }), W / 2, 62, 44, 650, "#fff", "center"); D.text(g, String(d.getDate()), W / 2, 300, 230, 800, "#04261b", "center", "condensed"); D.text(g, d.toLocaleDateString("en-IN", { month: "long" }), W / 2, 372, 40, 600, "#04261b", "center"); g.fillStyle = "#b6e6c9"; g.fillRect(0, H - 14, W, 3); g.fillRect(0, H - 6, W, 3); g.restore();
  }

  var story = NightStory({
    look: { phone: phone, calendar: calendar, paper: "register.webp" },
    stops: [{ c: "green", wide: true }, { c: "ink" }, { c: "pink" }, { c: "violet" }, { c: "red" }, { c: "green" }, { c: "pale", wide: true }, { c: "ink", wide: true }],
    clock: [[0, 930], [.9, 932], [1.1, 932], [1.72, 2050], [2.4, 2051], [3, 2055], [3.7, 2120], [4.4, 2121], [5, 2121], [6, 2370], [6.9, 2610]],
    cams: function () { return [
      { e: [7.9, -6.4, 4.15], a: [2.02, 1.62, .98], f: 33.8, s: .40, r: 1.13 },
      { e: [3.22, 1.78, 1.42], a: [3.05, 2.66, .78], f: 30, s: .42, r: .80 },
      { e: [3.50, 1.45, 1.50], a: [3.62, 2.80, .86], f: 36, s: .42, r: 1.0 },
      { e: [2.56, .46, 1.72], a: [1.40, 2.95, 1.15], f: 41, s: .40, r: 1.05 },
      { e: [B2[0] + .50, 1.70, 1.60], a: [B2[0] - .10, 2.85, 1.14], f: 33, s: .40, r: .92 },
      { e: [2.36, 1.95, 1.02], a: [2.605, 2.62, .866], f: 28, s: .42, r: .66 },
      { e: [7.6, -6.1, 3.8], a: [1.98, 1.62, .97], f: 35, s: .39, r: 1.15 },
      { e: [7.7, -6.5, 4.3], a: [1.98, 1.58, .98], f: 33.8, s: .40, r: 1.13 }]; },
    scene: scene, air: function (r) { return r < 1.2 || r > 1.7 && r < 6.6; },
    tags: function (r) {
      var first = 1 - soft(r, .22, .36), sold = r > 3.9, each = soft(r, 2.62, 2.78) * (1 - soft(r, 3.12, 3.26));
      return [{ o: first, at: [3.05, 2.66, .80], n: book }, { o: Math.max(first, soft(r, 3.5, 3.62) * (1 - soft(r, 4.2, 4.34))), at: [B2[0], 2.72, 1.24], n: r < 2 ? rack : sold ? BOOK - out : BOOK, sold: sold }].concat(BINS.map(function (n, i) { return { o: soft(each, i * .09, i * .09 + .3), at: [.7735 + i * .193, 2.73, 1.215], n: n.toLocaleString("en-IN") }; }));
    },
    now: function (n, light, h) {
      var m = n.getHours() * 60 + n.getMinutes(), s = scene(light ? 5.2 : 7, light ? 2121 : 2610); s.calendar = { d: +n }; s.box = false; s.move = null; s.label = 0; s.phone = { v: "told", q: 90, n: 410, t: K.hour(m) }; return s;
    }
  });
  if (story) { all("[data-take]").forEach(function (b) { b.addEventListener("click", function () { take(+b.getAttribute("data-take")); }); }); }
})();
