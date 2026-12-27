/* The 3D factory behind the demo: a model you move through the way a seat map works, floor -> rack -> bin.
   It knows nothing about stock rules; app.js tells it what to show. Draws only while something moves. */
(function () {
  "use strict";
  var W = 1.14, H = 1.0, FLOOR = .42, RACKS = { A: -3.8, B: 0, C: 3.8 }, RW = 3 * W + .12;
  function slot(it) { var i = it.n - 1; return { x: RACKS[it.r] + (i % 3 - 1) * W, y: FLOOR + (2 - Math.floor(i / 3)) * H, z: 0 }; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  function make(canvas, items, hooks) {
    var T = window.THREE, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, V = function (x, y, z) { return new T.Vector3(x, y, z); };
    var gl = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "low-power" });
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02;
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 90), DAY = new T.Color("#d5e9f5"), NIGHT = new T.Color("#141c3d");
    scene.background = DAY.clone();

    function mat(c, rough, metal) { return new T.MeshStandardMaterial({ color: c, roughness: rough == null ? .8 : rough, metalness: metal || 0 }); }
    function add(geo, m, x, y, z, parent) { var b = new T.Mesh(geo, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; (parent || scene).add(b); return b; }
    function box(w, h, d, m, x, y, z, parent) { return add(new T.BoxGeometry(w, h, d), m, x, y, z, parent); }
    function group(x, z, ry) { var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; scene.add(g); return g; }
    function tex(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
    function sign(txt, w, h, bg, fg) { return new T.MeshStandardMaterial({ roughness: .6, map: tex(256, Math.round(256 * h / w), function (g, a, b) { g.fillStyle = bg; g.fillRect(0, 0, a, b); g.fillStyle = fg; g.font = "700 " + b * .62 + "px Roboto,Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, a / 2, b * .54); }) }); }

    /* ---- building, cut open towards the viewer ---- */
    var white = mat("#f7fafc", .9), indigo = mat("#2b3a86", .55, .1), sky = mat("#a9d9f2", .6), steel = mat("#c3ccd6", .4, .5), dark = mat("#2a3040", .6, .1), carton = mat("#dcc7a6", .95), tape = mat("#f0e4cf", .8), wood = mat("#e3d3b8", .85);
    box(13.4, .3, 12, mat("#e9eff3", .9), 0, -.15, 4.7); box(13.8, .16, 12.4, indigo, 0, -.38, 4.7);
    box(13.4, 3.9, .16, white, 0, 1.95, -1.22); box(13.4, 1.2, .03, sky, 0, .6, -1.12);
    box(.16, 3.9, 12, white, -6.62, 1.95, 4.7); box(.03, 1.2, 11.8, sky, -6.52, .6, 4.75);
    var glass = new T.MeshBasicMaterial({ color: "#eefaff" });
    [2.2, 5.2, 8.2].forEach(function (z) { box(.04, 1.35, 1.9, indigo, -6.52, 2.45, z); var p = new T.Mesh(new T.PlaneGeometry(1.72, 1.17), glass); p.rotation.y = Math.PI / 2; p.position.set(-6.48, 2.45, z); scene.add(p); box(.05, 1.2, .05, indigo, -6.47, 2.45, z); });
    // Painted floor: walking aisle and the two work areas
    function paint(w, d, c, x, z) { var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ color: c, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .006, z); m.receiveShadow = true; scene.add(m); }
    paint(12.9, 1.9, "#9fd3ee", 0, 2.4); paint(7.4, 4.6, "#cfdbe4", -2.6, 8.1); paint(3.2, 6.2, "#b3c0cc", 4.6, 7.55);
    for (var hz = 0; hz < 7; hz++) paint(.22, .5, "#ffffff", 3.25 + hz * .45, 4.75);
    // Finished goods waiting on pallets by the gate
    [[2.05, 5], [2.05, 6.6], [2.05, 8.2]].forEach(function (p, i) { box(1.15, .12, 1.15, wood, p[0], .07, p[1]); for (var c = 0; c < 4 + i * 2; c++) { var b = box(.5, .4, .5, carton, p[0] - .27 + (c % 2) * .54, .34 + Math.floor(c / 4) * .41, p[1] - .27 + (Math.floor(c / 2) % 2) * .54); box(.07, .005, .505, tape, 0, .2, 0, b); } });
    [-2.9, 3].forEach(function (d) { paint(.08, 6.2, "#ffffff", 4.6 + (d < 0 ? -1.5 : 1.5), 7.55); });

    /* ---- racks ---- */
    function rack(k) {
      var g = group(RACKS[k], 0);
      [-1, 1].forEach(function (s) { [-.42, .42].forEach(function (d) { box(.07, 3.5, .07, indigo, s * RW / 2, 1.75, d, g); }); });
      for (var r = 0; r < 4; r++) { var y = r === 3 ? 3.42 : FLOOR + r * H; box(RW, .035, .9, steel, 0, y - .02, 0, g); box(RW, .09, .035, white, 0, y - .05, .45, g); }
      var p = new T.Mesh(new T.PlaneGeometry(1.2, .34), sign("RACK " + k, 1.2, .34, "#2b3a86", "#ffffff")); p.position.set(0, 3.68, .47); g.add(p); box(1.24, .38, .03, indigo, 0, 3.68, .445, g);
    }
    Object.keys(RACKS).forEach(rack);

    /* ---- storekeeper's desk and the paper register ---- */
    var desk = group(-4.7, 4.1, .25); box(1.7, .07, .85, wood, 0, .84, 0, desk); [[-.78, -.36], [.78, -.36], [-.78, .36], [.78, .36]].forEach(function (p) { box(.06, .82, .06, indigo, p[0], .41, p[1], desk); });
    var page = document.createElement("canvas"); page.width = 640; page.height = 420; var pageTex = new T.CanvasTexture(page); pageTex.colorSpace = T.SRGBColorSpace; pageTex.anisotropy = 8;
    var book = new T.Group(); book.position.set(0, .885, .04); desk.add(book); box(.98, .03, .66, indigo, 0, 0, 0, book);
    var sheet = new T.Mesh(new T.PlaneGeometry(.94, .62), new T.MeshStandardMaterial({ map: pageTex, roughness: .9 })); sheet.rotation.x = -Math.PI / 2; sheet.position.y = .018; sheet.receiveShadow = true; book.add(sheet);
    var pen = add(new T.CylinderGeometry(.012, .012, .3, 8), indigo, .62, .03, .05, book); pen.rotation.set(Math.PI / 2, 0, .5);
    function register(n) {
      var g = page.getContext("2d"); g.fillStyle = "#fffdf5"; g.fillRect(0, 0, 640, 420); g.strokeStyle = "#bcd3ea"; g.lineWidth = 2; for (var y = 88; y < 420; y += 58) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
      g.strokeStyle = "#e79a9a"; g.beginPath(); g.moveTo(430, 0); g.lineTo(430, 420); g.stroke(); g.fillStyle = "#23306b"; g.font = "600 50px Caveat,cursive";
      [["Stock register", ""], ["Bearing 6204", n], ["Bolt M8", "120"], ["Oil seal", "130"], ["Spring 40", "640"], ["Gasket 40", "260"]].forEach(function (r, i) { g.fillText(r[0], 26, 74 + i * 58); g.fillText(r[1], 470, 74 + i * 58); }); pageTex.needsUpdate = true; ask();
    }

    /* ---- people ---- */
    var skin = mat("#a9714b", .8), cap = mat("#f3f7fa", .5);
    function person(x, z, ry, shirt) { var g = group(x, z, ry); [-.1, .1].forEach(function (s) { add(new T.CapsuleGeometry(.085, .5, 4, 10), dark, s, .36, 0, g); }); add(new T.CapsuleGeometry(.2, .42, 5, 14), shirt, 0, 1, 0, g); [-.27, .27].forEach(function (s) { var a = add(new T.CapsuleGeometry(.06, .42, 4, 8), shirt, s, 1, .08, g); a.rotation.x = -.5; }); add(new T.SphereGeometry(.15, 18, 14), skin, 0, 1.5, 0, g); var c = add(new T.SphereGeometry(.17, 18, 10, 0, 6.3, 0, 1.45), cap, 0, 1.54, 0, g); c.rotation.x = .12; box(.2, .02, .14, cap, 0, 1.56, .18, g); return g; }
    person(-5.35, 3.5, 1.1, sky); person(-4.3, 7, 2.7, indigo); person(.75, 8.5, -2.4, indigo);

    /* ---- production: three presses with a signal lamp each ---- */
    var rams = [], lampOn = new T.MeshBasicMaterial({ color: "#3ecf8e" });
    [-4.9, -2.5, -.1].forEach(function (x, i) {
      var g = group(x, 8.1); box(1.25, .85, 1.05, indigo, 0, .43, 0, g); box(1.05, .1, .85, steel, 0, .9, 0, g);
      [-.46, .46].forEach(function (s) { box(.14, 1.35, .3, white, s, 1.6, -.2, g); }); box(1.2, .5, .75, sky, 0, 2.4, -.1, g);
      var r = new T.Group(); r.position.set(0, 1.62, -.08); g.add(r); box(.55, .34, .45, steel, 0, 0, 0, r); add(new T.CylinderGeometry(.07, .07, .6, 14), steel, 0, .4, 0, r); r.userData.p = i * 1.7; rams.push(r);
      add(new T.CylinderGeometry(.05, .05, .2, 12), lampOn, .45, 2.75, -.1, g);
    });

    /* ---- truck at the gate, trolley in the aisle ---- */
    var bay = group(4.6, 16), truck = new T.Group(), tyre = mat("#23262e", .9); box(1.9, 1.75, 3.1, white, 0, 1.45, .35, truck); box(1.92, .5, 3.12, sky, 0, 1, .35, truck); box(1.75, 1.25, 1.1, indigo, 0, 1.08, -1.85, truck); box(1.5, .5, .04, dark, 0, 1.38, -2.41, truck); box(1.8, .16, 4.2, dark, 0, .5, -.2, truck);
    [-.85, .85].forEach(function (x) { [-1.75, .3, 1.35].forEach(function (z) { var w = add(new T.CylinderGeometry(.34, .34, .26, 22), tyre, x, .34, z, truck); w.rotation.z = Math.PI / 2; }); });
    truck.rotation.y = Math.PI; bay.add(truck); var trolley = group(-3.8, 2.4), helper = person(0, 0, 0, sky); helper.position.set(0, 0, -.95); trolley.add(helper);
    box(1, .06, .72, indigo, 0, .26, .1, trolley); [-.42, .42].forEach(function (x) { box(.05, .8, .05, indigo, x, .66, -.24, trolley); [-.16, .36].forEach(function (z) { var w = add(new T.CylinderGeometry(.1, .1, .07, 14), tyre, x, .11, z, trolley); w.rotation.z = Math.PI / 2; }); }); box(.88, .05, .05, indigo, 0, 1.06, -.24, trolley);
    var load = new T.Group(); trolley.add(load); [-.24, .24].forEach(function (x, i) { var b = box(.42, .34 + i * .06, .5, carton, x, .47 + i * .03, .14, load); box(.06, .005, .51, tape, 0, .175 + i * .03, 0, b); }); load.visible = false;

    /* ---- light ---- */
    var hemi = new T.HemisphereLight("#ffffff", "#a9bccb", 1.5); scene.add(hemi);
    var sun = new T.DirectionalLight("#fff8ec", 2.3); sun.position.set(7, 12, 13); sun.target.position.set(0, 0, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .025; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 2, far: 32 }); scene.add(sun, sun.target);
    var lamp = new T.PointLight("#e8f3ff", 0, 16, 1.3); lamp.position.set(0, 5.2, 3); scene.add(lamp);

    /* ---- parts ---- */
    function ring(o, i, h) { return new T.LatheGeometry([[i, -h / 2], [o, -h / 2], [o, h / 2], [i, h / 2], [i, -h / 2]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 20); }
    function nut(r, hole, h) { var s = new T.Shape(); for (var i = 0; i < 6; i++) s[i ? "lineTo" : "moveTo"](Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r); if (hole) { var p = new T.Path(); p.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(p); } var g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -h / 2); g.rotateX(Math.PI / 2); return g; }
    function coil() { var p = []; for (var i = 0; i <= 50; i++) { var a = i / 50 * Math.PI * 10; p.push(V(Math.cos(a) * .055, (i / 50 - .5) * .2, Math.sin(a) * .055)); } return new T.TubeGeometry(new T.CatmullRomCurve3(p), 70, .011, 5); }
    var shaft = new T.CylinderGeometry(.026, .026, .2, 10); shaft.translate(0, -.12, 0); var pin = new T.CylinderGeometry(.035, .035, .26, 12);
    var metal = mat("#dfe4ea", .3, .6), rubber = mat("#2b2e37", .6), brass = mat("#dcb765", .35, .6), copper = mat("#d59a78", .4, .55), zinc = mat("#c9cbb8", .35, .55), red = mat("#6d8f86", .85);
    var KIND = { bearing: [[ring(.125, .095, .07), metal], [ring(.096, .068, .05), rubber], [ring(.069, .045, .07), metal]], bolt: [[nut(.052, 0, .045), zinc], [shaft, zinc]], nut: [[nut(.07, .036, .055), zinc]], seal: [[ring(.125, .085, .045), rubber], [ring(.086, .07, .03), copper]], gasket: [[ring(.14, .088, .014), red]], spring: [[coil(), metal]], bush: [[ring(.066, .044, .13), brass]], washer: [[ring(.095, .045, .014), metal]], pin: [[pin, metal]], box: [[new T.BoxGeometry(.2, .13, .15), carton]] };
    var MAX = 48;

    /* ---- bins: one per "seat" ---- */
    var OK = new T.Color("#8fcdec"), LOW = new T.Color("#ef6a6a"), EMPTY = new T.Color("#eef3f6"), side = new T.Shape(), bins = {}, hits = [];
    [[-.36, 0], [.34, 0], [.37, .27], [.12, .5], [-.36, .5]].forEach(function (p, i) { side[i ? "lineTo" : "moveTo"](p[0], p[1]); });
    var sideGeo = new T.ExtrudeGeometry(side, { depth: .025, bevelEnabled: false }); sideGeo.rotateY(-Math.PI / 2);
    items.forEach(function (it, i) {
      var s = slot(it), g = new T.Group(), m = mat("#8fcdec", .45), w = .98; g.position.set(s.x, s.y, s.z); scene.add(g);
      box(w, .025, .72, m, 0, .013, 0, g); box(w, .5, .025, m, 0, .25, -.35, g); box(w, .28, .03, m, 0, .14, .36, g); box(w, .03, .05, m, 0, .285, .37, g);
      [-w / 2 + .025, w / 2].forEach(function (x) { add(sideGeo, m, x, 0, 0, g); });
      var lab = new T.Mesh(new T.PlaneGeometry(.66, .235), new T.MeshBasicMaterial({ color: "#fff", toneMapped: false })); lab.position.set(0, .14, .3765); g.add(lab);
      var hit = new T.Mesh(new T.BoxGeometry(1.1, .8, .9), new T.MeshBasicMaterial({ visible: false })); hit.position.set(0, .4, 0); hit.userData.i = i; g.add(hit); hits.push(hit);
      var rnd = rng(100 + i * 37), M = [], flat = { gasket: .02, washer: .02, seal: .05, bearing: .07 }[it.kind] || .085, e = new T.Euler(), q = new T.Quaternion(), wild = /bolt|spring|pin/.test(it.kind) ? 3 : .7;
      for (var n = 0; n < MAX; n++) { var k = n % 12; e.set((rnd() - .5) * wild, rnd() * 6.3, (rnd() - .5) * wild); M.push(new T.Matrix4().compose(V(-.36 + (k % 4) * .24 + (rnd() - .5) * .07, .08 + Math.floor(n / 12) * Math.max(flat, .07) + rnd() * .02, -.2 + Math.floor(k / 4) * .2 + (rnd() - .5) * .06), q.setFromEuler(e).clone(), V(1, 1, 1))); }
      var parts = KIND[it.kind].map(function (p) { var im = new T.InstancedMesh(p[0], p[1], MAX); im.receiveShadow = true; im.frustumCulled = false; M.forEach(function (x, j) { im.setMatrixAt(j, x); }); im.count = 0; g.add(im); return im; });
      bins[it.id] = { m: m, lab: lab, parts: parts, s: s, shown: 0, hit: hit };
    });

    /* ---- camera and drawing ---- */
    var raf = 0, tw = [], at = null, size = { w: 1, h: 1, inset: 0 }, cur = { l: V(0, 0, 0), az: 0, el: .6, w: 10, h: 8 }, orbit = { x: 0, y: 0 }, where = { lvl: "floor" }, aliveTill = 0, running = true, still = false;
    function ask() { if (!raf && !still) raf = requestAnimationFrame(tick); }
    function tick(t) {
      raf = 0; var ended = [];
      tw = tw.filter(function (a) { if (a.dead) return false; if (a.t0 == null) a.t0 = t; var k = Math.min(1, (t - a.t0) / a.ms); a.fn(a.line ? k : k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); if (k === 1 && a.done) ended.push(a.done); return k < 1; });
      ended.forEach(function (f) { f(); }); // after the filter, so a move started here is kept
      var alive = !calm && where.lvl === "floor" && t < aliveTill && !document.hidden;
      if (alive && running) rams.forEach(function (r) { r.position.y = 1.62 - Math.max(0, Math.sin(t / 330 + r.userData.p)) * .4; });
      draw(); if (tw.length || alive) raf = requestAnimationFrame(tick);
    }
    function draw() {
      var eff = Math.max(120, size.h - size.inset), half = Math.tan(cam.fov * Math.PI / 360), a = size.w / eff, near = where.lvl === "floor" ? 1 : where.lvl === "rack" ? .6 : .22;
      cam.aspect = a; cam.setViewOffset(size.w, eff, 0, 0, size.w, size.h);
      var d = Math.max(cur.h / 2 / half, cur.w / 2 / half / a), az = cur.az + orbit.x * near * .75, el = Math.max(.06, Math.min(1.35, cur.el + orbit.y * near * .45));
      cam.position.set(cur.l.x + Math.sin(az) * Math.cos(el) * d, cur.l.y + Math.sin(el) * d, cur.l.z + Math.cos(az) * Math.cos(el) * d); cam.lookAt(cur.l); gl.render(scene, cam); hooks.moved && hooks.moved();
    }
    function tween(ms, fn, done, line) { if (calm || document.hidden) { fn(1); done && done(); ask(); return {}; } var a = { ms: ms, fn: fn, done: done, line: line }; tw.push(a); ask(); return a; }
    function pose(p) {
      if (p.lvl === "rack") return { l: V(RACKS[p.r], 2.08, .2), az: .08, el: .12, w: RW + .4, h: 4.15 };
      if (p.lvl === "bin") { var s = bins[p.id].s; return { l: V(s.x, s.y + .15, .37), az: .04, el: .26, w: 1.12, h: .78 }; }
      if (p.lvl === "desk") return { l: V(-4.7, .95, 4.1), az: .28, el: .95, w: 1.45, h: 1.05 };
      if (p.lvl === "work") return { l: V(-2.6, 1, 4.9), az: .3, el: .5, w: 7.2, h: 6 };
      if (p.lvl === "gate") return { l: V(3.5, .9, 6), az: -.3, el: .5, w: 8.6, h: 7.2 };
      return { l: V(-.1, 1.1, 4.3), az: .42, el: .62, w: 14.8, h: 11.6 };
    }
    var move = null;
    function go(p, ms, done) {
      where = p; wake(); hooks.level && hooks.level(); if (move) move.dead = true; if (p.lvl !== "floor") { orbit.x *= .3; orbit.y *= .3; }
      var a = { l: cur.l.clone(), az: cur.az, el: cur.el, w: cur.w, h: cur.h }, b = pose(p), ox = orbit.x, oy = orbit.y;
      move = tween(ms || 1100, function (k) { cur.l.lerpVectors(a.l, b.l, k); ["az", "el", "w", "h"].forEach(function (n) { cur[n] = a[n] + (b[n] - a[n]) * k; }); orbit.x = ox * (1 - k); orbit.y = oy * (1 - k); }, done);
    }
    function wake() { aliveTill = performance.now() + 25000; ask(); }
    function shade() { gl.shadowMap.needsUpdate = true; }
    function travel(o, pts, ms, done) { // walk along the points, facing the way it goes
      var L = [0]; for (var i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); var all = L[L.length - 1];
      return tween(ms, function (k) { var d = k * all, i = 1; while (i < L.length - 1 && L[i] < d) i++; var u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i]; o.position.x = a[0] + (b[0] - a[0]) * u; o.position.z = a[1] + (b[1] - a[1]) * u; if (o === trolley) { var want = Math.atan2(b[0] - a[0], b[1] - a[1]), df = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += df * (k === 1 ? 1 : .22); } shade(); }, done, o === trolley);
    }
    function resize() { var r = canvas.parentNode.getBoundingClientRect(); if (!r.width || !r.height) return; size.w = r.width; size.h = r.height; gl.setSize(r.width, r.height, false); ask(); }

    var down = null, ray = new T.Raycaster();
    canvas.addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY, ox: orbit.x, oy: orbit.y, far: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} wake(); });
    canvas.addEventListener("pointermove", function (e) {
      if (!down) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; down.far = Math.max(down.far, Math.hypot(dx, dy)); if (down.far < 7) return;
      orbit.x = Math.max(-1, Math.min(1, down.ox - dx / size.w * 2)); orbit.y = Math.max(-1, Math.min(1, down.oy + dy / size.h * 2)); ask();
    });
    canvas.addEventListener("pointerup", function (e) {
      var d = down; down = null; if (!d || d.far >= 7) return; var r = canvas.getBoundingClientRect(), eff = Math.max(120, size.h - size.inset);
      ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); void eff;
      var h = ray.intersectObjects(hits)[0]; if (h) hooks.pick(items[h.object.userData.i]);
    });
    canvas.addEventListener("pointercancel", function () { down = null; });
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); hooks.lost && hooks.lost(); });

    Object.assign(cur, pose(where)); register("500"); shade(); resize();
    function xy(x, y, z) { var v = V(x, y, z).project(cam); return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h, on: v.z < 1 }; }
    return {
      go: go, where: function () { return where; }, resize: resize, register: register,
      inset: function (px) { var a = size.inset; if (Math.abs(a - px) < 1) return; if (at) at.dead = true; at = tween(450, function (k) { size.inset = a + (px - a) * k; }); },
      setQty: function (it, low, jump) {
        var b = bins[it.id], n = it.qty <= 0 ? 0 : Math.max(1, Math.min(MAX, Math.round(it.qty / it.full * MAX))), from = b.shown; b.m.color.copy(it.empty ? EMPTY : low ? LOW : OK);
        function put(v) { b.parts.forEach(function (p) { p.count = v; }); b.shown = v; } if (from === n || jump) { put(n); ask(); } else tween(700, function (k) { put(Math.round(from + (n - from) * k)); });
      },
      setLabel: function (it, cv) { var t = new T.CanvasTexture(cv), m = bins[it.id].lab.material; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (m.map) m.map.dispose(); m.map = t; m.needsUpdate = true; ask(); },
      running: function (on) { running = on; lampOn.color.set(on ? "#3ecf8e" : "#ef4b4b"); wake(); },
      toLine: function (it, done) { load.visible = true; var x = slot(it).x; travel(trolley, [[x, 1.7], [x, 2.6], [-1.3, 2.9], [-1.3, 5.9]], 3000, function () { load.visible = false; shade(); ask(); done && done(); }); },
      toRack: function (it, done) { load.visible = true; var x = slot(it).x; travel(trolley, [[3.4, 5], [3.2, 2.9], [x, 2.6], [x, 1.75]], 3000, function () { load.visible = false; shade(); ask(); done && done(); }); },
      truck: function (here, done) { if (here === truck.userData.here) { done && done(); return; } truck.userData.here = here; travel(bay, here ? [[4.6, 16], [4.6, 7.6]] : [[4.6, 7.6], [4.6, 17]], here ? 1900 : 1500, done); },
      dusk: function (on) {
        var h0 = hemi.intensity, s0 = sun.intensity, l0 = lamp.intensity, bg = scene.background.clone(), g0 = glass.color.clone(), G = new T.Color(on ? "#33448c" : "#eefaff"), to = on ? NIGHT : DAY;
        tween(1400, function (k) { hemi.intensity = h0 + ((on ? .55 : 1.5) - h0) * k; sun.intensity = s0 + ((on ? .25 : 2.3) - s0) * k; lamp.intensity = l0 + ((on ? 42 : 0) - l0) * k; scene.background.lerpColors(bg, to, k); glass.color.lerpColors(g0, G, k); });
      },
      spot: function (k) { return k.id != null ? (function (s) { return xy(s.x, s.y + .66, .38); })(bins[k.id].s) : k.r ? xy(RACKS[k.r], 3.72, .5) : k.at ? xy(k.at[0], k.at[1], k.at[2]) : null; },
      still: function (v) { still = v; if (!v) ask(); else draw(); }
    };
  }
  window.Room = { make: make };
})();
