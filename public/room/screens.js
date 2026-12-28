/* What the phone, the laptop and the calendar show. Drawn on small canvases, in the site's own typeface.
   Every name, number and order here is made up for the example. */
(function (G) {
  "use strict";
  var F = "Anek,Arial,sans-serif", INK = "#2a0620", MID = "#874a70", PINK = "#ff2e88", VIOLET = "#6a1fd8", RED = "#e3112c", GREEN = "#0a7d40", PALE = "#fff0f6", TINT = "#ffc2dc";
  function font(g, px, w, wd) { g.font = w + " " + px + "px " + F; if ("fontStretch" in g) g.fontStretch = wd || "normal"; }
  function text(g, s, x, y, px, w, col, al, wd) { font(g, px, w, wd); g.fillStyle = col; g.textAlign = al || "left"; g.textBaseline = "alphabetic"; g.fillText(s, x, y); }
  function box(g, x, y, w, h, r, col) { g.fillStyle = col; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); }
  function wrapText(g, s, x, y, max, lh) { var line = "", n = 0; s.split(" ").forEach(function (q) { if (g.measureText(line + q).width > max && line) { g.fillText(line.trim(), x, y + n * lh); line = ""; n++; } line += q + " "; }); g.fillText(line.trim(), x, y + n * lh); return n + 1; }
  function ticks(g, x, y, s, col) { g.strokeStyle = col; g.lineWidth = s * .16; g.lineCap = g.lineJoin = "round"; [0, s * .42].forEach(function (d) { g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d + s * .26, y + s * .28); g.lineTo(x + d + s * .82, y - s * .36); g.stroke(); }); }
  var ITEM = { n: "Ajrakh dupatta", p: 1290, from: 12 }, rs = function (n) { return "₹" + n.toLocaleString("en-IN"); };
  var ease = function (k) { k = Math.max(0, Math.min(1, k)); return 1 - Math.pow(1 - k, 3); };

  /* The owner's phone. s.time "11:47", s.alert 0..1 the order slides in, s.chat 0..1 the messages go out */
  function phone(g, W, H, s) {
    var k = W / 360, it = s.item || ITEM; g.save(); g.scale(k, k); H /= k; W = 360; g.clearRect(0, 0, W, H);
    if (s.chat > 0) {
      g.fillStyle = "#efe4e9"; g.fillRect(0, 0, W, H); g.fillStyle = "#0b6b3d"; g.fillRect(0, 0, W, 104); text(g, s.time, 26, 34, 19, 600, "#fff"); box(g, 22, 52, 38, 38, 19, TINT); text(g, "R", 41, 78, 20, 700, INK, "center"); text(g, "Riya", 74, 70, 21, 650, "#fff"); text(g, "Pune", 74, 90, 15, 450, "#c4efd6");
      var m = [["Hi Riya, thank you for your order #1048 from Demo Textiles.", "11:48"], [it.n + ", " + rs(it.p) + ", paid.", "11:48"], ["We will message you here when it ships.", "11:48"]], y = 130;
      m.forEach(function (q, i) { var a = ease(s.chat * 3.4 - i); if (a <= 0) return; font(g, 21, 450); var tmp = 0, line = "", max = 232; q[0].split(" ").forEach(function (w) { if (g.measureText(line + w).width > max && line) { tmp++; line = ""; } line += w + " "; }); var h = (tmp + 1) * 27 + 40; g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 26); box(g, W - 282, y, 262, h, 14, "#c9f5d6"); g.fillStyle = "#0f2a1a"; font(g, 21, 450); g.textAlign = "left"; wrapText(g, q[0], W - 266, y + 29, max, 27); text(g, q[1], W - 62, y + h - 11, 14, 500, "#4a765c", "right"); ticks(g, W - 54, y + h - 16, 17, VIOLET); g.restore(); y += h + 12; });
    } else {
      g.fillStyle = "#c1076a"; g.fillRect(0, 0, W, H); text(g, s.time, W / 2, 190, 98, 500, "#fff", "center"); text(g, s.day || "Sunday night", W / 2, 224, 21, 500, "#ffd3e6", "center");
      var a = ease(s.alert || 0); if (a > 0) { g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -60); box(g, 16, 270, W - 32, 168, 22, PALE); box(g, 34, 290, 30, 30, 9, PINK); text(g, "D", 49, 312, 20, 750, INK, "center"); text(g, "Demo Textiles", 76, 312, 19, 600, MID); text(g, "now", W - 36, 312, 17, 450, MID, "right"); text(g, "New order #1048", 34, 354, 28, 700, INK); text(g, it.n + ", " + rs(it.p), 34, 386, 20.5, 450, INK); text(g, "Paid by UPI", 34, 415, 20.5, 650, GREEN); g.restore(); }
    } g.restore();
  }

  /* The laptop. s.wake 0..1, s.row 0..1 the new order arrives, s.count 0..1 the stock number drops, s.day 0..1 the morning totals */
  function laptop(g, W, H, s) {
    var k = W / 1000, it = s.item || ITEM; g.save(); g.scale(k, k); H /= k; W = 1000; g.fillStyle = "#12030d"; g.fillRect(0, 0, W, H); if (s.wake > 0) {
      g.globalAlpha = Math.min(1, s.wake * 1.4); g.fillStyle = PALE; g.fillRect(0, 0, W, H); g.fillStyle = INK; g.fillRect(0, 0, 208, H); text(g, "Demo Textiles", 26, 54, 25, 700, "#fff"); ["Orders", "Stock", "Parcels", "Messages", "Money"].forEach(function (n, i) { if (i === 0) box(g, 14, 86, 180, 46, 10, PINK); text(g, n, 30, 117 + i * 52, 23, i ? 450 : 700, i ? "#f0bcd6" : INK); });
      text(g, s.day > .5 ? "Yesterday" : "Orders today", 240, 62, 36, 700, INK); var tot = s.day > .5; [["Orders", tot || s.row > .5 ? "14" : "13", PINK, INK, INK], ["Taken", rs(37160 + (tot || s.row > .5 ? it.p : 0)), VIOLET, "#e4d2ff", "#fff"], ["To pack", tot || s.row > .5 ? "3" : "2", RED, "#ffd9dd", "#fff"]].forEach(function (q, i) { var x = 240 + i * 246; box(g, x, 86, 230, 104, 12, q[2]); text(g, q[0], x + 18, 116, 20, 600, q[3]); text(g, q[1], x + 18, 168, 46, 700, q[4]); });
      var rows = [["#1048", it.n, "Pune", "Label ready"], ["#1047", "Dabu cotton shirt", "Leeds", "Packed"], ["#1046", "Chikankari kurta", "Delhi", "Shipped"], ["#1045", "Jaal-print stole", "Dubai", "Shipped"], ["#1044", "Leheriya saree", "Kochi", "Delivered"]], a = ease(s.row || 0), y = 214 - (1 - a) * 62; g.save(); g.beginPath(); g.rect(240, 206, 730, H - 206); g.clip();
      rows.forEach(function (r, i) { if (i === 0) { g.globalAlpha = a; box(g, 240, y, 722, 56, 10, TINT); } text(g, r[0], 258, y + 37, 23, 650, INK); text(g, r[1], 350, y + 37, 23, 450, INK); text(g, r[2], 610, y + 37, 23, 450, MID); text(g, r[3], 944, y + 37, 22, 650, i > 1 ? GREEN : i ? VIOLET : "#c40a22", "right"); g.globalAlpha = 1; y += 62; g.fillStyle = "#f3c9dc"; if (i) g.fillRect(240, y - 3, 722, 1.5); }); g.restore();
      box(g, 240, H - 96, 722, 74, 12, VIOLET); text(g, it.n + ", in stock", 264, H - 50, 24, 500, "#e4d2ff"); text(g, String(it.from - ((s.count || 0) > .5 ? 1 : 0)), 938, H - 44, 46, 750, "#fff", "right");
    } g.restore();
  }

  /* The wall calendar shows the visitor's own date; it turns over in the morning */
  function calendar(g, W, H, s) {
    var d = new Date(s.d), k = W / 300; g.save(); g.scale(k, k); H /= k; W = 300; g.fillStyle = PALE; g.fillRect(0, 0, W, H); g.fillStyle = RED; g.fillRect(0, 0, W, 92); text(g, d.toLocaleDateString("en-IN", { weekday: "long" }), W / 2, 62, 44, 650, "#fff", "center"); text(g, String(d.getDate()), W / 2, 300, 230, 800, INK, "center", "condensed"); text(g, d.toLocaleDateString("en-IN", { month: "long" }), W / 2, 372, 40, 600, INK, "center"); g.fillStyle = "#f1b8d1"; g.fillRect(0, H - 14, W, 3); g.fillRect(0, H - 6, W, 3); g.restore();
  }
  G.Screens = { phone: phone, laptop: laptop, calendar: calendar, kit: { font: font, text: text, box: box, wrap: wrapText, ticks: ticks, ease: ease } };
})(typeof window !== "undefined" ? window : globalThis);
