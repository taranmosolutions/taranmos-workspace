/* The 3D store room behind the factory demo. Knows nothing about stock rules: index.html tells it what to show.
   Room.make(canvas, items, {pick, moved}) -> {setQty, setLabel, focus, home, scan, dusk, project, resize} */
(function () {
  "use strict";
  var W = 1.14, H = 1.0, COLS = 3, ROWS = 3, FLOOR = 0.42;
  function slot(rack) { // "R-B2" -> column 2, row B (A is the top shelf)
    var r = "ABC".indexOf(rack[2]), c = +rack[3] - 1;
    return { x: (c - 1) * W, y: FLOOR + (ROWS - 1 - r) * H, z: 0 };
  }
  // Small seeded random, so the parts lie the same way on every visit.
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  function make(canvas, items, hooks) {
    var T = window.THREE, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gl = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "low-power" });
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12;
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 0.1, 40);
    var DAY = new T.Color("#d9d2c4"), NIGHT = new T.Color("#11152e");
    scene.background = DAY.clone(); scene.fog = new T.Fog(DAY.clone(), 9, 20);

    function mat(c, rough, metal) { return new T.MeshStandardMaterial({ color: c, roughness: rough == null ? 0.8 : rough, metalness: metal || 0 }); }
    function box(w, h, d, m, x, y, z, parent) {
      var b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z);
      b.castShadow = b.receiveShadow = true; (parent || scene).add(b); return b;
    }
    function canvasTex(w, h, draw) {
      var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    }

    /* ---- room ---- */
    var R = rng(7);
    var floorTex = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = "#9c968b"; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 2600; i++) { g.fillStyle = "rgba(" + (R() > .5 ? "255,250,240," : "50,45,40,") + (R() * .07) + ")"; g.fillRect(R() * w, R() * h, 1 + R() * 5, 1 + R() * 3); }
      g.strokeStyle = "rgba(60,55,50,.35)"; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
    });
    floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(6, 5);
    var floor = new T.Mesh(new T.PlaneGeometry(18, 14), new T.MeshStandardMaterial({ map: floorTex, roughness: .85 }));
    floor.rotation.x = -Math.PI / 2; floor.position.z = 4; floor.receiveShadow = true; scene.add(floor);
    // Back wall: cream above, painted band below, as in most small factories.
    box(18, 6, .1, mat("#efe6d4"), 0, 3, -1.05); box(18, 1.35, .04, mat("#5f7f86"), 0, .675, -.98); box(18, .04, .05, mat("#2c3d42"), 0, 1.37, -.97);
    // Yellow safety line on the floor
    box(18, .006, .09, mat("#e2a92b"), 0, .004, 1.15);

    // Window: its light falls when the evening comes.
    var glass = new T.MeshBasicMaterial({ color: "#f6f8f4" });
    var win = new T.Group(); win.position.set(3.35, 2.75, -.94); scene.add(win);
    var pane = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), glass); pane.position.z = .02; win.add(pane);
    var frame = mat("#3c4a4e", .5, .4);
    [-.77, 0, .77].forEach(function (p) { box(.05, 1.6, .06, frame, p, 0, .04, win); box(1.6, .05, .06, frame, 0, p, .04, win); });

    /* ---- racks ---- */
    var steel = mat("#24418f", .45, .35), deck = mat("#8d97a3", .45, .55);
    var holes = canvasTex(32, 256, function (g, w, h) { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a2140"; for (var y = 10; y < h; y += 32) g.fillRect(12, y, 8, 14); });
    holes.wrapT = T.RepeatWrapping; holes.repeat.set(1, 2);
    var post = mat("#2a4aa0", .45, .3); post.map = holes;
    function rack(x, z, wide) {
      var g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
      [-1, 1].forEach(function (s) { [-.42, .42].forEach(function (d) { box(.07, 3.55, .07, post, s * wide / 2, 1.775, d, g); }); });
      for (var r = 0; r < ROWS; r++) {
        var y = FLOOR + r * H;
        box(wide, .035, .9, deck, 0, y - .02, 0, g); box(wide, .09, .035, steel, 0, y - .05, .45, g); box(wide, .09, .035, steel, 0, y - .05, -.45, g);
      }
      box(wide, .035, .9, deck, 0, 3.44, 0, g); box(wide, .09, .035, steel, 0, 3.41, .45, g);
      return g;
    }
    var width = COLS * W + .12; rack(0, 0, width);
    var carton = mat("#b98a55", .95), tape = mat("#d9b98a", .7);
    [-1, 1].forEach(function (s) {
      var X = s * (width + .22), g = rack(X, 0, width);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        var w = .5 + R() * .28, h = (r === 3 ? .3 : .42) + R() * .3, x = -1.3 + c * .87, y = r === 3 ? 3.46 : FLOOR + r * H;
        if (R() < .14) continue;
        var b = box(w, h, .62, carton, x, y + h / 2, .04, g); b.rotation.y = (R() - .5) * .16;
        box(.07, h + .004, .625, tape, 0, 0, .001, b);
      }
    });
    [-.9, .1, .95].forEach(function (x, i) { var h = .34 + .12 * i, b = box(.72, h, .62, carton, x, 3.46 + h / 2, 0); b.rotation.y = (i - 1) * .1; box(.07, h + .004, .625, tape, 0, 0, .001, b); });
    // Row boards on the rack uprights
    ["A", "B", "C"].forEach(function (l, i) {
      var t = canvasTex(64, 64, function (g) { g.fillStyle = "#f3c13a"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#14131a"; g.font = "700 46px Inter,Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(l, 32, 35); });
      var p = new T.Mesh(new T.PlaneGeometry(.17, .17), new T.MeshStandardMaterial({ map: t, roughness: .6 }));
      p.position.set(-width / 2, FLOOR + (2 - i) * H + .62, .47); scene.add(p);
    });
    // Stool-height trolley with a carton, for depth in front
    var tr = new T.Group(); tr.position.set(2.75, 0, 1.75); tr.rotation.y = -.35; scene.add(tr);
    box(1.05, .05, .7, steel, 0, .22, 0, tr); box(.04, .8, .04, steel, .5, .6, .3, tr); box(.04, .8, .04, steel, .5, .6, -.3, tr); box(.04, .04, .64, steel, .5, 1, 0, tr);
    box(.6, .42, .5, carton, -.14, .46, 0, tr); [-.4, .4].forEach(function (x) { [-.28, .28].forEach(function (z) { var w = new T.Mesh(new T.CylinderGeometry(.1, .1, .06, 18), mat("#222")); w.rotation.x = Math.PI / 2; w.position.set(x, .1, z); w.castShadow = true; tr.add(w); }); });

    /* ---- light ---- */
    var hemi = new T.HemisphereLight("#fff8ea", "#7d7466", 1.5); scene.add(hemi);
    var sun = new T.DirectionalLight("#fff0d2", 2.5); sun.position.set(3.6, 6.2, 6.2); sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4.5, bottom: -3, near: 1, far: 16 }); scene.add(sun);
    var lamp = new T.PointLight("#ffb765", 0, 9, 1.6); lamp.position.set(0, 4.1, 2.3); scene.add(lamp);

    /* ---- parts ---- */
    function ring(outer, inner, h) { return new T.LatheGeometry([[inner, -h / 2], [outer, -h / 2], [outer, h / 2], [inner, h / 2], [inner, -h / 2]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 22); }
    function hexNut(r, hole, h) {
      var s = new T.Shape(); for (var i = 0; i < 6; i++) s[i ? "lineTo" : "moveTo"](Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r);
      if (hole) { var p = new T.Path(); p.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(p); }
      var g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -h / 2); g.rotateX(Math.PI / 2); return g;
    }
    function coil() { var p = []; for (var i = 0; i <= 60; i++) { var a = i / 60 * Math.PI * 10; p.push(new T.Vector3(Math.cos(a) * .055, (i / 60 - .5) * .2, Math.sin(a) * .055)); } return new T.TubeGeometry(new T.CatmullRomCurve3(p), 90, .011, 5); }
    var shaft = new T.CylinderGeometry(.026, .026, .2, 12); shaft.translate(0, -.12, 0);
    var steelPart = mat("#c9ced4", .28, .75), dark = mat("#23252b", .55, .1), brass = mat("#c99a3b", .32, .7), copper = mat("#c8764a", .35, .65), zinc = mat("#b9b38f", .35, .65), red = mat("#8f3a2c", .85);
    var KIND = {
      bearing: [[ring(.125, .095, .07), steelPart], [ring(.096, .068, .05), dark], [ring(.069, .045, .07), steelPart]],
      bolt: [[hexNut(.052, 0, .045), zinc], [shaft, zinc]], nut: [[hexNut(.07, .036, .055), zinc]],
      seal: [[ring(.125, .085, .045), dark], [ring(.086, .07, .03), copper]], gasket: [[ring(.14, .088, .014), red]],
      spring: [[coil(), steelPart]], bush: [[ring(.066, .044, .13), brass]],
      washer: [[ring(.095, .045, .014), steelPart]], box: [[new T.BoxGeometry(.2, .13, .15), carton]]
    };
    var MAX = 60;

    /* ---- bins ---- */
    var binMat = mat("#e8891c", .5), lowMat = mat("#c4392b", .5), side = new T.Shape();
    [[-.36, 0], [.34, 0], [.37, .27], [.12, .5], [-.36, .5]].forEach(function (p, i) { side[i ? "lineTo" : "moveTo"](p[0], p[1]); });
    var sideGeo = new T.ExtrudeGeometry(side, { depth: .025, bevelEnabled: false }); sideGeo.rotateY(-Math.PI / 2);
    var bins = {}, hits = [];
    function buildBin(it, i) {
      var s = slot(it.rack), g = new T.Group(), m = binMat.clone(); g.position.set(s.x, s.y, s.z); scene.add(g);
      var w = .98;
      box(w, .025, .72, m, 0, .013, 0, g); box(w, .5, .025, m, 0, .25, -.35, g); box(w, .28, .03, m, 0, .14, .36, g); box(w, .03, .05, m, 0, .285, .37, g);
      [-w / 2 + .025, w / 2].forEach(function (x) { var q = new T.Mesh(sideGeo, m); q.position.x = x; q.castShadow = q.receiveShadow = true; g.add(q); });
      var lab = new T.Mesh(new T.PlaneGeometry(.66, .235), new T.MeshBasicMaterial({ color: "#fff", toneMapped: false })); lab.position.set(0, .14, .3765); g.add(lab);
      var hit = new T.Mesh(new T.BoxGeometry(1.08, .62, .85), new T.MeshBasicMaterial({ visible: false })); hit.position.set(0, .3, 0); hit.userData.code = it.code; g.add(hit); hits.push(hit);
      // Where each piece lies: layer by layer, slightly untidy.
      var rnd = rng(100 + i * 37), M = [], flat = { gasket: .02, washer: .02, seal: .05, bearing: .07 }[it.kind] || .085, e = new T.Euler(), q2 = new T.Quaternion();
      for (var n = 0; n < MAX; n++) {
        var L = Math.floor(n / 12), k = n % 12;
        e.set((rnd() - .5) * (it.kind === "bolt" || it.kind === "spring" ? 3 : .7), rnd() * 6.3, (rnd() - .5) * (it.kind === "bolt" || it.kind === "spring" ? 3 : .7));
        M.push(new T.Matrix4().compose(new T.Vector3(-.36 + (k % 4) * .24 + (rnd() - .5) * .07, .08 + L * Math.max(flat, .062) + rnd() * .02, -.2 + Math.floor(k / 4) * .2 + (rnd() - .5) * .06), q2.setFromEuler(e).clone(), new T.Vector3(1, 1, 1)));
      }
      var parts = KIND[it.kind].map(function (p) {
        var im = new T.InstancedMesh(p[0], p[1], MAX); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        M.forEach(function (x, j) { im.setMatrixAt(j, x); }); g.add(im); return im;
      });
      bins[it.code] = { g: g, mat: m, lab: lab, parts: parts, s: s, full: it.full, shown: 0 };
    }

    /* ---- drawing on demand: nothing runs while nothing moves ---- */
    var dirty = true, raf = 0, tw = [], look = new T.Vector3(0, 1.75, 0), base = { p: new T.Vector3(), l: new T.Vector3() }, orbit = { x: 0, y: 0 }, focused = null, size = { w: 1, h: 1 };
    function ask() { dirty = true; if (!raf) raf = requestAnimationFrame(tick); }
    function tick(t) {
      raf = 0;
      tw = tw.filter(function (a) { if (a.dead) return false; if (a.t0 == null) a.t0 = t; var k = Math.min(1, (t - a.t0) / a.ms); a.fn(k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); if (k === 1 && a.done) a.done(); return k < 1; });
      draw(); if (tw.length) raf = requestAnimationFrame(tick);
    }
    function draw() {
      var ox = orbit.x * (focused ? .15 : 1), oy = orbit.y * (focused ? .15 : 1);
      cam.position.set(base.p.x + ox * 2.1, base.p.y + oy * .9, base.p.z - Math.abs(ox) * .35);
      look.copy(base.l); cam.lookAt(look); gl.render(scene, cam); dirty = false; hooks.moved && hooks.moved();
    }
    function tween(ms, fn, done) { if (calm || document.hidden) { fn(1); done && done(); ask(); return {}; } var a = { ms: ms, fn: fn, done: done }; tw.push(a); ask(); return a; }

    function homePose() {
      var a = size.w / size.h, half = Math.tan(cam.fov * Math.PI / 360), need = Math.max(3.75 / 2 / half, (width + .3) / 2 / half / a);
      return { p: new T.Vector3(.25, 2.35, need + .75), l: new T.Vector3(0, 1.86, 0) };
    }
    function binPose(code) {
      var b = bins[code], a = size.w / size.h, half = Math.tan(cam.fov * Math.PI / 360), d = Math.max(1.02 / 2 / half / a, .8 / 2 / half);
      return { p: new T.Vector3(b.s.x + .04, b.s.y + .42, .37 + d), l: new T.Vector3(b.s.x, b.s.y + .15, .37) };
    }
    var move = null;
    function fly(to, ms, done) {
      if (move) move.dead = true;
      var p0 = base.p.clone(), l0 = base.l.clone();
      move = tween(ms, function (k) { base.p.lerpVectors(p0, to.p, k); base.l.lerpVectors(l0, to.l, k); }, done);
    }
    function setQty(code, qty, low, jump) {
      var b = bins[code], n = qty <= 0 ? 0 : Math.max(1, Math.min(MAX, Math.round(qty / b.full * MAX))), from = b.shown;
      b.mat.color.copy((low ? lowMat : binMat).color);
      function put(v) { b.parts.forEach(function (p) { p.count = v; }); b.shown = v; gl.shadowMap.needsUpdate = true; }
      if (jump) { put(n); ask(); } else tween(650, function (k) { put(Math.round(from + (n - from) * k)); });
    }
    function setLabel(code, cv) {
      var t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; var m = bins[code].lab.material; if (m.map) m.map.dispose(); m.map = t; m.needsUpdate = true; ask();
    }
    function dusk(on) {
      var h0 = hemi.intensity, s0 = sun.intensity, l0 = lamp.intensity, bg = scene.background.clone(), g0 = glass.color.clone(), G = new T.Color(on ? "#27336b" : "#f6f8f4"), to = on ? NIGHT : DAY;
      tween(1500, function (k) {
        hemi.intensity = h0 + ((on ? .3 : 1.5) - h0) * k; sun.intensity = s0 + ((on ? .12 : 2.5) - s0) * k; lamp.intensity = l0 + ((on ? 26 : 0) - l0) * k;
        scene.background.lerpColors(bg, to, k); scene.fog.color.copy(scene.background); glass.color.lerpColors(g0, G, k);
      });
    }
    function resize() {
      var r = canvas.parentNode.getBoundingClientRect(); if (!r.width || !r.height) return;
      size.w = r.width; size.h = r.height; gl.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
      if (move) move.dead = true; var p = focused ? binPose(focused) : homePose(); base.p.copy(p.p); base.l.copy(p.l); ask();
    }
    // Drag to look around, tap to pick a bin.
    var down = null, ray = new T.Raycaster();
    canvas.addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY, ox: orbit.x, oy: orbit.y, far: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener("pointermove", function (e) {
      if (!down) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; down.far = Math.max(down.far, Math.hypot(dx, dy)); if (down.far < 7) return;
      orbit.x = Math.max(-1, Math.min(1, down.ox - dx / size.w * 1.8)); orbit.y = Math.max(-.8, Math.min(1, down.oy + dy / size.h * 1.8)); ask();
    });
    canvas.addEventListener("pointerup", function (e) {
      var d = down; down = null; if (!d || d.far >= 7) return;
      var r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
      var h = ray.intersectObjects(hits)[0]; if (h) hooks.pick(h.object.userData.code);
    });
    canvas.addEventListener("pointercancel", function () { down = null; });
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); hooks.lost && hooks.lost(); });

    items.forEach(buildBin); gl.shadowMap.needsUpdate = true; resize();
    return {
      setQty: setQty, setLabel: setLabel, dusk: dusk, resize: resize,
      rename: function (from, to) { bins[to] = bins[from]; delete bins[from]; hits.forEach(function (h) { if (h.userData.code === from) h.userData.code = to; }); },
      setFull: function (code, n) { bins[code].full = n; },
      focus: function (code, done) { focused = code; fly(binPose(code), 850, done); },
      home: function () { if (!focused) return; focused = null; fly(homePose(), 800); },
      project: function (code) { var b = bins[code], v = new T.Vector3(b.s.x, b.s.y + .6, .38).project(cam); return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h }; }
    };
  }
  window.Room = { make: make };
})();
