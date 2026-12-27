/* The 3D factory behind the demo: a model you move through the way a seat map works, floor -> rack -> bin.
   It knows nothing about stock rules; app.js tells it what to show. Draws only while something moves.
   The scene is drawn in high range, then glow, colour grade and vignette are added in one last pass. */
(function () {
  "use strict";
  var W = 1.14, H = 1.0, FLOOR = .42, RACKS = { A: -3.8, B: 0, C: 3.8 }, RW = 3 * W + .12;
  function slot(it) { var i = it.n - 1; return { x: RACKS[it.r] + (i % 3 - 1) * W, y: FLOOR + (2 - Math.floor(i / 3)) * H, z: 0 }; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // The look: dark red and warm gold, lit by neon. Yellow means "needs you", so it is kept off full bins.
  var SLOW = 42, L = { sky: "#120609", night: "#080204", pool: "#4a1018", floor: "#8d7f7c", wall: "#451019", band: "#641320", pale: "#eadcc8", frame: "#1f1316", accent: "#96121f", gold: "#dcae3e", neonA: "#ff1c22", neonB: "#ffc85e", window: "#ffd68a", bulbs:["#ffc85e", "#ff2a2a", "#ffe7b4"], aisle: "#6b5754", zone: "#5d4b49", gate: "#453a3a", line: "#e9c25a", signBg: "#1a0a0c", signFg: "#ffd257", shirt: "#2c2529", bin: "#9c1626", low: "#ffcb2e", empty: "#3b2a2d", dome: "#1c0a0e", keyC: "#fff0d2", key:3.1, hemiA: "#ffe9d8", hemiB: "#4a1a1e", hemi:1.05, rim:1.1, fill:3.2, env:.7, bloom:.42, shade: "#4a0c1a", light: "#fff0cf", vig:.36 };

  function make(canvas, items, hooks) {
    var T = window.THREE, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, V = function (x, y, z) { return new T.Vector3(x, y, z); };
    var gl = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "low-power" });
    var ratio = Math.min(devicePixelRatio || 1, 2); gl.setPixelRatio(ratio); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 90), DAY = new T.Color(L.sky), NIGHT = new T.Color(L.night);
    scene.background = DAY.clone();

    function mat(c, rough, metal) { return new T.MeshStandardMaterial({ color: c, roughness: rough == null ? .8 : rough, metalness: metal || 0 }); }
    function add(geo, m, x, y, z, parent) { var b = new T.Mesh(geo, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; (parent || scene).add(b); return b; }
    function box(w, h, d, m, x, y, z, parent) { return add(new T.BoxGeometry(w, h, d), m, x, y, z, parent); }
    function group(x, z, ry) { var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; scene.add(g); return g; }
    function tex(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
    function sign(txt, w, h, bg, fg) { return new T.MeshStandardMaterial({ roughness: .6, map: tex(256, Math.round(256 * h / w), function (g, a, b) { g.fillStyle = bg; g.fillRect(0, 0, a, b); g.fillStyle = fg; g.font = "700 " + b * .62 + "px Roboto,Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, a / 2, b * .54); }) }); }

    // Brighter than white, so only these light sources pass the glow threshold
    function glow(c, k) { var m = new T.MeshBasicMaterial({ color: c }); m.color.multiplyScalar(k); return m; }
    function tube(w, h, d, m, x, y, z, parent) { var b = box(w, h, d, m, x, y, z, parent); b.castShadow = b.receiveShadow = false; return b; }

    /* ---- building, cut open towards the viewer ---- */
    var wall = mat(L.wall, .82), band = mat(L.band, .5, .1), pale = mat(L.pale, .55), frame = mat(L.frame, .38, .55), accent = mat(L.accent, .42, .2), gold = mat(L.gold, .32, .65), steel = mat("#b9b2ad", .3, .75), dark = mat("#1b1416", .6, .2), carton = mat("#c99f6b", .92), tape = mat("#e8d3a6", .8), wood = mat("#a5764a", .8), neonA = glow(L.neonA, 3.4), neonB = glow(L.neonB, 2.6);
    // Polished concrete: joints and wear show up in the reflections as well as the colour
    var slab = tex(1024, 1024, function (g) {
      g.fillStyle = "#4a3f40"; g.fillRect(0, 0, 1024, 1024); var q = rng(7), i;
      for (i = 0; i < 260; i++) { var x = q() * 1024, y = q() * 1024, z = 30 + q() * 120, f = g.createRadialGradient(x, y, 0, x, y, z); f.addColorStop(0, q() > .5 ? "rgba(120,96,92,.10)" : "rgba(12,6,8,.12)"); f.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = f; g.fillRect(x - z, y - z, z * 2, z * 2); }
      for (i = 0; i < 2600; i++) { g.fillStyle = q() > .5 ? "rgba(210,180,170,.10)" : "rgba(0,0,0,.16)"; g.fillRect(q() * 1024, q() * 1024, 1.6, 1.6); }
      g.strokeStyle = "rgba(10,4,6,.75)"; g.lineWidth = 2.5; for (i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * 171, 0); g.lineTo(i * 171, 1024); g.moveTo(0, i * 171); g.lineTo(1024, i * 171); g.stroke(); }
    });
    var worn = slab.clone(); worn.colorSpace = ""; // read as numbers, not colour
    box(13.4, .3, 12, new T.MeshStandardMaterial({ color: L.floor, map: slab, roughnessMap: worn, roughness: 2.3, metalness: .1 }), 0, -.15, 4.7); box(13.8, .16, 12.4, frame, 0, -.38, 4.7);
    var ground = new T.Mesh(new T.CircleGeometry(34, 48), new T.MeshBasicMaterial({ map: tex(512, 512, function (g) { var f = g.createRadialGradient(256, 256, 40, 256, 256, 250); f.addColorStop(0, L.pool); f.addColorStop(1, L.sky); g.fillStyle = f; g.fillRect(0, 0, 512, 512);
      // Pools of coloured light outside the building, for the glass panel to pick up
      g.globalCompositeOperation = "lighter"; [[345, 236, 62, "255,176,64", .34], [316, 330, 70, "230,24,40", .5], [205, 352, 66, "255,150,60", .22], [170, 300, 60, "230,24,40", .4], [380, 300, 56, "255,60,60", .3]].forEach(function (q) { var o = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]); o.addColorStop(0, "rgba(" + q[3] + "," + q[4] + ")"); o.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = o; g.fillRect(0, 0, 512, 512); }); }) })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.5, 4.7); scene.add(ground);
    box(13.4, 3.9, .16, wall, 0, 1.95, -1.22); box(13.4, 1.2, .03, band, 0, .6, -1.12);
    box(.16, 3.9, 12, wall, -6.62, 1.95, 4.7); box(.03, 1.2, 11.8, band, -6.52, .6, 4.75);
    // Neon along the walls and the walking aisle
    tube(13.4, .06, .06, neonA, 0, 3.94, -1.2); tube(.06, .06, 12, neonA, -6.6, 3.94, 4.7); tube(13.1, .035, .02, neonB, 0, 1.22, -1.1); tube(.02, .035, 11.7, neonB, -6.5, 1.22, 4.75);
    var pane = tex(64, 128, function (g) { var f = g.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, "#8a5a34"); f.addColorStop(.55, "#ffe2a4"); f.addColorStop(1, "#ffffff"); g.fillStyle = f; g.fillRect(0, 0, 64, 128); }), glass = glow(L.window, 1.15), glassNight = glow(L.window, .45), glassDay = glass.color.clone(); glass.map = pane;
    [2.2, 5.2, 8.2].forEach(function (z) { box(.04, 1.35, 1.9, frame, -6.52, 2.45, z); var p = new T.Mesh(new T.PlaneGeometry(1.72, 1.17), glass); p.rotation.y = Math.PI / 2; p.position.set(-6.48, 2.45, z); scene.add(p); box(.05, 1.2, .05, frame, -6.47, 2.45, z); });
    // Festoon bulbs, hung between the wall tops
    (function () {
      var at = [], M = new T.Matrix4(); function hang(a, b) { var p = []; for (var i = 0; i <= 12; i++) { var k = i / 12, v = new T.Vector3().lerpVectors(a, b, k); v.y -= Math.sin(k * Math.PI) * .34; p.push(v); if (i && i < 12) at.push(v); } var w = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, .012, 5), dark); scene.add(w); }
      [-6.5, -2.2, 2.1].forEach(function (x) { hang(V(x, 3.9, -1.02), V(x + 4.3, 3.9, -1.02)); }); [-1, 2.9, 6.8].forEach(function (z) { hang(V(-6.42, 3.9, z), V(-6.42, 3.9, z + 3.9)); });
      var im = new T.InstancedMesh(new T.SphereGeometry(.05, 10, 8), new T.MeshBasicMaterial(), at.length); at.forEach(function (v, i) { M.makeTranslation(v.x, v.y - .05, v.z); im.setMatrixAt(i, M); im.setColorAt(i, new T.Color(L.bulbs[i % L.bulbs.length]).multiplyScalar(4)); }); im.frustumCulled = false; scene.add(im);
    })();
    // Painted floor: walking aisle and the two work areas
    var coat = 0; function paint(w, d, c, x, z) { var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ color: c, roughness: .6, metalness: .1, transparent: c !== L.line, opacity: c === L.line ? 1 : .55 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .008 + (c === L.line ? .012 : ++coat * .002), z); m.receiveShadow = true; scene.add(m); }
    paint(12.9, 1.9, L.aisle, 0, 2.4); paint(7.4, 4.6, L.zone, -2.6, 8.1); paint(3.2, 6.2, L.gate, 4.6, 7.55); tube(12.9, .02, .035, neonB, 0, .012, 1.44); tube(12.9, .02, .035, neonB, 0, .012, 3.36);
    for (var hz = 0; hz < 7; hz++) paint(.22, .5, L.line, 3.25 + hz * .45, 4.75);
    // Finished goods waiting on pallets by the gate
    [[2.05, 5], [2.05, 6.6], [2.05, 8.2]].forEach(function (p, i) { box(1.15, .12, 1.15, wood, p[0], .07, p[1]); for (var c = 0; c < 4 + i * 2; c++) { var b = box(.5, .4, .5, carton, p[0] - .27 + (c % 2) * .54, .34 + Math.floor(c / 4) * .41, p[1] - .27 + (Math.floor(c / 2) % 2) * .54); box(.07, .005, .505, tape, 0, .2, 0, b); } });
    [-2.9, 3].forEach(function (d) { paint(.08, 6.2, L.line, 4.6 + (d < 0 ? -1.5 : 1.5), 7.55); });

    /* ---- racks ---- */
    function rack(k) {
      var g = group(RACKS[k], 0);
      [-1, 1].forEach(function (s) { [-.42, .42].forEach(function (d) { box(.07, 3.5, .07, frame, s * RW / 2, 1.75, d, g); }); });
      for (var r = 0; r < 4; r++) { var y = r === 3 ? 3.42 : FLOOR + r * H; box(RW, .035, .9, steel, 0, y - .02, 0, g); box(RW, .09, .035, gold, 0, y - .05, .45, g); if (r) tube(RW - .16, .022, .02, neonB, 0, y - .055, .42, g).position.y -= .06; }
      var p = new T.Mesh(new T.PlaneGeometry(1.2, .34), new T.MeshBasicMaterial({ map: sign("RACK " + k, 1.2, .34, L.signBg, L.signFg).map })); p.position.set(0, 3.68, .47); p.material.color.multiplyScalar(1.5); g.add(p); box(1.24, .38, .03, frame, 0, 3.68, .445, g);
    }
    Object.keys(RACKS).forEach(rack);

    /* ---- storekeeper's desk and the paper register ---- */
    var desk = group(-4.7, 4.1, .25); box(1.7, .07, .85, wood, 0, .84, 0, desk); [[-.78, -.36], [.78, -.36], [-.78, .36], [.78, .36]].forEach(function (p) { box(.06, .82, .06, frame, p[0], .41, p[1], desk); });
    var page = document.createElement("canvas"); page.width = 640; page.height = 420; var pageTex = new T.CanvasTexture(page); pageTex.colorSpace = T.SRGBColorSpace; pageTex.anisotropy = 8;
    var book = new T.Group(); book.position.set(0, .885, .04); desk.add(book); box(.98, .03, .66, frame, 0, 0, 0, book);
    var sheet = new T.Mesh(new T.PlaneGeometry(.94, .62), new T.MeshStandardMaterial({ map: pageTex, roughness: .95, color: "#c4baaa", envMapIntensity: .3 })); sheet.rotation.x = -Math.PI / 2; sheet.position.y = .018; sheet.receiveShadow = true; book.add(sheet);
    var pen = add(new T.CylinderGeometry(.012, .012, .3, 8), frame, .62, .03, .05, book); pen.rotation.set(Math.PI / 2, 0, .5);
    function register(n) {
      var g = page.getContext("2d"); g.fillStyle = "#fff6e2"; g.fillRect(0, 0, 640, 420); g.strokeStyle = "#bcd3ea"; g.lineWidth = 2; for (var y = 88; y < 420; y += 58) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
      g.strokeStyle = "#e79a9a"; g.beginPath(); g.moveTo(430, 0); g.lineTo(430, 420); g.stroke(); g.fillStyle = "#141d52"; g.font = "600 52px Caveat,cursive";
      [["Stock register", ""], ["Bearing 6204", n], ["Bolt M8", "120"], ["Oil seal", "130"], ["Spring 40", "640"], ["Gasket 40", "260"]].forEach(function (r, i) { g.fillText(r[0], 26, 74 + i * 58); g.fillText(r[1], 470, 74 + i * 58); }); pageTex.needsUpdate = true; ask();
    }

    /* ---- people ---- */
    var skin = mat("#a9714b", .8), cap = mat(L.gold, .4);
    function person(x, z, ry, shirt) { var g = group(x, z, ry); [-.1, .1].forEach(function (s) { add(new T.CapsuleGeometry(.085, .5, 4, 10), dark, s, .36, 0, g); }); add(new T.CapsuleGeometry(.2, .42, 5, 14), shirt, 0, 1, 0, g); [-.27, .27].forEach(function (s) { var a = add(new T.CapsuleGeometry(.06, .42, 4, 8), shirt, s, 1, .08, g); a.rotation.x = -.5; }); add(new T.SphereGeometry(.15, 18, 14), skin, 0, 1.5, 0, g); var c = add(new T.SphereGeometry(.17, 18, 10, 0, 6.3, 0, 1.45), cap, 0, 1.54, 0, g); c.rotation.x = .12; box(.2, .02, .14, cap, 0, 1.56, .18, g); [.9, 1.12].forEach(function (y) { add(new T.CylinderGeometry(.207, .207, .05, 18, 1, true), gold, 0, y, 0, g); }); return g; }
    var shirt = mat(L.shirt, .8); person(-5.35, 3.5, 1.1, shirt); person(-4.3, 7, 2.7, accent); person(.75, 8.5, -2.4, accent);

    /* ---- production: three presses with a signal lamp each ---- */
    var rams = [], GO = glow("#35e08c", 3).color, STOP = glow("#ffd21f", 3).color, lampOn = new T.MeshBasicMaterial(); lampOn.color.copy(GO);
    [-4.9, -2.5, -.1].forEach(function (x, i) {
      var g = group(x, 8.1); box(1.25, .85, 1.05, accent, 0, .43, 0, g); tube(1.27, .03, .02, neonB, 0, .8, .53, g); box(1.05, .1, .85, steel, 0, .9, 0, g);
      [-.46, .46].forEach(function (s) { box(.14, 1.35, .3, frame, s, 1.6, -.2, g); }); box(1.2, .5, .75, accent, 0, 2.4, -.1, g); box(1.22, .1, .77, gold, 0, 2.2, -.1, g);
      var r = new T.Group(); r.position.set(0, 1.62, -.08); g.add(r); box(.55, .34, .45, steel, 0, 0, 0, r); add(new T.CylinderGeometry(.07, .07, .6, 14), steel, 0, .4, 0, r); r.userData.p = i * 1.7; rams.push(r);
      add(new T.CylinderGeometry(.05, .05, .2, 12), lampOn, .45, 2.75, -.1, g);
    });

    /* ---- truck at the gate, trolley in the aisle ---- */
    var bay = group(4.6, 16), truck = new T.Group(), tyre = mat("#23262e", .9); box(1.9, 1.75, 3.1, pale, 0, 1.45, .35, truck); box(1.92, .5, 3.12, accent, 0, 1, .35, truck); box(1.75, 1.25, 1.1, accent, 0, 1.08, -1.85, truck); [-.6, .6].forEach(function (x) { tube(.26, .14, .03, glow("#fff0b8", 4), x, .72, -2.41, truck); }); box(1.5, .5, .04, dark, 0, 1.38, -2.41, truck); box(1.8, .16, 4.2, dark, 0, .5, -.2, truck);
    [-.85, .85].forEach(function (x) { [-1.75, .3, 1.35].forEach(function (z) { var w = add(new T.CylinderGeometry(.34, .34, .26, 22), tyre, x, .34, z, truck); w.rotation.z = Math.PI / 2; }); });
    truck.rotation.y = Math.PI; bay.add(truck); var trolley = group(-3.8, 2.4), helper = person(0, 0, 0, shirt); helper.position.set(0, 0, -.95); trolley.add(helper);
    box(1, .06, .72, accent, 0, .26, .1, trolley); [-.42, .42].forEach(function (x) { box(.05, .8, .05, frame, x, .66, -.24, trolley); [-.16, .36].forEach(function (z) { var w = add(new T.CylinderGeometry(.1, .1, .07, 14), tyre, x, .11, z, trolley); w.rotation.z = Math.PI / 2; }); }); box(.88, .05, .05, frame, 0, 1.06, -.24, trolley);
    var load = new T.Group(); trolley.add(load); [-.24, .24].forEach(function (x, i) { var b = box(.42, .34 + i * .06, .5, carton, x, .47 + i * .03, .14, load); box(.06, .005, .51, tape, 0, .175 + i * .03, 0, b); }); load.visible = false;

    /* ---- light ---- */
    var dome = new T.Scene(), pm = new T.PMREMGenerator(gl); // a small studio of light panels for metal to reflect
    dome.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: L.dome, side: T.BackSide })));
    [[L.keyC, 9, 8, 9, 10, 7, 5], [L.neonA, 5, -14, 4, 2, 6, 5], [L.neonB, 6, 2, 3, -14, 12, 2]].forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(q[5], q[6]), glow(q[0], q[1])); m.material.side = T.DoubleSide; m.position.set(q[2], q[3], q[4]); m.lookAt(0, 0, 0); dome.add(m); });
    scene.environment = pm.fromScene(dome, .03).texture; scene.environmentIntensity = L.env; pm.dispose();
    var hemi = new T.HemisphereLight(L.hemiA, L.hemiB, L.hemi); scene.add(hemi);
    var sun = new T.DirectionalLight(L.keyC, L.key); sun.position.set(7, 12, 13); sun.target.position.set(0, 0, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .025; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 2, far: 32 }); scene.add(sun, sun.target);
    var rim = new T.DirectionalLight(L.neonA, L.rim); rim.position.set(-9, 6, -4); scene.add(rim);
    [[-3.8, 2.6, 1.5], [3.8, 2.6, 1.5], [-2.6, 3.2, 6.6]].forEach(function (q) { var a = new T.PointLight(L.neonB, L.fill, 7, 1.6); a.position.set(q[0], q[1], q[2]); scene.add(a); });
    var lamp = new T.PointLight(L.keyC, 0, 16, 1.3); lamp.position.set(0, 5.2, 3); scene.add(lamp);

    /* ---- parts ---- */
    function ring(o, i, h) { return new T.LatheGeometry([[i, -h / 2], [o, -h / 2], [o, h / 2], [i, h / 2], [i, -h / 2]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 20); }
    function nut(r, hole, h) { var s = new T.Shape(); for (var i = 0; i < 6; i++) s[i ? "lineTo" : "moveTo"](Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r); if (hole) { var p = new T.Path(); p.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(p); } var g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -h / 2); g.rotateX(Math.PI / 2); return g; }
    function coil() { var p = []; for (var i = 0; i <= 50; i++) { var a = i / 50 * Math.PI * 10; p.push(V(Math.cos(a) * .055, (i / 50 - .5) * .2, Math.sin(a) * .055)); } return new T.TubeGeometry(new T.CatmullRomCurve3(p), 70, .011, 5); }
    var shaft = new T.CylinderGeometry(.026, .026, .2, 10); shaft.translate(0, -.12, 0); var pin = new T.CylinderGeometry(.035, .035, .26, 12);
    var metal = mat("#dfe4ea", .3, .6), rubber = mat("#2b2e37", .6), brass = mat("#dcb765", .35, .6), copper = mat("#d59a78", .4, .55), zinc = mat("#c9cbb8", .35, .55), red = mat("#6d8f86", .85);
    var KIND = { bearing: [[ring(.125, .095, .07), metal], [ring(.096, .068, .05), rubber], [ring(.069, .045, .07), metal]], bolt: [[nut(.052, 0, .045), zinc], [shaft, zinc]], nut: [[nut(.07, .036, .055), zinc]], seal: [[ring(.125, .085, .045), rubber], [ring(.086, .07, .03), copper]], gasket: [[ring(.14, .088, .014), red]], spring: [[coil(), metal]], bush: [[ring(.066, .044, .13), brass]], washer: [[ring(.095, .045, .014), metal]], pin: [[pin, metal]], box: [[new T.BoxGeometry(.2, .13, .15), carton]] };
    var MAX = 48;

    /* ---- bins: one per "seat" ---- */
    var OK = new T.Color(L.bin), LOW = new T.Color(L.low), EMPTY = new T.Color(L.empty), side = new T.Shape(), bins = {}, hits = [];
    [[-.36, 0], [.34, 0], [.37, .27], [.12, .5], [-.36, .5]].forEach(function (p, i) { side[i ? "lineTo" : "moveTo"](p[0], p[1]); });
    var sideGeo = new T.ExtrudeGeometry(side, { depth: .025, bevelEnabled: false }); sideGeo.rotateY(-Math.PI / 2);
    items.forEach(function (it, i) {
      var s = slot(it), g = new T.Group(), m = mat(L.bin, .36, .1), w = .98; g.position.set(s.x, s.y, s.z); scene.add(g);
      box(w, .025, .72, m, 0, .013, 0, g); box(w, .5, .025, m, 0, .25, -.35, g); box(w, .28, .03, m, 0, .14, .36, g); box(w, .03, .05, m, 0, .285, .37, g);
      [-w / 2 + .025, w / 2].forEach(function (x) { add(sideGeo, m, x, 0, 0, g); });
      var lab = new T.Mesh(new T.PlaneGeometry(.66, .235), new T.MeshBasicMaterial({ color: "#fff" })); lab.position.set(0, .14, .3765); g.add(lab);
      var hit = new T.Mesh(new T.BoxGeometry(1.1, .8, .9), new T.MeshBasicMaterial({ visible: false })); hit.position.set(0, .4, 0); hit.userData.i = i; g.add(hit); hits.push(hit);
      var rnd = rng(100 + i * 37), M = [], flat = { gasket: .02, washer: .02, seal: .05, bearing: .07 }[it.kind] || .085, e = new T.Euler(), q = new T.Quaternion(), wild = /bolt|spring|pin/.test(it.kind) ? 3 : .7;
      for (var n = 0; n < MAX; n++) { var k = n % 12; e.set((rnd() - .5) * wild, rnd() * 6.3, (rnd() - .5) * wild); M.push(new T.Matrix4().compose(V(-.36 + (k % 4) * .24 + (rnd() - .5) * .07, .08 + Math.floor(n / 12) * Math.max(flat, .07) + rnd() * .02, -.2 + Math.floor(k / 4) * .2 + (rnd() - .5) * .06), q.setFromEuler(e).clone(), V(1, 1, 1))); }
      var parts = KIND[it.kind].map(function (p) { var im = new T.InstancedMesh(p[0], p[1], MAX); im.receiveShadow = true; im.frustumCulled = false; M.forEach(function (x, j) { im.setMatrixAt(j, x); }); im.count = 0; g.add(im); return im; });
      bins[it.id] = { m: m, lab: lab, parts: parts, s: s, shown: 0, hit: hit };
    });

    /* ---- camera and drawing ---- */
    var raf = 0, tw = [], at = null, size = { w: 1, h: 1, inset: 0, top: 0, right: 0 }, cur = { l: V(0, 0, 0), az: 0, el: .6, w: 10, h: 8 }, orbit = { x: 0, y: 0 }, where = { lvl: "floor" }, aliveTill = 0, running = true, still = false;
    var post = finish(T, gl, L), slow = 0, beat = 0, lite = 0;
    // A phone that cannot keep up first loses the glow, then half the pixels, and stays there.
    function pace(t) { var ms = t - beat; beat = t; if (ms > 250 || lite > 1) return; slow = Math.max(0, slow + (ms > SLOW ? 1 : -.5)); if (slow > 24) { slow = 0; lite++; if (lite === 1) { post = null; hooks.lite && hooks.lite(); } else gl.setPixelRatio(ratio = Math.min(ratio, 1)); resize(); } }
    function paintScene() { if (post) post.draw(scene, cam); else gl.render(scene, cam); }
    function ask() { if (!raf && !still) raf = requestAnimationFrame(tick); }
    function tick(t) {
      raf = 0; pace(t); var ended = [];
      tw = tw.filter(function (a) { if (a.dead) return false; if (a.t0 == null) a.t0 = t; var k = Math.min(1, (t - a.t0) / a.ms); a.fn(a.line ? k : k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); if (k === 1 && a.done) ended.push(a.done); return k < 1; });
      ended.forEach(function (f) { f(); }); // after the filter, so a move started here is kept
      var alive = !calm && where.lvl === "floor" && t < aliveTill && !document.hidden;
      if (alive && running) rams.forEach(function (r) { r.position.y = 1.62 - Math.max(0, Math.sin(t / 330 + r.userData.p)) * .4; });
      draw(); if (tw.length || alive) raf = requestAnimationFrame(tick);
    }
    function draw() {
      var eff = Math.max(120, size.h - size.inset - size.top), wide = Math.max(200, size.w - size.right), half = Math.tan(cam.fov * Math.PI / 360), a = wide / eff, near = where.lvl === "floor" ? 1 : where.lvl === "rack" ? .6 : .22;
      cam.aspect = a; cam.setViewOffset(wide, eff, 0, -size.top, size.w, size.h);
      var d = Math.max(cur.h / 2 / half, cur.w / 2 / half / a), az = cur.az + orbit.x * near * .75, el = Math.max(.06, Math.min(1.35, cur.el + orbit.y * near * .45));
      cam.position.set(cur.l.x + Math.sin(az) * Math.cos(el) * d, cur.l.y + Math.sin(el) * d, cur.l.z + Math.cos(az) * Math.cos(el) * d); cam.lookAt(cur.l); paintScene(); hooks.moved && hooks.moved();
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
    function resize() { var r = canvas.parentNode.getBoundingClientRect(); if (!r.width || !r.height) return; size.w = r.width; size.h = r.height; gl.setSize(r.width, r.height, false); if (post) post.size(r.width * ratio, r.height * ratio); ask(); }

    var down = null, ray = new T.Raycaster();
    canvas.addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY, ox: orbit.x, oy: orbit.y, far: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} wake(); });
    canvas.addEventListener("pointermove", function (e) {
      if (!down) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; down.far = Math.max(down.far, Math.hypot(dx, dy)); if (down.far < 7) return;
      orbit.x = Math.max(-1, Math.min(1, down.ox - dx / size.w * 2)); orbit.y = Math.max(-1, Math.min(1, down.oy + dy / size.h * 2)); ask();
    });
    canvas.addEventListener("pointerup", function (e) {
      var d = down; down = null; if (!d || d.far >= 7) return; var r = canvas.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
      var h = ray.intersectObjects(hits)[0]; if (h) hooks.pick(items[h.object.userData.i]);
    });
    canvas.addEventListener("pointercancel", function () { down = null; });
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); hooks.lost && hooks.lost(); });

    Object.assign(cur, pose(where)); register("500"); shade(); resize();
    function xy(x, y, z) { var v = V(x, y, z).project(cam); return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h, on: v.z < 1 }; }
    return {
      go: go, where: function () { return where; }, resize: resize, register: register,
      inset: function (px, top, right) { if (size.top !== top || size.right !== right) { size.top = top; size.right = right; ask(); } var a = size.inset; if (Math.abs(a - px) < 1) return; if (at) at.dead = true; at = tween(450, function (k) { size.inset = a + (px - a) * k; }); },
      setQty: function (it, low, jump) {
        var b = bins[it.id], n = it.qty <= 0 ? 0 : Math.max(1, Math.min(MAX, Math.round(it.qty / it.full * MAX))), from = b.shown; b.m.color.copy(it.empty ? EMPTY : low ? LOW : OK); b.m.emissive.copy(LOW); b.m.emissiveIntensity = low && !it.empty ? .45 : 0;
        function put(v) { b.parts.forEach(function (p) { p.count = v; }); b.shown = v; } if (from === n || jump) { put(n); ask(); } else tween(700, function (k) { put(Math.round(from + (n - from) * k)); });
      },
      setLabel: function (it, cv) { var t = new T.CanvasTexture(cv), m = bins[it.id].lab.material; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (m.map) m.map.dispose(); m.map = t; m.needsUpdate = true; ask(); },
      running: function (on) { running = on; lampOn.color.copy(on ? GO : STOP); wake(); },
      toLine: function (it, done) { load.visible = true; var x = slot(it).x; travel(trolley, [[x, 1.7], [x, 2.6], [-1.3, 2.9], [-1.3, 5.9]], 3000, function () { load.visible = false; shade(); ask(); done && done(); }); },
      toRack: function (it, done) { load.visible = true; var x = slot(it).x; travel(trolley, [[3.4, 5], [3.2, 2.9], [x, 2.6], [x, 1.75]], 3000, function () { load.visible = false; shade(); ask(); done && done(); }); },
      truck: function (here, done) { if (here === truck.userData.here) { done && done(); return; } truck.userData.here = here; travel(bay, here ? [[4.6, 16], [4.6, 7.6]] : [[4.6, 7.6], [4.6, 17]], here ? 1900 : 1500, done); },
      dusk: function (on) {
        var h0 = hemi.intensity, s0 = sun.intensity, l0 = lamp.intensity, bg = scene.background.clone(), g0 = glass.color.clone(), G = on ? glassNight.color : glassDay, to = on ? NIGHT : DAY;
        tween(1400, function (k) { hemi.intensity = h0 + ((on ? L.hemi * .45 : L.hemi) - h0) * k; sun.intensity = s0 + ((on ? L.key * .22 : L.key) - s0) * k; lamp.intensity = l0 + ((on ? 7 : 0) - l0) * k; scene.background.lerpColors(bg, to, k); glass.color.lerpColors(g0, G, k); });
      },
      spot: function (k) { return k.id != null ? (function (s) { return xy(s.x, s.y + .66, .38); })(bins[k.id].s) : k.r ? xy(RACKS[k.r], 3.72, .5) : k.at ? xy(k.at[0], k.at[1], k.at[2]) : null; },
      still: function (v) { still = v; if (!v) ask(); else draw(); }
    };
  }
  /* ---- last pass: glow from the bright lights, film curve, warm grade, vignette ---- */
  function finish(T, gl, L) {
    if (!gl.extensions.has("EXT_color_buffer_float") && !gl.extensions.has("EXT_color_buffer_half_float")) return null;
    var tri = new T.PlaneGeometry(2, 2), eye = new T.Camera(), sc = new T.Scene(), m = new T.Mesh(tri); m.frustumCulled = false; sc.add(m);
    function target(ms) { return new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: ms || 0, depthBuffer: !!ms }); }
    var main = target(4), rt = [target(), target(), target(), target()], size = new T.Vector2();
    function pass(u, code) { return new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 u;" + code }); }
    var pick = pass({ a: { value: null }, d: { value: size } }, "uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(texture2D(a,u+o*d).rgb,vec3(6.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(1.05,1.9,l);}gl_FragColor=vec4(c*.25,1.);}");
    var blur = pass({ a: { value: null }, d: { value: new T.Vector2() } }, "uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316;c+=(texture2D(a,u+d*3.231).rgb+texture2D(a,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}");
    var last = pass({ a: { value: null }, b: { value: null }, c: { value: null }, k: { value: L.bloom }, lo: { value: new T.Color(L.shade) }, hi: { value: new T.Color(L.light) }, v: { value: L.vig } }, "uniform sampler2D a,b,c;uniform float k,v;uniform vec3 lo,hi;vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 s=texture2D(a,u).rgb;s=mix(s,vec3(dot(s,vec3(.33))),.07)+(texture2D(b,u).rgb*.7+texture2D(c,u).rgb)*k;s=film(s*.86);float l=dot(s,vec3(.2126,.7152,.0722));s=mix(vec3(l),s,.96);s+=lo*(1.-smoothstep(0.,.45,l))*.09;s*=mix(vec3(1.),hi,smoothstep(.35,1.,l)*.5);vec2 q=u-.5;s*=1.-v*smoothstep(.25,.85,length(q)*1.25);gl_FragColor=vec4(pow(clamp(s,0.,1.),vec3(1./2.2)),1.);}");
    function run(mat, from, to, x, y) { mat.uniforms.a.value = from.texture; if (x != null) mat.uniforms.d.value.set(x, y); m.material = mat; gl.setRenderTarget(to); gl.render(sc, eye); }
    return {
      size: function (w, h) { main.setSize(w, h); size.set(1 / w, 1 / h); rt.forEach(function (t, i) { var q = i < 2 ? 4 : 12; t.setSize(Math.max(8, w / q | 0), Math.max(8, h / q | 0)); }); },
      draw: function (scene, cam) {
        gl.setRenderTarget(main); gl.render(scene, cam); run(pick, main, rt[0]);
        for (var i = 0; i < 2; i++) { run(blur, rt[0], rt[1], 1 / rt[0].width, 0); run(blur, rt[1], rt[0], 0, 1 / rt[0].height); }
        run(blur, rt[0], rt[3], 1 / rt[3].width, 0); run(blur, rt[3], rt[2], 0, 1 / rt[3].height); run(blur, rt[2], rt[3], 1 / rt[3].width, 0); run(blur, rt[3], rt[2], 0, 1 / rt[3].height);
        last.uniforms.b.value = rt[0].texture; last.uniforms.c.value = rt[2].texture; run(last, main, null);
      }
    };
  }
  window.Room = { make: make };
})();
