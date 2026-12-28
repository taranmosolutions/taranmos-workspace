/* The store's world: one order, from 11:46 at night to 10:15 in the morning. */
(function () {
  "use strict";
  if (!window.NightStory) return; var K = NightStory.kit, $ = K.$, all = K.all, ramp = K.ramp, soft = K.soft, mix = K.mix, mix3 = K.mix3, times = K.times, lin = K.lin, put = K.put;

  /* ---------- the order: the visitor may pick the cloth ---------- */
  var CLOTH = { ajrakh: { n: "Ajrakh dupatta", p: 1290, from: 12, shelf: "B2", x: .865 }, buti: { n: "Buti-print kurta", p: 1850, from: 7, shelf: "B3", x: 1.257 }, jaal: { n: "Jaal-print stole", p: 990, from: 4, shelf: "C1", x: 1.649 } }, WORDS = { 12: "Twelve", 11: "eleven", 7: "Seven", 6: "six", 4: "Four", 3: "three" }, pick = "ajrakh";
  function choose(k) {
    pick = k; var c = CLOTH[k]; put("item", c.n); put("price", "₹" + c.p.toLocaleString("en-IN")); put("had", WORDS[c.from]); put("left", WORDS[c.from - 1]); put("shelf", c.shelf); all(".cloth").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cloth") === k)); }); if (story) story.wake();
  }

  /* ---------- lamps and glows ---------- */
  var C = { night: lin("#a06bff", 1.15), day: lin("#ffeaf3", 1.04), moon: lin("#d3a8ff", 1), phone: lin("#ff6db4", 1.2), chat: lin("#8dffbd", 1.1), strips: lin("#c79dff", 1.25), tube: lin("#ffe6f0", 1.5), laptop: lin("#ff9aa2", 1), sun: lin("#fff3e4", 2.3), sky: lin("#ffd6e8", 4.5) }, DOOR = 2.16, PLUM = K.rgb("#2a0620");
  var HUE = { off: [.42, .32, .42], bar: [.86, .70, 1], tube: [1, .72, .86], strip: [.62, .35, 1], phone: [1, .22, .55], chat: [.2, 1, .5], laptop: [1, .3, .36], beam: [1, .90, .94] };
  function flicker(r) { return r < 2.40 ? 0 : r < 2.425 ? .7 : r < 2.455 ? 0 : r < 2.475 ? .9 : r < 2.51 ? .12 : 1; }
  var today = new Date(), DAY = today.toLocaleDateString("en-IN", { weekday: "long" });

  function scene(r, m) {
    var c = CLOTH[pick], gate = DOOR * soft(r, 4.40, 4.86), open = gate / DOOR, off = 1 - soft(r, 3.22, 3.42), shelf = [ramp(r, 1.72, 1.78), ramp(r, 1.56, 1.62), ramp(r, 1.26, 1.34), ramp(r, 1.64, 1.70)].map(function (v) { return v * off; }), tube = flicker(r) * (r < 3.30 ? 1 : 0), wakeUp = soft(r, 2.5, 2.62), late = 1 - soft(r, 4.12, 4.32), eyes = soft(r, .15, .7), chat = ramp(r, 3.5, 4.02) * late, alert = soft(r, .55, .72), dawn = soft(r, 4.10, 4.80), lamp = 1 - Math.max(.35 * tube, .3 * shelf[2]), day = r > 4.4, go = soft(r, 6.22, 6.86), d = new Date(today); if (m >= 1440) d.setDate(d.getDate() + 1);
    var glow = (.9 + 2.7 * alert) * late * (1 - .6 * tube); return {
      shelves: shelf, gate: gate, open: open, cloth: pick, box: day, move: go > 0 ? { d: [-2.34 * go, -1.94 * go, -.7605 * go * go + .52 * Math.sin(Math.PI * go) * (1 - go * .35)], rz: -58 * go, tip: -9 * Math.sin(Math.PI * go) } : null, flaps: soft(r, 5.52, 5.80), tape: ramp(r, 5.78, 5.90), stick: soft(r, 5.90, 6), label: ramp(r, 2.66, 2.98) * (r < 5.88 ? 1 : 0),
      phone: chat > 0 ? { time: "11:48", chat: chat, item: c } : { time: day ? (r < 5.5 ? "9:30" : r < 6.5 ? "9:40" : "10:15") : r < .55 ? "11:46" : "11:47", alert: day ? 0 : alert, day: day ? "Good morning" : DAY + " night", item: c }, laptop: { wake: wakeUp, row: ramp(r, 2.6, 2.74), count: r > 2.72 ? 1 : 0, day: day ? 1 : 0, item: c }, calendar: { d: +d },
      phoneOn: mix(.62, 1, Math.max(alert, day ? 1 : 0)) * (r > 4.1 && r < 4.5 ? .25 : 1), laptopOn: wakeUp * (r > 3.4 && !day ? mix(1, .32, soft(r, 3.4, 3.6)) : 1), tube: tube, phoneGlow: glow / 3.6 * .9, laptopGlow: day ? 0 : wakeUp * off, beam: open, cut: PLUM, outside: [1, .95, .97], hue: { off: HUE.off, bar: HUE.bar, tube: HUE.tube, strip: HUE.strip, phone: chat > 0 ? HUE.chat : HUE.phone, laptop: HUE.laptop, beam: HUE.beam },
      lights: { fill: mix3(times(C.night, mix(.66, .44, eyes) * lamp), C.day, dawn), moon: times(C.moon, mix(2.6, 1.75, eyes) * lamp * (1 - soft(r, 4.12, 4.5))), phone: times(chat > 0 ? C.chat : C.phone, glow), laptop: times(C.laptop, day ? .4 : 1.15 * wakeUp * mix(1, .3, 1 - off)), strips: C.strips, tube: times(C.tube, tube), sun: gate > 0 ? C.sun : [0, 0, 0], sky: times(C.sky, open) }
    };
  }

  var story = NightStory({
    look: { phone: Screens.phone, laptop: Screens.laptop, calendar: Screens.calendar },
    stops: [{ c: "pink", wide: true }, { c: "pink" }, { c: "violet" }, { c: "red" }, { c: "green" }, { c: "pale", wide: true }, { c: "ink" }, { c: "red", wide: true }],
    clock: [[0, 1426], [.55, 1427], [2.35, 1427.4], [2.6, 1428], [4.06, 1428.9], [4.86, 2010], [5.4, 2011], [6, 2020], [6.95, 2055]],
    cams: function () { var x = CLOTH[pick].x; return [
      { e: [7.9, -6.4, 4.15], a: [2.02, 1.62, .98], f: 33.8, s: .40, r: 1.13 },
      { e: [2.80, 2.02, 1.06], a: [2.625, 2.62, .868], f: 30, s: .42, r: .72 },
      { e: [x + .98, 1.28, 1.50], a: [x + .07, 2.9, 1.17], f: 35, s: .36, r: 1.02 },
      { e: [3.30, 1.52, 1.52], a: [3.60, 2.80, .87], f: 36, s: .44, r: 1.12 },
      { e: [2.36, 1.95, 1.02], a: [2.605, 2.62, .866], f: 28, s: .42, r: .66 },
      { e: [7.6, -6.1, 3.8], a: [1.98, 1.62, .97], f: 35, s: .39, r: 1.15 },
      { e: [2.20, 1.50, 1.45], a: [3.08, 2.66, .86], f: 34, s: .46, r: .98 },
      { e: [7.7, -6.5, 4.3], a: [1.98, 1.58, .98], f: 33.8, s: .40, r: 1.13 }]; },
    scene: scene, air: function (r) { return r > 4.5; },
    tags: function (r) { var c = CLOTH[pick], sold = r > 1.86; return [{ o: soft(r, 1.5, 1.62) * (1 - soft(r, 2.2, 2.34)), at: [c.x + .02, 2.75, 1.30], n: c.from - (sold ? 1 : 0), sold: sold }]; },
    now: function (n, light, h) {
      var s = scene(light ? 5.2 : h >= 18.5 && h < 22 ? 2.9 : .8, light ? 2010 : 1427); s.calendar = { d: +n }; s.box = false; s.label = 0; if (h >= 22 || h <= 8) { s.lights.fill = times(C.night, .66); s.lights.moon = times(C.moon, 2.6); }
      s.phone = { time: K.hour(n.getHours() * 60 + n.getMinutes()), alert: light ? 0 : 1, day: n.toLocaleDateString("en-IN", { weekday: "long" }), item: CLOTH[pick] }; return s;
    }
  });
  if (story) all(".cloth").forEach(function (b) { b.addEventListener("click", function () { choose(b.getAttribute("data-cloth")); story.go(1); }); });
})();
