/* The store's world: one order, from 4:12 in the afternoon to the courier at 10:15 the next morning, with one look at the night in between. */
(function () {
  "use strict";
  if (!window.NightStory) return; var K = NightStory.kit, $ = K.$, all = K.all, ramp = K.ramp, soft = K.soft, mix = K.mix, mix3 = K.mix3, times = K.times, lin = K.lin, put = K.put;

  /* ---------- the order: the visitor may pick the cloth ---------- */
  var CLOTH = { ajrakh: { n: "Ajrakh dupatta", p: 1290, from: 12, shelf: "B2", x: .865 }, buti: { n: "Buti-print kurta", p: 1850, from: 7, shelf: "B3", x: 1.257 }, jaal: { n: "Jaal-print stole", p: 990, from: 4, shelf: "C1", x: 1.649 } }, WORDS = { 12: "Twelve", 11: "eleven", 7: "Seven", 6: "six", 4: "Four", 3: "three" }, pick = "ajrakh";
  function choose(k) {
    pick = k; var c = CLOTH[k]; put("item", c.n); put("price", "₹" + c.p.toLocaleString("en-IN")); put("had", WORDS[c.from]); put("left", WORDS[c.from - 1]); put("from", c.from); put("after", c.from - 1); put("shelf", c.shelf); all(".cloth").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cloth") === k)); }); if (story) story.wake();
  }

  /* ---------- lamps and glows ---------- */
  var C = { night: lin("#ffe6c8", .95), day: lin("#fff8ec", 1.16), moon: lin("#8f9ede", 1), phone: lin("#ffdcae", 1.1), chat: lin("#dff5e4", 1), strips: lin("#ffdca8", 1.25), tube: lin("#fff1dd", 1.5), laptop: lin("#ffe9cc", 1), sun: lin("#ffe6bd", 2.1), sky: lin("#fff6e8", 4.7) }, DOOR = 2.16, OUTSIDE = [1, .945, .845], CUT = K.rgb("#d8c6a6");
  var HUE = { off: [.86, .82, .75], bar: [1, .93, .80], tube: [1, .90, .74], strip: [1, .74, .40], phone: [1, .74, .42], chat: [.55, 1, .70], laptop: [1, .84, .62], beam: [.42, .34, .22] };
  var today = new Date(), DAY = today.toLocaleDateString("en-IN", { weekday: "long" });

  /* On the first screen the room works by itself: one order after another. t is the time in seconds since the last one landed. */
  function busy(t) { return { alert: soft(t, .3, .8) * (1 - soft(t, 10.2, 10.6)), shelf: soft(t, 2.1, 2.5) * (1 - soft(t, 4.0, 4.5)), sold: t > 2.7 && t < 10.4, label: ramp(t, 4.2, 5.2) * (1 - ramp(t, 10.2, 10.5)), chat: ramp(t, 6.2, 7.6) * (1 - soft(t, 10.0, 10.4)) }; }
  var STEPS = [[.4, 2.2], [2.2, 4.2], [4.2, 6.2], [6.2, 8.6]];

  function scene(r, m) {
    var c = CLOTH[pick], near = soft(r, .5, .9) * (1 - soft(r, 4.1, 4.3)) + soft(r, 5.7, 5.95) * (1 - soft(r, 6.15, 6.5)), night = soft(r, 4.30, 4.74) * (1 - soft(r, 5.28, 5.74)), day = 1 - night, gate = DOOR * (1 - night), open = gate / DOOR, next = r > 5.3, off = 1 - soft(r, 3.22, 3.42), shelf = [ramp(r, 1.72, 1.78), ramp(r, 1.56, 1.62), ramp(r, 1.26, 1.34), ramp(r, 1.64, 1.70)].map(function (v) { return Math.max(v * off, soft(night, .55, .9)); }),
      chat = ramp(r, 3.5, 4.02) * (1 - soft(r, 4.12, 4.32)), alert = r > 4.32 ? soft(night, .8, 1) : soft(r, .55, .72), go = soft(r, 6.22, 6.86), d = new Date(today), T = r < .5 && story ? busy(story.t()) : null, leave = 1 - soft(r, .08, .36); if (m >= 1440) d.setDate(d.getDate() + 1);
    if (T) { alert = T.alert * leave; chat = T.chat * leave; shelf[2] = T.shelf * leave; }
    return {
      shelves: shelf, gate: gate, open: open, cloth: pick, box: next, move: go > 0 ? { d: [-2.34 * go, -1.94 * go, -.7605 * go * go + .52 * Math.sin(Math.PI * go) * (1 - go * .35)], rz: -58 * go, tip: -9 * Math.sin(Math.PI * go) } : null, flaps: soft(r, 5.52, 5.80), tape: ramp(r, 5.78, 5.90), stick: soft(r, 5.90, 6), label: T ? T.label * leave : ramp(r, 2.66, 2.98) * (r < 5.88 ? 1 : 0),
      phone: chat > 0 ? { time: "4:13", chat: chat, item: c } : { time: next ? (r < 6.5 ? "9:40" : "10:15") : r > 4.32 ? "11:46" : "4:12", alert: next ? 0 : alert, day: next ? "Good morning" : DAY, item: c }, laptop: { wake: 1, row: T ? soft(T.alert, .3, 1) * leave : r > 4.4 ? 1 : ramp(r, .6, .8), count: T ? (T.sold && leave ? 1 : 0) : r > 1.86 ? 1 : 0, day: next ? 1 : 0, item: c }, calendar: { d: +d },
      phoneOn: mix(.8, 1, Math.max(alert, chat)), laptopOn: 1, tube: 0, phoneGlow: night * .9, laptopGlow: night, beam: open, cut: CUT, melt: true, outside: OUTSIDE, hue: { off: HUE.off, bar: HUE.bar, tube: HUE.tube, strip: HUE.strip, phone: chat > 0 ? HUE.chat : HUE.phone, laptop: HUE.laptop, beam: HUE.beam },
      lights: { fill: mix3(C.day, times(C.night, .62), night), moon: times(C.moon, 2.2 * night), phone: times(chat > 0 ? C.chat : C.phone, mix(.5 * Math.max(alert, chat), 3.2, night)), laptop: times(C.laptop, mix(.35, 1.2, night)), strips: C.strips, tube: times(C.tube, day * mix(.22, .75, near)), sun: gate > 0 ? C.sun : [0, 0, 0], sky: times(C.sky, open) }
    };
  }

  var story = NightStory({
    look: { phone: Screens.phone, laptop: Screens.laptop, calendar: Screens.calendar },
    stops: [{ wide: true }, {}, {}, {}, {}, { wide: true }, {}, { wide: true }],
    dark: function (r) { return soft(r, 4.36, 4.62) * (1 - soft(r, 5.30, 5.54)); },
    loop: {
      long: 11.6, moves: [[.2, .9], [2.0, 2.8], [3.9, 5.3], [6.1, 7.7], [9.9, 10.7]], next: function () { var k = Object.keys(CLOTH); choose(k[(k.indexOf(pick) + 1) % k.length]); },
      bubbles: function (t) { return [[3.40, 2.80, 1.02], [CLOTH[pick].x + .02, 2.74, 1.27], [3.79, 2.80, .93], [2.605, 2.62, .93]].map(function (at, i) { return { at: at, on: t >= STEPS[i][0] && t < STEPS[i][1], done: t >= STEPS[i][1] && t < 10.4 }; }); },
      done: function (t) { return t > 10.4 ? 0 : STEPS.filter(function (q) { return t > q[0] + .5; }).length + (t > 8.6 ? 1 : 0); }
    },
    clock: [[0, 972], [1.6, 972.4], [2.6, 973], [4.06, 973.9], [4.86, 1426], [5.36, 1427], [5.9, 2020], [6.1, 2020], [6.95, 2055]],
    cams: function () { var x = CLOTH[pick].x; return [
      { e: [7.9, -6.4, 4.15], a: [2.06, 1.62, .96], f: 29.6, s: .40, r: 1.06 },
      { e: [2.80, 2.02, 1.06], a: [2.625, 2.62, .868], f: 30, s: .42, r: .72 },
      { e: [x + .98, 1.28, 1.50], a: [x + .07, 2.9, 1.17], f: 35, s: .36, r: 1.02 },
      { e: [3.30, 1.52, 1.52], a: [3.60, 2.80, .87], f: 36, s: .44, r: 1.12 },
      { e: [2.36, 1.95, 1.02], a: [2.605, 2.62, .866], f: 28, s: .42, r: .66 },
      { e: [7.6, -6.1, 3.8], a: [2.02, 1.62, .97], f: 30.6, s: .39, r: 1.08 },
      { e: [2.20, 1.50, 1.45], a: [3.08, 2.66, .86], f: 34, s: .46, r: .98 },
      { e: [7.7, -6.5, 4.3], a: [2.02, 1.58, .98], f: 29.6, s: .40, r: 1.06 }]; },
    scene: scene, air: function (r) { return r > 4.5; },
    tags: function (r) { var c = CLOTH[pick], sold = r > 1.86; return [{ o: soft(r, 1.5, 1.62) * (1 - soft(r, 2.2, 2.34)), at: [c.x + .02, 2.75, 1.30], n: c.from - (sold ? 1 : 0), sold: sold }]; },
    now: function (n, light, h) {
      var s = scene(light ? 6.9 : 5, light ? 2010 : 1427), late = h >= 18.5 && h < 22; s.calendar = { d: +n }; s.box = false; s.label = 0; s.move = null; if (late) { s.lights.tube = times(C.tube, .9); s.lights.fill = C.day; s.shelves = [0, 0, 0, 0]; }
      s.phone = { time: K.hour(n.getHours() * 60 + n.getMinutes()), alert: 1, day: n.toLocaleDateString("en-IN", { weekday: "long" }), item: CLOTH[pick] }; return s;
    }
  });
  if (story) all(".cloth").forEach(function (b) { b.addEventListener("click", function () { choose(b.getAttribute("data-cloth")); story.restart(); }); });
})();
