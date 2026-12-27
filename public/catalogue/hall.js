/* The 3D hall: cloth banners hung down a warehouse aisle. app.js says where the visitor stands (a number from 0,
   the door, to n+1, the last banner) and which banner is open. Draws only while something is moving. */
window.Hall = (function () {
  "use strict";
  var GAP = 5.4, T, TEX = function (n) { return (window.HALL_PICS || {})[n] || "../factory/tex/" + n + ".webp"; };
  function make(canvas, hooks) {
    T = window.THREE; var V = function (x, y, z) { return new T.Vector3(x, y, z); }, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gl = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "low-power" });
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.toneMapping = T.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(44, 1, .1, 120), AIR = "#dce8f4";
    scene.background = new T.Color(AIR); scene.fog = new T.Fog(AIR, 13, 46);
    var last = 0, busyTill = 0, w = 1, h = 1, tall = false, lost = false, running = false, held = 0;

    var wait = new T.TextureLoader();
    function pic(name, rx, ry, colour) { var t = wait.load(TEX(name), function () { wake(300); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (colour) t.colorSpace = T.SRGBColorSpace; return t; }
    wait.load(TEX("env"), function (t) { t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; var g = new T.PMREMGenerator(gl); scene.environment = g.fromEquirectangular(t).texture; scene.environmentIntensity = .55; g.dispose(); t.dispose(); wake(300); });
    function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .7 }, o)); }

    /* ---- the building ---- */
    var LEN = 17 * GAP + 22, MID = -LEN / 2 + 10, HW = 5.6, TOP = 6.4;
    function box(a, b, c, m, x, y, z, cast) { var q = new T.Mesh(new T.BoxGeometry(a, b, c), m); q.position.set(x, y, z); q.castShadow = !!cast; q.receiveShadow = true; scene.add(q); return q; }
    function flat(a, b, m, x, y, z, rx, ry) { var q = new T.Mesh(new T.PlaneGeometry(a, b), m); q.position.set(x, y, z); q.rotation.set(rx || 0, ry || 0, 0); q.receiveShadow = true; scene.add(q); return q; }
    flat(HW * 2, LEN, mat("#c3ccd5", { normalMap: pic("floor_n", 4, LEN / 3), normalScale: new T.Vector2(.16, .16), roughnessMap: pic("floor_r", 2, LEN / 6), roughness: .8 }), 0, 0, MID, -Math.PI / 2);
    for (var j = 0; j * GAP < LEN; j++) flat(HW * 2, .018, mat("#97a3b0"), 0, .004, 10 - j * GAP, -Math.PI / 2);
    var lane = mat("#2f69b5", { transparent: true, opacity: .74, roughness: .42 }); flat(2.5, LEN, lane, 0, .006, MID, -Math.PI / 2);
    [-1.34, 1.34].forEach(function (x) { flat(.09, LEN, mat("#f4c21f", { roughness: .5 }), x, .009, MID, -Math.PI / 2); });
    [-1, 1].forEach(function (s) {
      flat(LEN, TOP - 1.5, mat("#e6eef6", { normalMap: pic("sheet_n", LEN / 2.4, 1.6), normalScale: new T.Vector2(.8, .8), roughness: .55 }), s * HW, 1.5 + (TOP - 1.5) / 2, MID, 0, -s * Math.PI / 2);
      flat(LEN, 1.5, mat("#2d62a8", { roughness: .8 }), s * HW, .75, MID, 0, -s * Math.PI / 2);
      flat(LEN, .06, mat("#f4f7fa"), s * (HW - .01), 1.5, MID, 0, -s * Math.PI / 2);
    });
    flat(HW * 2, LEN, new T.MeshBasicMaterial({ color: "#e9f1f9" }), 0, TOP + .9, MID, Math.PI / 2);
    var steel = mat("#66798f", { roughness: .5, metalness: .35 }), tube = new T.MeshBasicMaterial({ color: "#ffffff" }), glass = new T.MeshBasicMaterial({ color: "#f2f9ff" });
    // posts, roof beams, windows and lamps repeat down the hall
    var bays = Math.floor(LEN / GAP), dummy = new T.Object3D();
    function many(geo, m, spots, cast) { var q = new T.InstancedMesh(geo, m, spots.length); spots.forEach(function (s, i) { dummy.position.set(s[0], s[1], s[2]); dummy.rotation.set(s[4] || 0, s[3] || 0, s[5] || 0); dummy.scale.set(s[6] || 1, s[7] || 1, s[8] || 1); dummy.updateMatrix(); q.setMatrixAt(i, dummy.matrix); if (s[9]) q.setColorAt(i, new T.Color(s[9])); }); q.castShadow = !!cast; q.receiveShadow = true; q.frustumCulled = false; scene.add(q); return q; }
    var posts = [], beams = [], ties = [], wins = [], lamps = [];
    for (var i = 0; i <= bays; i++) { var z = 8 - i * GAP; posts.push([-HW + .12, TOP / 2, z], [HW - .12, TOP / 2, z]); beams.push([0, TOP - .1, z], [0, TOP + .55, z]); for (var k = -4; k < 5; k++) ties.push([k * 1.2, TOP + .22, z, 0, 0, k % 2 ? .75 : -.75]); wins.push([-HW + .03, 4.4, z - GAP / 2, Math.PI / 2], [HW - .03, 4.4, z - GAP / 2, -Math.PI / 2]); lamps.push([-1.9, TOP - .35, z - GAP / 2], [1.9, TOP - .35, z - GAP / 2]); }
    many(new T.BoxGeometry(.2, TOP, .26), steel, posts); many(new T.BoxGeometry(HW * 2, .12, .14), steel, beams); many(new T.BoxGeometry(.05, .92, .05), steel, ties); many(new T.PlaneGeometry(2.7, 1.5), glass, wins); many(new T.BoxGeometry(.16, .06, 2.6), tube, lamps);
    many(new T.BoxGeometry(.04, 1.5, .05), steel, wins.map(function (s) { return [s[0], s[1], s[2]]; })); many(new T.BoxGeometry(.05, .04, 2.7), steel, wins.map(function (s) { return [s[0], s[1], s[2]]; }));

    /* ---- shelves with bins, and stacks of cartons, along both walls ---- */
    var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(7), up = [], boards = [], bins = [], cartons = [], pallets = [], tape = [];
    for (i = 0; i < bays; i++) [-1, 1].forEach(function (s) {
      var z = 8 - i * GAP - GAP / 2, x = s * (HW - .62);
      if ((i + (s > 0)) % 3 < 2) {
        [-1.3, 1.3].forEach(function (d) { up.push([x - .32, 1.25, z + d], [x + .32, 1.25, z + d]); });
        for (var sh = 0; sh < 4; sh++) { var y = .35 + sh * .68; boards.push([x, y, z]); for (var b = 0; b < 5; b++) if (rnd() > .1) bins.push([x - s * .04, y + .17, z - 1.04 + b * .52, 0, 0, 0, 1, 1, 1, rnd() < .1 ? "#ffc928" : rnd() < .3 ? "#8fb7e4" : "#1f5fc0"]); }
      } else for (var p = 0; p < 2; p++) { var pz = z - .75 + p * 1.5; pallets.push([x, .07, pz]); for (var n = 0; n < 2 + Math.floor(rnd() * 3); n++) for (var q = 0; q < 2; q++) { var turn = (rnd() - .5) * .12, cz = pz - .28 + q * .56; cartons.push([x, .36 + n * .44, cz, turn]); tape.push([x, .585 + n * .44, cz, turn]); } }
    });
    many(new T.BoxGeometry(.06, 2.5, .06), mat("#1c4f9c", { roughness: .45 }), up, 1); many(new T.BoxGeometry(.72, .04, 2.66), mat("#c6cfd8", { roughness: .5, metalness: .3 }), boards, 1);
    many(new T.BoxGeometry(.5, .28, .44), mat("#ffffff", { roughness: .45 }), bins, 1); many(new T.BoxGeometry(.8, .43, .54), mat("#ffffff", { map: pic("card_c", 1, 1, 1), roughness: .9 }), cartons, 1); many(new T.BoxGeometry(.81, .008, .07), mat("#d9c39a", { roughness: .3 }), tape); many(new T.BoxGeometry(.95, .13, 1.2), mat("#b98f5f"), pallets, 1);

    /* ---- light ---- */
    scene.add(new T.HemisphereLight("#ffffff", "#a9b8c8", 1.15));
    var sun = new T.DirectionalLight("#fffaf0", 2.1); sun.position.set(3.2, 15, 9); sun.target.position.set(-.6, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
    var sc = sun.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 34; scene.add(sun, sun.target); var sunAt = 99;

    /* ---- the banners ---- */
    var list = [], group = new T.Group(); scene.add(group);
    var BW = 2.5, BH = 3.55;
    var cloth = new T.PlaneGeometry(BW, BH, 40, 24), P = cloth.attributes.position;
    for (i = 0; i < P.count; i++) { var x = P.getX(i), y = P.getY(i), d = (BH / 2 - y) / BH; P.setZ(i, (Math.sin(x * 3.1 + .6) * .045 + Math.sin(x * 6.7 + y * .8) * .012) * Math.sin(Math.PI * Math.min(1, d * 1.02)) * 1.15); }
    cloth.translate(0, -BH / 2, 0); cloth.computeVertexNormals();
    var rod = new T.CylinderGeometry(.035, .035, BW + .24, 12); rod.rotateZ(Math.PI / 2); var low = new T.CylinderGeometry(.028, .028, BW + .06, 10); low.rotateZ(Math.PI / 2); var wire = new T.CylinderGeometry(.008, .008, 1, 6), knob = new T.SphereGeometry(.055, 14, 10);
    var chrome = mat("#c9d2db", { metalness: .85, roughness: .28 });
    function hang(items) {
      list.forEach(function (b) { group.remove(b.g); b.m.map.dispose(); b.m.dispose(); b.back.dispose(); }); list = [];
      items.forEach(function (it, i) {
        var g = new T.Group(), end = i === items.length - 1, s = end ? 0 : i % 2 ? 1 : -1, t = new T.CanvasTexture(it.print); t.colorSpace = T.SRGBColorSpace; t.anisotropy = gl.capabilities.getMaxAnisotropy();
        var m = new T.MeshStandardMaterial({ map: t, roughness: .92, envMapIntensity: .7 }), back = new T.MeshStandardMaterial({ color: it.colour, roughness: .95, side: T.BackSide });
        var f = new T.Mesh(cloth, m); f.castShadow = true; f.receiveShadow = true; f.userData.i = i; g.add(f, new T.Mesh(cloth, back));
        var r = new T.Mesh(rod, chrome), l = new T.Mesh(low, chrome); l.position.y = -BH; g.add(r, l); r.castShadow = true;
        [-1, 1].forEach(function (e) { var k = new T.Mesh(knob, chrome); k.position.x = e * (BW / 2 + .13); g.add(k); });
        var wires = [-1, 1].map(function (e) { var q = new T.Mesh(wire, chrome); q.position.set(e * BW * .42, .62, 0); q.scale.y = 1.25; g.add(q); return q; });
        group.add(g); list.push({ g: g, m: m, back: back, s: s, z: -i * GAP - 5.2, near: 0, phase: i * 1.7, wires: wires });
      });
      place(); sunAt = 99; wake(900);
    }
    function place() { list.forEach(function (b) { var off = tall ? 1.02 : 2.35; b.g.position.set(b.s * off, tall ? 4.75 : 4.9, b.z); b.g.rotation.y = -b.s * (tall ? .2 : .42); }); }
    function size() {
      w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight; tall = w / h < .85; gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 54 : 44; cam.updateProjectionMatrix(); place(); wake(300);
    }

    /* ---- where you stand ---- */
    var stand = 0, goal = 0, open = -1, zoom = 0, over = -1, room = { x: 0, y: 0 };
    var eye = V(0, 0, 0), look = V(0, 0, 0), e2 = V(0, 0, 0), l2 = V(0, 0, 0), nrm = V(0, 0, 0);
    function stop(i, e, l) { // i: -1 is the door, 0.. are banners
      if (i < 0) { e.set(0, tall ? 2.5 : 2.35, tall ? 6.6 : 5.2); l.set(0, tall ? 2.2 : 2.5, -8); return; }
      var b = list[Math.min(i, list.length - 1)], back = b.s ? (tall ? 5.7 : 5.5) : 7;
      e.set(-b.s * (tall ? .25 : .9), 2.15, b.z + back); l.set(b.g.position.x * (tall ? .8 : .62), tall ? 2.05 : 2.78, b.z);
    }
    function frame(now) {
      if (!list.length) { running = false; return; }
      var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      stand += (goal - stand) * (calm ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(goal - stand) < .0005) stand = goal;
      var want = open >= 0 ? 1 : 0; zoom += (want - zoom) * (calm ? 1 : 1 - Math.exp(-dt * 5.5)); if (Math.abs(want - zoom) < .001) zoom = want;
      var a = Math.floor(stand), f = stand - a, k = f * f * (3 - 2 * f);
      stop(a - 1, eye, look); stop(a, e2, l2); eye.lerp(e2, k); look.lerp(l2, k);
      if (zoom > 0 && list[held]) { // step up to the open banner, leaving the panel its space
        var b = list[held], fit = tall ? BH / (2 * Math.tan(cam.fov * Math.PI / 360) * .26) : Math.max(BH * 1.16 / (2 * Math.tan(cam.fov * Math.PI / 360)), BW * 1.2 / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect * .5));
        nrm.set(Math.sin(b.g.rotation.y), 0, Math.cos(b.g.rotation.y)); l2.copy(b.g.position); l2.y -= BH / 2; e2.copy(l2).addScaledVector(nrm, fit);
        eye.lerp(e2, zoom); look.lerp(l2, zoom);
      }
      cam.position.copy(eye); cam.lookAt(look);
      if (zoom > .001) cam.setViewOffset(w, h, tall ? 0 : w * .235 * zoom, tall ? h * .283 * zoom : 0, w, h); else cam.clearViewOffset();
      // cloth sways a little, more when the visitor moves past it
      var push = Math.min(1, Math.abs(goal - stand) * 2.2), t = now / 1000, live = Math.max(0, Math.min(1, (busyTill - now) / 1400));
      list.forEach(function (b, i) {
        b.g.visible = Math.abs(b.z + 5 - cam.position.z) < 48 && !(zoom > .5 && i !== held && Math.abs(i - held) < 2 && b.z > list[held].z);
        b.near += ((i === over && open < 0 ? 1 : 0) - b.near) * (calm ? 1 : 1 - Math.exp(-dt * 9));
        b.g.rotation.x = calm ? 0 : Math.sin(t * 1.25 + b.phase) * (.012 + push * .03) * live - b.near * .05; b.g.scale.setScalar(1 + b.near * .025);
        b.m.emissive.setRGB(1, 1, 1); b.m.emissiveMap = b.m.map; b.m.emissiveIntensity = .24 + b.near * .1;
      });
      var at = Math.round(cam.position.z / 4) * 4; if (at !== sunAt) { sunAt = at; sun.position.z = at + 2; sun.target.position.z = at - 9; sun.target.updateMatrixWorld(); gl.shadowMap.needsUpdate = true; }
      gl.render(scene, cam); if (hooks.drawn) hooks.drawn();
      if (stand !== goal || zoom !== want) busyTill = Math.max(busyTill, now + 1600);
      if (!lost && (now < busyTill) && !document.hidden) requestAnimationFrame(frame); else running = false;
    }
    function wake(ms) { busyTill = Math.max(busyTill, performance.now() + (ms || 2500)); if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) wake(); });

    /* ---- pointing ---- */
    var ray = new T.Raycaster(), pt = new T.Vector2();
    function hit(e) { var q = canvas.getBoundingClientRect(); pt.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2); ray.setFromCamera(pt, cam); var o = ray.intersectObjects(list.filter(function (b) { return b.g.visible; }).map(function (b) { return b.g.children[0]; }))[0]; return o && o.distance < 34 ? o.object.userData.i : -1; }
    canvas.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var i = open < 0 ? hit(e) : -1; canvas.style.cursor = i >= 0 ? "pointer" : ""; if (i !== over) { over = i; wake(1200); } });
    canvas.addEventListener("pointerleave", function () { over = -1; wake(600); });
    canvas.addEventListener("click", function (e) { var i = hit(e); if (open < 0 && i >= 0) hooks.pick(i); else if (open >= 0 && i !== held) hooks.away(); });
    canvas.addEventListener("webglcontextlost", function () { lost = true; hooks.lost(); });
    addEventListener("resize", size);
    size();
    return { hang: hang, go: function (n, now) { goal = Math.max(0, n); if (now) stand = goal; wake(); }, open: function (i) { if (i >= 0) held = i; open = i; over = -1; wake(); }, wake: wake };
  }
  return { make: make };
})();
