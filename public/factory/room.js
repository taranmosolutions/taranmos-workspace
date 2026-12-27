/* The 3D factory behind the demo: a model you move through the way a seat map works, floor -> rack -> bin.
   It knows nothing about stock rules; app.js tells it what to show. Draws only while something moves.
   Shapes, surfaces, people and the last pass (shadows in corners, reflections, glow, grade) live in kit.js. */
(function () {
  "use strict";
  var W = 1.14, H = 1.0, FLOOR = .42, RACKS = { A: -3.8, B: 0, C: 3.8 }, RW = 3 * W + .12;
  function slot(it) { var i = it.n - 1; return { x: RACKS[it.r] + (i % 3 - 1) * W, y: FLOOR + (2 - Math.floor(i / 3)) * H, z: 0 }; }

  // The colours, surfaces and light of each look are in themes.js.
  var SLOW = 42;

  function make(canvas, items, hooks, first) {
    var ALL = window.THEMES, L = Object.assign({}, ALL.festive.look, ALL[first].look), redo = [], worn = first, night = 0; // redo: what has to be painted again when the theme changes
    function on(f) { redo.push(f); f(); }
    var T = window.THREE, K = window.Kit, rng = K.rng, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, V = function (x, y, z) { return new T.Vector3(x, y, z); };
    var gl = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "low-power" });
    var ratio = Math.min(devicePixelRatio || 1, 2); gl.setPixelRatio(ratio); gl.toneMapping = T.ACESFilmicToneMapping;
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 90), DAY = new T.Color(), NIGHT = new T.Color();
    scene.background = new T.Color(); on(function () { DAY.set(L.sky); NIGHT.set(L.night); });

    /* ---- surfaces ---- */
    canvas.style.cssText = "opacity:0;transition:opacity .7s"; function show() { canvas.style.opacity = 1; } setTimeout(show, 3500);
    var pic = K.pictures(8, function (left) { if (!left) { shade(); show(); } ask(); }), S = pic.surface;
    function plain(c, rough, metal) { return new T.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal || 0 }); }
    function painted(c, rough) { return S("paint", 1.1, { color: c || "#ffffff", roughness: rough || 1.15, metalness: .15, bump: .8 }); }
    function glow(c, k) { var m = new T.MeshBasicMaterial({ color: c }); m.color.multiplyScalar(k); m.userData.light = true; return m; } // brighter than white, so only these pass the glow threshold
    function coat(m, key) { on(function () { m.color.set(L[key]); }); return m; } // takes its colour from the theme
    function tube(col, k) { var m = glow("#fff", 1); on(function () { m.color.set(L[col]).multiplyScalar(L[k]); }); return m; }
    function tex(w, h, draw, live) { // live: drawn with theme colours
      var c = document.createElement("canvas"), g = c.getContext("2d"); c.width = w; c.height = h; draw(g, w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      if (live) redo.push(function () { g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; }); return t;
    }
    function words(g, txt, x, y, px, c, font) { g.fillStyle = c; g.font = (font || "700 ") + px + "px Roboto,Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x, y); }
    function board(w, h, draw, o, live) { var m = new T.MeshStandardMaterial(Object.assign({ roughness: .55, map: tex(Math.round(w * 640), Math.round(h * 640), draw, live) }, o)); return new T.Mesh(new T.PlaneGeometry(w, h), m); }
    function hang(mesh, x, y, z, ry, parent) { mesh.position.set(x, y, z); mesh.rotation.y = ry || 0; mesh.receiveShadow = true; (parent || scene).add(mesh); return mesh; }
    var steel = S("steel", .9, { color: "#cfccc8", roughness: 1.1, metalness: .6 }), dull = S("steel", .7, { color: "#6d6765", roughness: 1.5, metalness: .7 }), frame = coat(painted(), "frame"), red = coat(painted(), "red"), gold = coat(painted(), "gold"), pale = coat(painted(), "pale"), grey = coat(painted(), "grey"), wood = S("wood", 1.05, { color: "#d8b48a", roughness: .8 }), carton = S("card", .8, { color: "#d9a873", roughness: .88 }), tape = plain("#c9a165", .35), rubber = plain("#17151a", .85), dark = plain("#141012", .5, .2), chrome = plain("#e6e2dc", .14, 1), glassy = plain("#120c10", .06, .5), paper = plain("#efe6d2", .9);
    on(function () { red.metalness = gold.metalness = frame.metalness = grey.metalness = L.metal; });
    var neonA = tube("neonA", "neonAK"), neonB = tube("neonB", "neonBK"), W0 = K.welder(scene);

    /* ---- floor: photographed concrete, worn paint, joints, and a reflection of the room ---- */
    // One picture of everything painted on the floor, 120 dots to the metre
    var paint = tex(1608, 1440, function (g) {
      var X = function (x) { return (x + 6.7) * 120; }, Z = function (z) { return (z + 1.3) * 120; }, q = rng(11), i;
      function area(x, z, w, d, c) { g.fillStyle = c; g.fillRect(X(x), Z(z), w * 120, d * 120); }
      area(-6.5, 1.5, 13.1, 1.8, "rgba(" + L.aisle + ",.80)"); area(-6.2, 5.75, 7.3, 4.75, "rgba(70,62,60,.45)"); area(3.1, 4.5, 3.2, 6.2, "rgba(60,54,54,.5)");
      g.strokeStyle = "rgba(" + L.line + ",.95)"; g.lineWidth = 10; g.strokeRect(X(-6.2), Z(5.75), 7.3 * 120, 4.75 * 120); [1.44, 3.36].forEach(function (z) { area(-6.5, z - .045, 13.1, .09, "rgba(" + L.line + ",.95)"); }); [3.1, 6.22].forEach(function (x) { area(x - .045, 4.5, .09, 6.2, "rgba(" + L.line + ",.95)"); });
      g.save(); g.beginPath(); g.rect(X(3.1), Z(4.32), 3.12 * 120, .34 * 120); g.clip(); area(3.1, 4.32, 3.2, .34, "rgba(20,16,16,.95)"); g.fillStyle = "rgba(" + L.line + ",.95)"; for (i = -1; i < 14; i++) { g.beginPath(); g.moveTo(X(3.1 + i * .3), Z(4.66)); g.lineTo(X(3.25 + i * .3), Z(4.66)); g.lineTo(X(3.55 + i * .3), Z(4.32)); g.lineTo(X(3.4 + i * .3), Z(4.32)); g.fill(); } g.restore();
      words(g, "LOADING BAY", X(4.66), Z(5.15), 46, "rgba(" + L.line + ",.9)"); words(g, "KEEP CLEAR", X(4.66), Z(5.6), 34, "rgba(" + L.line + ",.75)");
      [-3.8, 3.8].forEach(function (x, k) { g.save(); g.translate(X(x), Z(2.4)); g.rotate(k ? Math.PI : 0); g.fillStyle = "rgba(" + L.line + ",.8)"; g.fillRect(-60, -7, 80, 14); g.beginPath(); g.moveTo(20, -24); g.lineTo(62, 0); g.lineTo(20, 24); g.fill(); g.restore(); });
      for (i = 0; i < 26; i++) { var x = X(-5.6 + q() * 6), z = Z(7.6 + q() * 2.3), r = 14 + q() * 62, f = g.createRadialGradient(x, z, 0, x, z, r); f.addColorStop(0, "rgba(16,11,10," + (.2 + q() * .3) + ")"); f.addColorStop(1, "rgba(16,11,10,0)"); g.fillStyle = f; g.fillRect(x - r, z - r, r * 2, r * 2); } // oil
      g.lineCap = "round"; for (i = 0; i < 40; i++) { g.strokeStyle = "rgba(14,10,10," + (.06 + q() * .12) + ")"; g.lineWidth = 5 + q() * 9; var a = X(3.3 + q() * 2.6), b = Z(4.8 + q()); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + (q() - .5) * 60, b + 300, a + (q() - .5) * 40, b + 620 * q() + 200); g.stroke(); } // tyre marks
    }, true);
    var ground = S("floor", 2.3, { roughness: 1, metalness: 0, bump: .4 }); on(function () { ground.color.set(L.floor).multiplyScalar(L.floorK); }); var UF = { paint: { value: paint }, mir: { value: null }, look: { value: new T.Matrix4() }, wet: { value: 0 } };
    ground.onBeforeCompile = function (s) {
      Object.assign(s.uniforms, UF);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;varying vec4 vM;uniform mat4 look;").replace("#include <project_vertex>", "#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vM=look*vec4(vW,1.);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;varying vec4 vM;uniform sampler2D paint,mir;uniform float wet;float gl0;")
        .replace("#include <map_fragment>", "vec3 A=texture2D(map,vMapUv).rgb;vec3 B=texture2D(map,vMapUv.yx*.19+.31).rgb;vec3 C=mix(vec3(.228,.232,.238),A*vec3(.93,1.,1.06),.42)*mix(.78,1.28,smoothstep(.10,.42,B.g));vec4 P=texture2D(paint,vec2((vW.x+6.7)/13.4,1.-(vW.z+1.3)/12.));" +
          "float wear=smoothstep(.10,.24,A.g*.75+B.g*.35);P.a*=mix(.55,1.,wear);C=mix(C,P.rgb*(.7+A.g*1.2),P.a);vec2 J=abs(fract((vW.xz-vec2(1.9,1.4))/3.8+.5)-.5)*3.8;float j=min(J.x,J.y);C*=mix(.25,1.,smoothstep(.006,.006+fwidth(j)*1.5+.004,j));diffuseColor.rgb*=C;gl0=P.a;")
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(texture2D(roughnessMap,vRoughnessMapUv*.6).g*.75+texture2D(roughnessMap,vRoughnessMapUv*.17).g*.35-.06-gl0*.10,.2,1.);")
        .replace("#include <opaque_fragment>", "if(wet>0.){vec2 r=vM.xy/vM.w*.5+.5+(texture2D(normalMap,vNormalMapUv).xy-.5)*.04;float lod=1.2+roughnessFactor*4.2;vec3 R=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*(.0015+roughnessFactor*.006);R+=min(textureLod(mir,r+o,lod).rgb,vec3(5.));}float f=.22+.9*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);outgoingLight+=R*.25*f*(1.25-roughnessFactor)*wet;}\n#include <opaque_fragment>");
    };
    var top = new T.Mesh(new T.PlaneGeometry(13.4, 12), ground); top.geometry.attributes.uv.array.forEach(function (v, i, a) { a[i] = v * (i % 2 ? 12 : 13.4) / 2.3; }); top.rotation.x = -Math.PI / 2; top.position.set(0, 0, 4.7); top.receiveShadow = true; scene.add(top);
    var slab = K.welder(scene).box(13.4, .3, 12, S("floor", 2.3, { color: "#6d6663", roughness: 2 }), 0, -.155, 4.7).box(13.7, .1, 12.3, dull, 0, -.35, 4.7).weld();
    // The yard outside fades into the sky colour. Pools of light for the glass panel to pick up; a cover of clean concrete, snow or grass, with the road left clear
    var tar = S("floor", 3.4, { roughness: 1.6, bump: .5, emissive: "#ffffff", emissiveMap: tex(512, 512, function (g) {
      var P = L.pools; g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = "lighter"; [[345, 236, 62, P[0], .30], [316, 330, 70, P[1], .42], [205, 352, 66, P[0], .2], [170, 300, 60, P[1], .34], [380, 300, 56, P[1], .26], [256, 262, 190, P[2], .5]].forEach(function (q) { var o = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]); o.addColorStop(0, "rgba(" + q[3] + "," + q[4] + ")"); o.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = o; g.fillRect(0, 0, 512, 512); });
    }, true) }), YU = { dark: { value: scene.background }, cover: { value: new T.Color() }, coverK: { value: 0 }, grassy: { value: 0 }, turf: { value: null } };
    coat(tar, "yard"); on(function () { tar.emissiveIntensity = L.yardGlow; YU.cover.value.set(L.cover); YU.coverK.value = L.coverK; YU.grassy.value = L.turf; if (L.turf) YU.turf.value = pic("grass_c", true); });
    tar.onBeforeCompile = function (s) {
      Object.assign(s.uniforms, YU); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <project_vertex>", "#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;uniform vec3 dark,cover;uniform float coverK,grassy;uniform sampler2D turf;")
        .replace("#include <map_fragment>", "vec3 t0=mix(texture2D(map,vMapUv).rgb,texture2D(map,vMapUv.yx*.23).rgb,.5);float n0=texture2D(map,vMapUv.yx*.11).g;diffuseColor.rgb*=t0;vec3 c0=cover*(.72+n0*.6);if(grassy>0.)c0=cover*mix(texture2D(turf,vW.xz*.42).rgb,texture2D(turf,vW.zx*.13+.4).rgb,.4)*(2.2+n0*3.);" +
          "float road=1.-smoothstep(1.45,1.8+n0*.5,abs(vW.x-4.6));road*=smoothstep(9.8,10.6,vW.z);float track=1.-smoothstep(.12,.3,abs(abs(vW.x-4.6)-.82));diffuseColor.rgb=mix(diffuseColor.rgb,c0,coverK*(1.-road*mix(.35+.6*track,1.,grassy)));")
        .replace("#include <opaque_fragment>", "outgoingLight=mix(outgoingLight,dark,smoothstep(7.5+coverK*4.,19.+coverK*9.,length(vW.xz-vec2(0.,4.7))));\n#include <opaque_fragment>");
    };
    var yard = new T.Mesh(new T.CircleGeometry(34, 48), tar); yard.receiveShadow = true; yard.rotation.x = -Math.PI / 2; yard.position.set(0, -.41, 4.7); scene.add(yard); var under = [top, yard].concat(slab);

    /* ---- building, cut open towards the viewer ---- */
    var sheet = coat(S("sheet", 1.5, { bump: .9 }), "wall"), dado = coat(S("plaster", 1.5, { roughness: .82 }), "dado");
    on(function () { var tin = L.wallPic === "sheet"; pic.wear(sheet, L.wallPic, tin ? .9 : 1.2); sheet.roughness = tin ? 1.15 : .88; sheet.metalness = tin ? .25 : 0; pic.wear(dado, L.dadoPic, 1.2); });
    function wall(w, x, z, ry) {
      var g = new T.PlaneGeometry(w, 2.7), u = g.attributes.uv, i; for (i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * 2.7); W0.at(x, 0, z, ry); W0.put(g, sheet, 0, 2.55, .02);
      W0.box(w, 1.2, .2, dado, 0, .6, 0).box(w, .05, .26, grey, 0, 1.2, .01).box(w, 2.7, .05, frame, 0, 2.55, -.05).box(w + .1, .09, .2, frame, 0, 3.93, 0).box(w, .1, .03, dark, 0, .05, .11);
      for (i = 0; i <= Math.round(w / 2.2); i++) { var cx = -w / 2 + .12 + i * (w - .24) / Math.round(w / 2.2); W0.box(.2, 3.86, .018, frame, cx, 1.95, .2).box(.018, 3.86, .16, frame, cx, 1.95, .12).box(.26, .02, .22, frame, cx, .012, .15); } // I-section columns
      W0.box(w, .07, .05, frame, 0, 2.6, .05).put(K.rod(.018, w - .4, 8), grey, 0, 1.36, .13, 0, 0, Math.PI / 2);
    }
    wall(13.4, 0, -1.2, 0); wall(12, -6.6, 4.7, Math.PI / 2); W0.at(0, 0, 0);
    // Neon tubes on clips along the walls
    function neon(len, m, x, y, z, along) { var r = m === neonA ? .024 : .014; W0.put(K.rod(r, len, 10), m, x, y, z, along ? Math.PI / 2 : 0, 0, along ? 0 : Math.PI / 2); for (var i = 0; i <= len / 2.2; i++) { var o = -len / 2 + .1 + i * (len - .2) / Math.floor(len / 2.2); W0.box(along ? .04 : .03, .06, along ? .03 : .04, frame, x + (along ? -.02 : o), y - .01, z + (along ? o : -.02)); } }
    neon(13.1, neonA, 0, 4.0, -1.09); neon(11.8, neonA, -6.49, 4.0, 4.7, 1); neon(13, neonB, 0, 1.25, -1.04); neon(11.7, neonB, -6.44, 1.25, 4.7, 1);
    // Steel-framed windows with the evening outside
    var glass = glow("#fff", 1); glass.map = tex(256, 160, function (g) { var f = g.createLinearGradient(0, 0, 0, 160), q = rng(3), i; f.addColorStop(0, L.view[0]); f.addColorStop(.5, L.view[1]); f.addColorStop(1, L.view[2]); g.fillStyle = f; g.fillRect(0, 0, 256, 160); for (i = 0; i < 60; i++) { var x = q() * 256, y = q() * 160, r = 8 + q() * 34, o = g.createRadialGradient(x, y, 0, x, y, r); o.addColorStop(0, "rgba(" + L.blot + "," + (.06 + q() * .2) + ")"); o.addColorStop(1, "rgba(" + L.blot + ",0)"); g.fillStyle = o; g.fillRect(x - r, y - r, r * 2, r * 2); } }, true);
    [2.2, 5.2, 8.2].forEach(function (z) { var p = new T.Mesh(new T.PlaneGeometry(1.8, 1.15), glass); hang(p, -6.52, 2.5, z, Math.PI / 2); W0.at(-6.5, 2.5, z, Math.PI / 2); [-.6, 0, .6].forEach(function (y) { W0.box(1.9, .06, .09, frame, 0, y, .02); }); [-.93, -.31, .31, .93].forEach(function (x) { W0.box(Math.abs(x) > .9 ? .07 : .03, 1.26, .08, frame, x, 0, .02); }); W0.box(2, .04, .16, grey, 0, -.65, .07); }); W0.at(0, 0, 0);
    // On the left wall: switch board, fan, fire extinguisher, notices
    W0.at(-6.47, 0, 3.7, Math.PI / 2).box(.62, .82, .2, grey, 0, 1.85, .08).box(.56, .76, .02, pale, 0, 1.85, .19).put(K.drum(.018, .05, 10), chrome, .22, 1.85, .21, Math.PI / 2).put(K.rod(.016, 1.6, 8), grey, -.18, 3.05, .08).put(K.rod(.016, 1.6, 8), grey, -.1, 3.05, .08).put(K.rod(.016, 1.6, 8), grey, .16, 3.05, .08);
    W0.at(-6.44, 0, 6.7, Math.PI / 2).put(K.turn([[0, 0], [.07, 0], [.08, .015], [.08, .42], [.06, .48], [.03, .51], [.03, .55], [0, .55]], 22), painted("#c8101c", .7), 0, .72, .1).box(.05, .03, .14, dark, 0, 1.3, .13).put(K.pipe([[.02, 1.26, .12], [.1, 1.2, .14], [.11, .95, .15], [.09, .82, .17]], .012), rubber).box(.05, .08, .03, dark, 0, 1.0, .015);
    W0.at(-6.5, 0, 6.7, Math.PI / 2).put(new T.TorusGeometry(.33, .035, 8, 32), frame, 0, 3.15, .05).put(K.drum(.07, .08, 16), dark, 0, 3.15, .05, Math.PI / 2); for (var fb = 0; fb < 5; fb++) W0.put(K.soft(.12, .26, .012), dull, Math.sin(fb * 1.257) * .17, 3.15 + Math.cos(fb * 1.257) * .17, .05, .35, 0, -fb * 1.257); W0.at(0, 0, 0);
    function notice(w, h, x, y, z, ry, draw) { hang(board(w, h, draw, null, true), x, y, z, ry); W0.at(x, y, z, ry).box(w + .04, h + .04, .02, frame, 0, 0, -.014).at(0, 0, 0); }
    notice(.56, .72, -6.42, 2.15, 6.7, Math.PI / 2, function (g, w, h) { g.fillStyle = "#f2ead8"; g.fillRect(0, 0, w, h); g.fillStyle = L.act; g.fillRect(0, 0, w, h * .3); words(g, "SAFETY", w / 2, h * .11, h * .13, "#fff"); words(g, "FIRST", w / 2, h * .23, h * .1, "#ffd257"); ["Helmet", "Gloves", "Shoes", "Guard shut"].forEach(function (s, i) { g.fillStyle = "#1d7a45"; g.beginPath(); g.arc(w * .16, h * (.42 + i * .145), h * .035, 0, 7); g.fill(); g.textAlign = "left"; g.fillStyle = "#2a1c1c"; g.font = "600 " + h * .075 + "px Roboto,Arial"; g.fillText(s, w * .28, h * (.42 + i * .145)); }); });
    notice(.2, .2, -6.26, 2.05, 3.7, Math.PI / 2, function (g, w, h) { g.fillStyle = "#e9b32c"; g.fillRect(0, 0, w, h); g.fillStyle = "#171112"; g.beginPath(); g.moveTo(w * .56, h * .12); g.lineTo(w * .28, h * .56); g.lineTo(w * .47, h * .56); g.lineTo(w * .40, h * .9); g.lineTo(w * .72, h * .42); g.lineTo(w * .52, h * .42); g.fill(); });
    notice(1.1, .74, -6.42, 2.1, 9.95, Math.PI / 2, function (g, w, h) { g.fillStyle = "#1c3a2c"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2; words(g, "TODAY'S LINE", w / 2, h * .13, h * .11, "#ffe9b0"); [["Press 1", "Washer 25"], ["Press 2", "Gasket 40"], ["Press 3", "Bush 20"]].forEach(function (r, i) { var y = h * (.36 + i * .2); g.beginPath(); g.moveTo(w * .06, y - h * .1); g.lineTo(w * .94, y - h * .1); g.stroke(); g.textAlign = "left"; g.fillStyle = "#f4efe2"; g.font = "500 " + h * .095 + "px Caveat,cursive"; g.fillText(r[0], w * .1, y); g.fillText(r[1], w * .52, y); }); });
    // Festoon bulbs, hung between the wall tops
    (function () {
      var at = [], M = new T.Matrix4(), fest = new T.Group(), F1 = K.welder(fest); scene.add(fest); function string(a, b) { var p = [], i; for (i = 0; i <= 12; i++) { var k = i / 12, v = new T.Vector3().lerpVectors(a, b, k); v.y -= Math.sin(k * Math.PI) * .34; p.push([v.x, v.y, v.z]); if (i && i < 12) at.push(v); } F1.put(K.pipe(p, .009, 3), dark); at.slice(-11).forEach(function (v) { F1.put(K.rod(.02, .05, 8), dark, v.x, v.y - .02, v.z); }); }
      [-6.4, -2.15, 2.1].forEach(function (x) { string(V(x, 3.92, -.96), V(x + 4.25, 3.92, -.96)); }); [-1, 2.9, 6.8].forEach(function (z) { string(V(-6.36, 3.92, z), V(-6.36, 3.92, z + 3.9)); });
      var im = new T.InstancedMesh(K.turn([[0, -.055], [.03, -.045], [.043, -.015], [.036, .02], [.018, .045]], 12), new T.MeshBasicMaterial(), at.length); at.forEach(function (v, i) { M.makeTranslation(v.x, v.y - .075, v.z); im.setMatrixAt(i, M); }); F1.weld(); im.frustumCulled = false; fest.add(im);
      on(function () { fest.visible = !!L.bulbs; if (L.bulbs) { at.forEach(function (v, i) { im.setColorAt(i, new T.Color(L.bulbs[i % L.bulbs.length]).multiplyScalar(3.6)); }); im.instanceColor.needsUpdate = true; } });
    })();
    // Workshop lamps on arms from the wall
    var lampShape = K.unpack(window.SHAPES.lamp), lampSkin = coat(new T.MeshStandardMaterial({ map: pic("lamp", true), roughness: .55, metalness: .4, side: T.DoubleSide }), "lampTint"), lampLit = glow("#ffdba0", 1.9);
    function pendant(x, z, wx, wz) { var m = new T.Mesh(lampShape, [lampSkin, lampLit]); m.scale.setScalar(.95); m.position.set(x, 2.96, z); m.castShadow = true; scene.add(m); W0.put(K.pipe([[wx, 3.75, wz], [wx + (x - wx) * .25, 4.12, wz + (z - wz) * .25], [x, 4.22, z]], .02, 10), frame).put(K.drum(.06, .03, 14), frame, wx, 3.75, wz, wz < -1 ? Math.PI / 2 : 0, 0, wz < -1 ? 0 : Math.PI / 2); }
    pendant(-1.9, 1.2, -1.9, -1.08); pendant(1.9, 1.2, 1.9, -1.08); pendant(-5.5, 5.6, -6.48, 5.6);

    /* ---- finished goods by the gate, drums, bollards, a hand pallet truck ---- */
    var slip = tex(128, 96, function (g) { g.fillStyle = "#f4efe4"; g.fillRect(0, 0, 128, 96); g.fillStyle = "#1b1512"; for (var i = 0, x = 10; x < 112; i++) { var w = 1 + (i * 7 % 4); g.fillRect(x, 50, w, 34); x += w + 2 + i % 3; } g.fillRect(10, 10, 70, 8); g.fillRect(10, 24, 46, 6); g.fillStyle = "#b3131f"; g.fillRect(94, 10, 22, 26); }), slipM = new T.MeshStandardMaterial({ map: slip, roughness: .8 }); slipM.userData.fixed = 0;
    function box(w, h, d, x, y, z, ry, k) { k = k || W0; var g = K.soft(w, h, d, .008); k.put(g, carton, x, y, z, 0, ry); k.put(K.soft(.055, .003, d + .004, .001), tape, x, y + h / 2, z, 0, ry); [1, -1].forEach(function (s) { k.put(K.soft(.055, .09, .003, .001), tape, x + Math.sin(ry) * s * d / 2, y + h / 2 - .045, z + Math.cos(ry) * s * d / 2, 0, ry); }); slips.push([k, x, y, z, ry, w, d]); }
    var slips = [];
    function pallet(x, z, ry) { var g = K.welder(scene); W0.at(x, 0, z, ry); [-.5, -.25, 0, .25, .5].forEach(function (o) { W0.box(.14, .022, 1.15, wood, o * .98, .132, 0); }); [-.5, 0, .5].forEach(function (o) { W0.box(1.15, .022, .1, wood, 0, .11, o); W0.box(1.15, .022, .1, wood, 0, .012, o); [-.5, 0, .5].forEach(function (i) { W0.box(.1, .078, .1, wood, i, .06, o); }); }); }
    [[2.05, 5.05, .04], [2.05, 6.65, -.05], [2.05, 8.25, .02]].forEach(function (p, i) { var q = rng(20 + i * 9); pallet(p[0], p[1], p[2]); for (var c = 0; c < 4 + i * 2; c++) box(.5, .39, .5, -.265 + (c % 2) * .53 + (q() - .5) * .03, .345 + Math.floor(c / 4) * .392, -.265 + (Math.floor(c / 2) % 2) * .53 + (q() - .5) * .03, (q() - .5) * .07); flush(); });
    function flush() { slips.forEach(function (s) { s[0].put(new T.PlaneGeometry(.16, .12), slipM, s[1] + Math.sin(s[4]) * (s[6] / 2 + .003) + .1, s[2] - .03, s[3] + Math.cos(s[4]) * (s[6] / 2 + .003), 0, s[4]); }); slips = []; }
    W0.at(0, 0, 0);
    [[-5.95, 9.85, red], [-5.3, 10.15, gold]].forEach(function (d) { W0.put(K.turn([[0, 0], [.27, 0], [.285, .012], [.28, .04], [.28, .28], [.292, .29], [.292, .31], [.28, .32], [.28, .56], [.292, .57], [.292, .59], [.28, .60], [.28, .84], [.285, .868], [.27, .88], [.262, .862], [0, .862]], 30), d[2], d[0], 0, d[1]).put(K.drum(.035, .02, 12), steel, d[0] + .16, .872, d[1]); });
    var stripe = new T.MeshStandardMaterial({ roughness: .5, map: tex(64, 64, function (g) { g.fillStyle = "#e0a326"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#191314"; g.beginPath(); g.moveTo(0, 32); g.lineTo(32, 0); g.lineTo(64, 0); g.lineTo(0, 64); g.fill(); g.beginPath(); g.moveTo(32, 64); g.lineTo(64, 32); g.lineTo(64, 64); g.fill(); }) }); stripe.map.wrapS = stripe.map.wrapT = T.RepeatWrapping; stripe.userData.tile = .3;
    [[2.95, 10.35], [6.38, 10.35], [2.95, 4.35], [6.38, 4.35]].forEach(function (p) { W0.put(K.rod(.065, .8, 18), stripe, p[0], .4, p[1]).put(K.drum(.066, .04, 18), gold, p[0], .81, p[1]).put(K.drum(.12, .02, 18), dull, p[0], .01, p[1]); });
    W0.at(.75, 0, 7.6, .5); [-.17, .17].forEach(function (x) { W0.box(.15, .05, 1.1, red, x, .11, .15).put(K.drum(.035, .06, 12), rubber, x, .036, .62, 0, 0, Math.PI / 2); }); W0.box(.5, .16, .16, red, 0, .16, -.44).put(K.drum(.09, .05, 18), rubber, -.07, .09, -.56, 0, 0, Math.PI / 2).put(K.drum(.09, .05, 18), rubber, .07, .09, -.56, 0, 0, Math.PI / 2).put(K.drum(.05, .24, 16), chrome, 0, .33, -.5).put(K.pipe([[0, .4, -.52], [0, .8, -.68], [0, 1.06, -.78]], .018), red).put(K.pipe([[0, 1.05, -.775], [.13, 1.1, -.795], [.13, 1.22, -.84], [0, 1.26, -.855], [-.13, 1.22, -.84], [-.13, 1.1, -.795], [0, 1.05, -.775]], .013), dark); W0.at(0, 0, 0);

    /* ---- racks ---- */
    var holed = new T.MeshStandardMaterial({ roughness: .42, metalness: .2, map: tex(64, 128, function (g) { g.fillStyle = L.post; g.fillRect(0, 0, 64, 128); [32, 96].forEach(function (y) { g.fillStyle = L.postHi; g.beginPath(); g.ellipse(32, y + 2, 8.5, 15, 0, 0, 7); g.fill(); g.fillStyle = "#0c0506"; g.beginPath(); g.ellipse(32, y, 8, 14, 0, 0, 7); g.fill(); }); }, true) }); holed.map.wrapS = holed.map.wrapT = T.RepeatWrapping; holed.userData = { tile: .09, fixed: .5 };
    Object.keys(RACKS).forEach(function (k) {
      W0.at(RACKS[k], 0, 0);
      [-1, 1].forEach(function (s) {
        [-.42, .42].forEach(function (d) { W0.box(.09, 3.5, .012, holed, s * RW / 2, 1.76, d + (d > 0 ? .035 : -.035)).box(.012, 3.5, .07, red, s * RW / 2 - .04, 1.76, d).box(.012, 3.5, .07, red, s * RW / 2 + .04, 1.76, d).box(.16, .012, .16, dull, s * RW / 2, .008, d); [-.055, .055].forEach(function (o) { W0.put(K.drum(.012, .02, 6), steel, s * RW / 2 + o, .02, d + .05); }); });
        for (var b = 0; b < 4; b++) { W0.put(K.rod(.011, Math.hypot(.8, .8), 8), red, s * RW / 2, .62 + b * .8, 0, (b % 2 ? 1 : -1) * Math.PI / 4).put(K.rod(.011, .84, 8), red, s * RW / 2, .22 + b * .8, 0, Math.PI / 2); }
        W0.box(.16, .36, .02, stripe, s * RW / 2, .2, .53).box(.02, .36, .12, stripe, s * (RW / 2 + .08), .2, .48);
      });
      for (var r = 0; r < 4; r++) { var y = r === 3 ? 3.42 : FLOOR + r * H; [-.29, 0, .29].forEach(function (z) { W0.box(RW - .08, .03, .285, steel, 0, y - .017, z); }); [-.44, .44].forEach(function (z) { W0.box(RW - .1, .1, .045, gold, 0, y - .055, z); [-1, 1].forEach(function (s) { W0.box(.03, .17, .06, gold, s * (RW / 2 - .055), y - .07, z).put(K.drum(.009, .012, 8), steel, s * (RW / 2 - .055), y - .03, z + .032, Math.PI / 2).put(K.drum(.009, .012, 8), steel, s * (RW / 2 - .055), y - .11, z + .032, Math.PI / 2); }); }); if (r) W0.put(K.rod(.009, RW - .3, 8), neonB, 0, y - .117, .462, 0, 0, Math.PI / 2); }
      var p = board(1.2, .34, function (g, w, h) { g.fillStyle = L.signBg; g.fillRect(0, 0, w, h); g.strokeStyle = L.signEdge; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); words(g, "RACK " + k, w / 2, h * .54, h * .62, L.signFg); }, { emissive: "#ffffff", emissiveIntensity: 1.1 }, true); p.material.emissiveMap = p.material.map; hang(p, RACKS[k], 3.7, .47); W0.box(1.26, .4, .03, frame, 0, 3.7, .45).box(.03, .3, .03, frame, -.5, 3.5, .44).box(.03, .3, .03, frame, .5, 3.5, .44);
    }); W0.at(0, 0, 0);

    /* ---- storekeeper's desk and the paper register ---- */
    var desk = new T.Group(), D0 = K.welder(desk), top2 = S("wood", 1.5, { color: "#a3856a", roughness: .6, bump: .5 }); desk.position.set(-4.7, 0, 4.1); desk.rotation.y = .25; scene.add(desk);
    D0.box(1.7, .045, .85, top2, 0, .845, 0).box(1.6, .07, .75, frame, 0, .79, 0); [[-.78, -.36], [.78, -.36], [-.78, .36], [.78, .36]].forEach(function (p) { D0.box(.05, .8, .05, frame, p[0], .4, p[1]).box(.07, .02, .07, rubber, p[0], .01, p[1]); }); D0.box(1.5, .03, .03, frame, 0, .18, -.36).box(.42, .5, .6, grey, .52, .5, 0).box(.38, .2, .012, pale, .52, .62, .305).box(.38, .2, .012, pale, .52, .39, .305).box(.12, .012, .03, chrome, .52, .66, .318).box(.12, .012, .03, chrome, .52, .43, .318);
    var page = document.createElement("canvas"); page.width = 640; page.height = 420; var pageTex = new T.CanvasTexture(page); pageTex.colorSpace = T.SRGBColorSpace; pageTex.anisotropy = 8;
    var cloth = coat(S("cloth", .12, { roughness: .9 }), "cloth"); D0.box(1.0, .012, .68, cloth, 0, .874, .04); D0.box(.95, .016, .63, paper, 0, .887, .04);
    var leaf = new T.Mesh(new T.PlaneGeometry(.94, .62), new T.MeshStandardMaterial({ map: pageTex, roughness: .95, color: "#d6cdbd", envMapIntensity: .5 })); leaf.rotation.x = -Math.PI / 2; leaf.position.set(0, .8965, .04); leaf.receiveShadow = true; desk.add(leaf);
    D0.put(K.turn([[0, -.15], [.002, -.148], [.006, -.13], [.0065, .13], [.004, .15], [0, .15]], 12), painted("#1a2f7a", .6), .62, .877, .12, Math.PI / 2, 0, .5).put(K.turn([[0, 0], [.026, 0], [.032, .01], [.036, .075], [.033, .075], [.029, .015], [0, .012]], 24), plain("#eadfca", .25), -.68, .868, -.2).put(K.drum(.03, .003, 20), plain("#6b3517", .15), -.68, .93, -.2).box(.15, .02, .1, dark, .66, .878, -.22, 0, .3).box(.13, .004, .035, plain("#9fb5a0", .3), .652, .89, -.245, 0, .3).box(.3, .05, .22, coat(S("cloth", .1, { roughness: .9 }), "cloth2"), -.62, .894, .24, 0, .1).box(.29, .035, .21, paper, -.62, .937, .24, 0, .16); D0.weld();
    function register(n) {
      var g = page.getContext("2d"); g.fillStyle = "#fff6e2"; g.fillRect(0, 0, 640, 420); g.strokeStyle = "#bcd3ea"; g.lineWidth = 2; for (var y = 88; y < 420; y += 58) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
      g.strokeStyle = "#e79a9a"; g.beginPath(); g.moveTo(430, 0); g.lineTo(430, 420); g.stroke(); g.fillStyle = "#141d52"; g.font = "600 52px Caveat,cursive";
      [["Stock register", ""], ["Bearing 6204", n], ["Bolt M8", "120"], ["Oil seal", "130"], ["Spring 40", "640"], ["Gasket 40", "260"]].forEach(function (r, i) { g.fillText(r[0], 26, 74 + i * 58); g.fillText(r[1], 470, 74 + i * 58); }); pageTex.needsUpdate = true; ask();
    }

    /* ---- people ---- */
    var bodyM = new T.MeshStandardMaterial({ map: pic("person", true), roughness: .72 }), hatM = coat(plain("#fff", .28), "hat"), vestM = new T.MeshStandardMaterial({ roughness: .8, map: tex(512, 256, function (g) { g.fillStyle = L.vest; g.fillRect(0, 0, 512, 256); [[70, 30], [160, 30]].forEach(function (b) { g.fillStyle = L.band; g.fillRect(0, b[0] - 7, 512, b[1] + 14); g.fillStyle = "#dcdad4"; g.fillRect(0, b[0], 512, b[1]); }); g.fillStyle = "#2a1113"; g.fillRect(253, 0, 6, 256); }, true) }); vestM.map.wrapS = T.RepeatWrapping;
    function person(x, z, ry, shirt, parent, bare) { var m = K.figure([S("cloth", 1, { color: shirt, roughness: .92, bump: 0 }), bodyM, vestM, hatM]); m.position.set(x, 0, z); m.rotation.y = ry; (parent || scene).add(m); return m; }
    var a25 = .25, keeper = person(-4.7 + Math.cos(a25) * -.42 + Math.sin(a25) * -.76, 4.1 - Math.sin(a25) * -.42 + Math.cos(a25) * -.76, a25 + .22, "#5d6a78"), KP = { lean: .2, head: [.42, .12, 0], handL: [.34, .895, .40], handR: [-.24, .895, .42], palm: "down", fingers: [-.25, -.08, 1] }; keeper.pose(KP);
    var operator = person(-4.9, 9.02, Math.PI, "#3a3f47"), OP = { lean: .1, head: [.22, .1, 0], handL: [.27, 1.14, .24], handR: [-.27, 1.14, .24], palm: "down" }; operator.pose(OP);
    person(-3.65, 6.95, .55, "#4a2a2e").pose({ head: [.34, -.18, 0], handL: [.12, 1.14, .30], handR: [-.13, 1.08, .32], elbow: .9, footL: [.16, 0, .06], footR: [-.12, 0, -.05] }); W0.at(-3.65, 0, 6.95, .55).box(.22, .012, .3, wood, 0, 1.13, .36, .7).box(.2, .004, .27, paper, 0, 1.14, .362, .7).at(0, 0, 0);
    var carrier = person(.55, 6.15, 1.25, "#39424e"); carrier.pose({ lean: -.06, head: [.1, .1, 0], handL: [.21, 1.0, .34], handR: [-.21, 1.0, .34], elbow: 1, footL: [.1, .0, .2], footR: [-.1, .02, -.2, .25] }); W0.at(.55, 0, 6.15, 1.25); box(.4, .3, .32, 0, 1.12, .38, 0); flush(); W0.at(0, 0, 0);

    /* ---- production: three power presses ---- */
    var rams = [], wheels = [], GO = glow("#35e08c", 3).color, STOP = glow("#ffd21f", 3).color, lampOn = glow("#35e08c", 1); lampOn.color.copy(GO);
    var spare = new T.MeshStandardMaterial({ roughness: .5, map: tex(256, 128, function (g) { g.fillStyle = "#d8d2c6"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#1a1213"; g.fillRect(8, 8, 240, 112); words(g, "POWER PRESS", 128, 44, 30, "#e8e0d0"); words(g, "50 TONNE", 128, 86, 24, "#e2aa2c"); }) }); spare.userData.fixed = 0;
    [-4.9, -2.5, -.1].forEach(function (x, i) {
      W0.at(x, 0, 8.1); var side = [[-.52, .1], [.46, .1], [.46, .84], [-.04, .84], [-.13, .95], [-.13, 1.86], [-.02, 1.98], [.36, 2.02], [.44, 2.1], [.44, 2.62], [.34, 2.74], [-.42, 2.74], [-.52, 2.62]];
      W0.box(1.34, .1, 1.16, dull, 0, .05, 0); [-.6, .6].forEach(function (a) { [-.5, .5].forEach(function (b) { W0.put(K.drum(.028, .04, 6), steel, a, .12, b); }); });
      [-.5, .5].forEach(function (s) { W0.put(K.cut(side, .13, .014), red, s, 0, 0); }); W0.box(.88, 2.5, .1, red, 0, 1.4, -.44).box(.88, .6, .66, red, 0, 2.36, .06).box(.8, .62, .05, frame, 0, .46, .42).box(.7, .5, .02, grey, 0, .46, .45);
      for (var v = 0; v < 5; v++) W0.box(.5, .014, .02, dark, 0, .32 + v * .06, .462); // vents
      W0.box(1.02, .1, .72, steel, 0, .9, .16); [-.3, 0, .3].forEach(function (s) { W0.box(.022, .006, .72, dark, s, .951, .16); }); W0.box(.52, .1, .4, steel, 0, 1.0, .14).box(.4, .03, .3, dull, 0, 1.06, .14); [-.2, .2].forEach(function (s) { W0.put(K.rod(.022, .62, 12), chrome, s, 1.32, .02); });
      [-.36, .36].forEach(function (s) { W0.box(.1, .62, .14, frame, s, 1.86, .1); }); W0.put(new T.PlaneGeometry(.42, .21), spare, 0, 2.44, .4).box(.46, .25, .012, chrome, 0, 2.44, .393).box(1.14, .05, .02, gold, 0, 2.18, .45);
      // Belt guard, motor and cable
      W0.box(.05, .98, .98, gold, .62, 2.16, -.12).put(K.drum(.05, .05, 14), steel, .66, 2.24, .02, 0, 0, Math.PI / 2).put(K.drum(.15, .34, 22), grey, .34, 2.92, -.2, 0, 0, Math.PI / 2); for (v = 0; v < 6; v++) W0.put(K.drum(.158, .012, 22), grey, .22 + v * .045, 2.92, -.2, 0, 0, Math.PI / 2); W0.put(K.pipe([[.3, 2.86, -.36], [.2, 2.4, -.56], [.2, .5, -.56], [.2, .1, -.62]], .016), rubber);
      // Front guard: thin bars you can see the die through
      W0.box(.92, .03, .03, gold, 0, 1.86, .5).box(.92, .03, .03, gold, 0, 1.18, .5).box(.03, .7, .03, gold, -.45, 1.52, .5).box(.03, .7, .03, gold, .45, 1.52, .5); for (v = 1; v < 12; v++) W0.put(K.rod(.005, .68, 6), gold, -.45 + v * .075, 1.52, .5);
      // Two-hand control and signal lamp
      W0.box(.86, .14, .14, grey, 0, 1.02, .6, -.35).put(K.drum(.034, .04, 18), painted("#d01420", .6), 0, 1.09, .64, 1.2).put(K.drum(.026, .03, 16), plain("#1f8a4c", .3), -.27, 1.085, .64, 1.2).put(K.drum(.026, .03, 16), plain("#1f8a4c", .3), .27, 1.085, .64, 1.2);
      W0.put(K.rod(.012, .2, 8), chrome, -.42, 2.84, -.1).put(K.drum(.042, .07, 16), plain("#5a0d12", .25), -.42, 3.12, -.1).put(K.drum(.042, .07, 16), plain("#6a4a0c", .25), -.42, 3.045, -.1).put(K.drum(.043, .07, 16), lampOn, -.42, 2.97, -.1).put(K.drum(.045, .02, 16), dark, -.42, 3.165, -.1);
      var r = new T.Group(), R0 = K.welder(r); r.position.set(x, 1.62, 8.2); scene.add(r); R0.box(.6, .3, .34, steel, 0, .1, 0).box(.42, .1, .3, dull, 0, -.1, 0).put(K.drum(.08, .4, 18), chrome, 0, .4, -.02).box(.62, .03, .36, gold, 0, .24, 0); R0.weld(); r.userData.p = i * 1.7; rams.push(r);
      var fly = new T.Group(), F0 = K.welder(fly); fly.position.set(x + .72, 2.16, 7.98); scene.add(fly); F0.put(new T.TorusGeometry(.38, .05, 10, 36), frame, 0, 0, 0, 0, Math.PI / 2).put(K.drum(.08, .12, 18), steel, 0, 0, 0, 0, 0, Math.PI / 2); for (v = 0; v < 5; v++) F0.put(K.soft(.04, .36, .07), frame, 0, Math.cos(v * 1.2566) * .19, Math.sin(v * 1.2566) * .19, v * 1.2566); F0.weld(); wheels.push(fly);
      // Crate of finished parts beside each press
      W0.at(x + .02, 0, 9.35 + (i ? 0 : 99)); if (i) { W0.box(.6, .02, .42, frame, 0, .1, 0).box(.6, .24, .02, red, 0, .21, -.2).box(.6, .24, .02, red, 0, .21, .2).box(.02, .24, .42, red, -.29, .21, 0).box(.02, .24, .42, red, .29, .21, 0); var q = rng(60 + i); for (v = 0; v < 46; v++) W0.put(K.turn([[.03, -.006], [.062, -.006], [.062, .006], [.03, .006], [.03, -.006]], 14), steel, (q() - .5) * .46, .16 + q() * .13, (q() - .5) * .28, (q() - .5) * 1.6, 0, (q() - .5) * 1.6); }
    }); W0.at(0, 0, 0);

    /* ---- truck at the gate ---- */
    var bay = new T.Group(), B0 = K.welder(bay), side2 = S("sheet", 1.2, { color: "#cfc3ae", roughness: 1.1, metalness: .3, bump: .7 }), tarp = S("cloth", .5, { color: "#4a3a30", roughness: .95, bump: 1.4 }), beam = glow("#fff0c4", 3.4), amber = glow("#ff9d1c", 1.4), rear = glow("#ff1c22", 1.6); bay.position.set(4.6, 0, 16); scene.add(bay);
    B0.box(.1, .14, 4.7, dark, -.42, .56, .1).box(.1, .14, 4.7, dark, .42, .56, .1); // chassis
    [-1, 1].forEach(function (s) { var g = new T.PlaneGeometry(3.1, 1.6), u = g.attributes.uv; for (var i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 3.1, u.getY(i) * 1.6); B0.put(g, side2, s * .952, 1.5, -.4, 0, s * Math.PI / 2); [.68, 2.32].forEach(function (y) { B0.box(.05, .08, 3.16, red, s * .95, y, -.4); }); [-1.55, -.78, 0, .78, 1.55].forEach(function (z) { B0.box(.05, 1.66, .06, red, s * .955, 1.5, z - .4); }); B0.box(.03, .3, .9, dark, s * .93, .46, -.2); });
    B0.box(1.88, 1.66, 3.08, frame, 0, 1.5, -.4).box(1.9, 1.66, .04, pale, 0, 1.5, 1.16).put(K.cut([[-1.6, 0], [1.6, 0], [1.6, .06], [0, .1], [-1.6, .06]], 1.94, .02), tarp, 0, 2.34, -.4); [-1.2, -.4, .4, 1.2].forEach(function (z) { B0.put(K.pipe([[-.97, 2.1, z - .4], [-.96, 2.42, z - .4], [0, 2.46, z - .4], [.96, 2.42, z - .4], [.97, 2.1, z - .4]], .01), tape); });
    B0.box(.88, 1.55, .03, pale, -.46, 1.5, -1.96).box(.88, 1.55, .03, pale, .46, 1.5, -1.96); [-.2, .2].forEach(function (x) { B0.put(K.rod(.014, 1.6, 8), chrome, x, 1.5, -1.99); }); [-.82, .82].forEach(function (x) { B0.box(.14, .1, .03, rear, x, .62, -1.98); });
    B0.put(K.cut([[-.56, 0], [.5, 0], [.56, .06], [.56, .5], [.5, .66], [.27, 1.32], [.14, 1.4], [-.56, 1.4]], 1.78, .045), red, 0, .5, 1.84); // cab
    B0.put(K.soft(1.52, .70, .02), glassy, 0, 1.49, 2.245, -.335).put(K.soft(1.6, .03, .03), dark, 0, 1.83, 2.13, -.335).put(K.soft(1.6, .03, .03), dark, 0, 1.15, 2.365, -.335); [-.3, .32].forEach(function (x) { B0.box(.5, .012, .012, rubber, x, 1.22, 2.375, 0, 0, .12); });
    [-1, 1].forEach(function (s) { B0.box(.012, .5, .56, glassy, s * .893, 1.48, 1.8).box(.01, .008, .7, dark, s * .892, 1.17, 1.8).box(.01, 1.1, .008, dark, s * .892, 1.25, 1.45).box(.02, .03, .12, chrome, s * .9, 1.1, 1.6).put(K.pipe([[s * .88, 1.62, 2.12], [s * 1.06, 1.68, 2.2], [s * 1.06, 1.3, 2.2], [s * .89, 1.24, 2.3]], .012), dark).box(.05, .3, .16, dark, s * 1.07, 1.49, 2.2).box(.01, .26, .13, chrome, s * 1.07, 1.49, 2.115);
      B0.put(K.drum(.125, .04, 26), chrome, s * .62, .82, 2.405, Math.PI / 2).put(K.drum(.1, .03, 26), beam, s * .62, .82, 2.42, Math.PI / 2).box(.13, .06, .03, amber, s * .81, .82, 2.39).box(.3, .06, .26, dark, s * .8, .55, 1.42); });
    B0.box(.86, .34, .03, dark, 0, .86, 2.4); for (var gr = 0; gr < 5; gr++) B0.box(.8, .018, .03, chrome, 0, .74 + gr * .06, 2.415); B0.box(1.82, .2, .12, gold, 0, .5, 2.46).box(1.7, .05, .02, dark, 0, .5, 2.525).box(.42, .1, .015, paper, 0, .5, 2.54).box(1.7, .22, .3, red, 0, 1.98, 2.0, -.12).box(1.76, .03, .34, gold, 0, 2.1, 2.0, -.12); B0.weld();
    hang(board(1.5, .17, function (g, w, h) { g.fillStyle = L.plate; g.fillRect(0, 0, w, h); words(g, "GOODS CARRIER", w / 2, h * .55, h * .72, L.plateFg); }, null, true), 0, 1.985, 2.165, 0, bay).rotation.x = -.12;
    // Wheels: tread, steel rim, hub and nuts
    (function () { var tyre = K.turn([[.19, -.1], [.27, -.115], [.32, -.105], [.342, -.075], [.345, -.03], [.335, -.026], [.335, -.012], [.345, -.008], [.345, .008], [.335, .012], [.335, .026], [.345, .03], [.342, .075], [.32, .105], [.27, .115], [.19, .1]], 40), rim = K.turn([[0, .02], [.05, .02], [.06, .06], [.075, .06], [.08, -.01], [.15, .0], [.17, .07], [.195, .1], [.2, .1], [.2, -.1]], 32);
      [-.82, .82].forEach(function (x) { [1.72, -.55, -1.45].forEach(function (z) { var s = x > 0 ? -1 : 1; B0.put(tyre, rubber, x, .345, z, 0, 0, Math.PI / 2).put(rim, dull, x, .345, z, 0, 0, s * Math.PI / 2); for (var n = 0; n < 8; n++) B0.put(K.drum(.011, .03, 6), chrome, x - s * .01, .345 + Math.cos(n * .785) * .11, z + Math.sin(n * .785) * .11, 0, 0, Math.PI / 2); B0.put(new T.TorusGeometry(.39, .03, 6, 20, Math.PI), dark, x, .36, z, 0, Math.PI / 2, 0); }); }); B0.weld(); })();

    /* ---- trolley in the aisle ---- */
    var trolley = new T.Group(), T0 = K.welder(trolley), helper = person(0, -.86, 0, "#5a3a2c", trolley), HP = { lean: .2, head: [.05, 0, 0], handL: [.3, 1.07, .54], handR: [-.3, 1.07, .54], elbow: .4, palm: "down" }, trod = 0; helper.walk(0, HP); trolley.position.set(-3.8, 0, 2.4); scene.add(trolley);
    T0.box(1, .035, .74, wood, 0, .27, .12).box(1.04, .05, .03, red, 0, .25, .5).box(1.04, .05, .03, red, 0, .25, -.26).box(.03, .05, .78, red, .51, .25, .12).box(.03, .05, .78, red, -.51, .25, .12).put(K.pipe([[-.44, .26, -.24], [-.44, .95, -.26], [-.38, 1.05, -.27], [.38, 1.05, -.27], [.44, .95, -.26], [.44, .26, -.24]], .017, 10), chrome).put(K.rod(.012, .86, 8), chrome, 0, .66, -.25, 0, 0, Math.PI / 2);
    [-.4, .4].forEach(function (x) { [-.14, .4].forEach(function (z) { T0.box(.07, .06, .05, dull, x, .2, z).put(K.drum(.085, .035, 20), rubber, x, .09, z, 0, 0, Math.PI / 2).put(K.drum(.035, .042, 12), steel, x, .09, z, 0, 0, Math.PI / 2); }); }); T0.weld();
    var load = new T.Group(), L0 = K.welder(load); trolley.add(load); box(.42, .34, .5, -.25, .46, .14, .03, L0); box(.4, .4, .48, .22, .49, .13, -.05, L0); flush(); L0.weld(); load.visible = false; W0.weld();

    /* ---- light ---- */
    var envPic = pic("env"); function mood() { var old = scene.environment; scene.environment = K.surroundings(gl, envPic, L); if (old) old.dispose(); ask(); } envPic.ready = mood; on(mood);
    var hemi = new T.HemisphereLight(); scene.add(hemi);
    var sun = new T.DirectionalLight(); sun.position.set(6, 13, 11); sun.target.position.set(0, 0, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 2, far: 32 }); scene.add(sun, sun.target);
    var rim = new T.DirectionalLight(), fills = []; rim.position.set(-9, 6, -4); scene.add(rim);
    [[-1.9, 2.85, 1.7], [1.9, 2.85, 1.7], [-5.3, 2.85, 5.6]].forEach(function (q) { var a = new T.PointLight("#fff", 1, 8, 1.7); a.position.set(q[0], q[1], q[2]); scene.add(a); fills.push(a); });
    var lamp = new T.PointLight("#fff", 0, 16, 1.3); lamp.position.set(0, 5.2, 3); scene.add(lamp);
    function level() { // how bright everything is, between day (0) and night (1)
      hemi.intensity = L.hemi * (1 - .5 * night); sun.intensity = L.keyK * (1 - .75 * night); scene.environmentIntensity = L.env * (1 - .5 * night); lamp.intensity = L.lampK * night; scene.background.lerpColors(DAY, NIGHT, night); glass.color.set(L.window).multiplyScalar(L.windowK * (1 - .7 * night));
    }
    on(function () { hemi.color.set(L.hemiA); hemi.groundColor.set(L.hemiB); sun.color.set(L.key); lamp.color.set(L.key); rim.color.set(L.neonA); rim.intensity = L.rim; fills.forEach(function (a) { a.color.set(L.neonB); a.intensity = L.fill; }); level(); });

    /* ---- parts: a plain set for far away, a finer set for the open bin ---- */
    function ring(o, i, h, n) { var b = Math.min(h * .2, (o - i) * .2); return K.turn([[i, -h / 2 + b], [i + b, -h / 2], [o - b, -h / 2], [o, -h / 2 + b], [o, h / 2 - b], [o - b, h / 2], [i + b, h / 2], [i, h / 2 - b], [i, -h / 2 + b]], n); }
    function thin(o, i, h, n) { return K.turn([[i, -h / 2], [o, -h / 2], [o, h / 2], [i, h / 2], [i, -h / 2]], n); }
    function hex(r, hole, h, fine) { var s = new T.Shape(), i, b = fine ? .006 : 0; for (i = 0; i < 6; i++) s[i ? "lineTo" : "moveTo"](Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r); if (hole) { var p = new T.Path(); p.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(p); } var g = new T.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: fine, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: fine ? 16 : 5 }); g.translate(0, 0, -(h - b * 2) / 2); g.rotateX(Math.PI / 2); return g; }
    function coil(fine) { var p = [], n = fine ? 90 : 40, i; for (i = 0; i <= n; i++) { var a = i / n * Math.PI * 12, k = i / n, e = k < .08 ? k / .08 * .06 : k > .92 ? .94 + (k - .92) / .08 * .06 : .06 + (k - .08) / .84 * .88; p.push([Math.cos(a) * .055, (e - .5) * .21, Math.sin(a) * .055]); } return K.pipe(p, .0115, fine ? 2 : 1, fine ? 8 : 4); }
    function thread(fine) { var p = [[0, .1]], i; if (!fine) return new T.CylinderGeometry(.026, .026, .2, 8).translate(0, -.01, 0); for (i = 0; i < 17; i++) p.push([i % 2 ? .0235 : .028, -.05 - i * .0098]); p = [[.027, 0], [.027, -.05]].concat(p.slice(1), [[.02, -.222], [0, -.224]]).reverse(); return K.turn(p, 12).translate(0, .11, 0); }
    function balls() { var h = new T.Group(), k = K.welder(h), m = metal; for (var i = 0; i < 9; i++) k.put(new T.SphereGeometry(.0165, 12, 8), m, Math.cos(i * .698) * .082, 0, Math.sin(i * .698) * .082); return k.weld()[0].geometry; }
    var metal = plain("#dcdfe3", .2, .95), dk = plain("#1d1b20", .55), brass = plain("#d6a94a", .26, .95), copper = plain("#c98a62", .3, .9), zinc = plain("#c4c3b2", .32, .9), fibre = plain("#5d7a70", .85), blueing = plain("#8b9099", .24, .95);
    var KIND = {
      bearing: [[ring(.125, .098, .07, 40), thin(.125, .098, .07, 16), metal], [balls(), thin(.098, .068, .05, 14), metal], [ring(.068, .045, .07, 32), thin(.069, .045, .07, 12), metal]],
      bolt: [[hex(.054, 0, .045, true).translate(0, .11, 0), hex(.052, 0, .045).translate(0, .11, 0), zinc], [thread(true), thread(), zinc]], nut: [[hex(.072, .036, .058, true), hex(.07, .036, .055), zinc]],
      seal: [[ring(.125, .085, .045, 40), thin(.125, .085, .045, 16), dk], [ring(.086, .07, .03, 36), thin(.086, .07, .03, 14), copper]], gasket: [[ring(.14, .088, .012, 40), thin(.14, .088, .014, 18), fibre]], spring: [[coil(true), coil(), blueing]],
      bush: [[ring(.066, .044, .13, 32), thin(.066, .044, .13, 12), brass]], washer: [[ring(.095, .045, .014, 36), thin(.095, .045, .014, 14), metal]], pin: [[K.drum(.035, .26, 24, .006), new T.CylinderGeometry(.035, .035, .26, 8), metal]], box: [[K.soft(.2, .13, .15, .006), K.soft(.2, .13, .15, .006), S("card", .3, { color: "#d9a873", roughness: .88 })]]
    };
    // Each kind: half-width, thickness, how far it may tip, most pieces, how high the heap starts, half-length if it is long.
    // Pieces are dropped one by one into the lowest gap, so they lie in a heap the way tipped-in parts do.
    var FORM = { bearing: [.125, .066, .22, 52, .02], bolt: [.05, .055, 0, 120, .15, .115], nut: [.066, .05, .5, 130, .12], seal: [.125, .042, .22, 60, .12], gasket: [.135, .014, .12, 80, .16], spring: [.06, .1, 0, 60, .03, .11], bush: [.066, .1, 1, 90, .05], washer: [.092, .013, .2, 140, .16], pin: [.036, .065, 0, 110, .08, .13], box: [.115, .125, .06, 40, .02] };
    function heap(rnd, f) {
      var r = f[0], h = f[1], tip = f[2], half = f[5] || 0, out = half || r, N = 23, D = 16, H = new Float32Array(N * D).fill(f[4]), M = [], e = new T.Euler(), q = new T.Quaternion();
      function under(x, z, a, fn) { var c = Math.cos(a), s = Math.sin(a), lap = half ? r : r * .9; for (var i = 0; i < N; i++) for (var j = 0; j < D; j++) { var dx = (i + .5) * .04 - .46 - x, dz = (j + .5) * .04 - .32 - z, t = half ? Math.max(-half, Math.min(half, dx * c + dz * s)) : 0; dx -= t * c; dz -= t * s; if (dx * dx + dz * dz < lap * lap) fn(j * N + i); } }
      for (var n = 0; n < f[3]; n++) {
        var best = null; for (var k = 0; k < 8; k++) { var a = rnd() * 6.3, mx = .45 - (half ? Math.abs(Math.cos(a)) * half + r : r), mz = .32 - (half ? Math.abs(Math.sin(a)) * half + r : r), x = (rnd() * 2 - 1) * mx, z = (rnd() * 2 - 1) * mz, y = 0, sum = 0, c = 0; under(x, z, a, function (i) { y = Math.max(y, H[i]); sum += H[i]; c++; }); y = y * .55 + sum / (c || 1) * .45; if (!best || y < best[1]) best = [x, y, z, a]; }
        if (best[1] > .36) break; under(best[0], best[2], best[3], function (i) { H[i] = Math.max(H[i], best[1] + h * .9); });
        if (half) e.set(Math.PI / 2 + (rnd() - .5) * .35, 0, best[3] - Math.PI / 2, "XYZ"); else e.set((rnd() - .5) * tip * 2 + (tip >= 1 && rnd() > .4 ? Math.PI / 2 : 0), rnd() * 6.3, (rnd() - .5) * tip * 2, "XYZ");
        M.push(new T.Matrix4().compose(V(best[0], .024 + best[1] + h / 2, best[2]), q.setFromEuler(e).clone(), V(1, 1, 1)));
      } return M;
    }

    /* ---- bins: one per "seat", all drawn together ---- */
    var TONE = { ok: new T.Color(), low: new T.Color(), empty: new T.Color() }, bins = {}, hits = [], crateM = S("paint", .9, { color: "#ffffff", roughness: 1.1, bump: .5 }), crate = (function () {
      var h = new T.Group(), k = K.welder(h), w = .98, pro = [[-.36, 0], [.34, 0], [.375, .27], [.36, .29], [.14, .49], [.12, .5], [-.36, .5]];
      [-w / 2 + .013, w / 2 - .013].forEach(function (x) { k.put(K.cut(pro, .026, .006), crateM, x, 0, 0); k.box(.02, .035, .5, crateM, x * 1.01, .15, -.05); });
      k.box(w - .04, .022, .7, crateM, 0, .012, 0).box(w - .04, .49, .024, crateM, 0, .25, -.348).box(w - .04, .27, .026, crateM, 0, .14, .352, .05).box(w, .032, .05, crateM, 0, .283, .372).box(w, .03, .045, crateM, 0, .49, -.35).box(.72, .012, .02, crateM, 0, .012, .366).box(.72, .012, .02, crateM, 0, .268, .374);
      [-.3, 0, .3].forEach(function (x) { k.box(.014, .24, .02, crateM, x * 1.45, .14, .366); }); return k.weld()[0].geometry;
    })(), crates = new T.InstancedMesh(crate, crateM, items.length); crates.castShadow = crates.receiveShadow = true; crates.frustumCulled = false; scene.add(crates);
    items.forEach(function (it, i) {
      var s = slot(it), g = new T.Group(); g.position.set(s.x, s.y, s.z); scene.add(g); crates.setMatrixAt(i, new T.Matrix4().makeTranslation(s.x, s.y, s.z)); crates.setColorAt(i, TONE.ok);
      var lab = new T.Mesh(new T.PlaneGeometry(.66, .235), new T.MeshStandardMaterial({ color: "#aca79d", emissive: "#ffffff", emissiveIntensity: .24, roughness: .45 })); lab.position.set(0, .14, .3795); lab.rotation.x = -.02; lab.receiveShadow = true; g.add(lab);
      var hit = new T.Mesh(new T.BoxGeometry(1.1, .8, .9), new T.MeshBasicMaterial({ visible: false })); hit.position.set(0, .4, 0); hit.userData.i = i; g.add(hit); hits.push(hit);
      var M = heap(rng(100 + i * 37), FORM[it.kind]), parts = KIND[it.kind].map(function (p) { var im = new T.InstancedMesh(p[1], p[2], M.length); im.userData = { fine: p[0], far: p[1] }; im.receiveShadow = im.castShadow = true; im.frustumCulled = false; M.forEach(function (x, j) { im.setMatrixAt(j, x); }); im.count = 0; g.add(im); return im; });
      under.push(g); bins[it.id] = { i: i, tone: "ok", max: M.length, lab: lab, parts: parts, s: s, shown: 0, hit: hit };
    });
    on(function () { TONE.ok.set(L.bin); TONE.low.set(L.low).multiplyScalar(1.35); TONE.empty.set(L.empty); Object.keys(bins).forEach(function (id) { crates.setColorAt(bins[id].i, TONE[bins[id].tone]); }); crates.instanceColor.needsUpdate = true; });
    function detail(p) { Object.keys(bins).forEach(function (id) { var near = p.lvl === "bin" ? String(p.id) === id : p.lvl === "rack" && !lite && size.w > 800 && items[bins[id].i].r === p.r; bins[id].parts.forEach(function (im) { im.geometry = near ? im.userData.fine : im.userData.far; }); }); }

    /* ---- what only one theme has: snow and pines, or plants and trees. Built the first time it is chosen ---- */
    var extras = {}, snow = null;
    function leafy(name, o) { // photographed twigs, lit as if each stood on a round crown
      var m = new T.MeshStandardMaterial(Object.assign({ map: pic(name, true), alphaTest: .4, alphaToCoverage: true, side: T.DoubleSide, roughness: .8 }, o)); m.userData = { tile: 1, fixed: 0 };
      m.onBeforeCompile = function (s) { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal=normalize(vNormal);"); }; return m;
    }
    var WOODS = [[-5.4, -3.9, 5.6], [-1.6, -4.6, 6.4], [2.7, -3.8, 5.4], [6.6, -4.4, 6.2], [-9.4, .4, 6.3], [-9.0, 4.6, 5.3], [-9.8, 8.6, 6.0], [10.3, -1.4, 5.2], [-12.5, 3.2, 6.6], [4.6, -7.4, 7.0], [-4.2, -7.8, 7.2]];
    function forest(k, leaf, pine) { var bark = S("bark", .6, { color: pine ? "#8f8a86" : "#c9b9a4", roughness: 1 }), q = rng(pine ? 71 : 72), kinds = [K.tree(q, 6, pine), K.tree(q, 6, pine), K.tree(q, 6, pine)]; WOODS.forEach(function (w, i) { var t = kinds[i % 3], big = w[2] / 6; k.scale(big).at(w[0], -.4, w[1], i * 1.9); t.wood.forEach(function (g) { k.put(g, bark); }); k.put(t.leaf, leaf); }); k.scale(1).at(0, 0, 0); }
    var MAKE = {
      winter: function (box) {
        var out = new T.Group(), k = K.welder(out), white = plain("#f3f8ff", .92), ice = new T.MeshStandardMaterial({ color: "#d3ebff", roughness: .06, metalness: 0, transparent: true, opacity: .72 }), q = rng(31), i; box.add(out); under.push(out);
        forest(k, leafy("pine_c"), true); k.weld(); k = K.welder(box);
        function cap(w, x, y, z, ry, d) { for (var i = 0, n = Math.round(w / .55), l = w / n; i < n; i++) k.at(x, y, z, ry).put(K.soft(l + .05, .07 + q() * .06, d * (.92 + q() * .14), .035), white, -w / 2 + l * (i + .5), .03, (q() - .5) * .03); }
        cap(13.5, 0, 3.975, 0 - 1.2, 0, .27); cap(12.1, -6.6, 3.975, 4.7, Math.PI / 2, .27); [2.2, 5.2, 8.2].forEach(function (z) { cap(1.9, -6.4, 1.89, z, Math.PI / 2, .13); });
        for (i = 0; i < 120; i++) { var len = .05 + Math.pow(q(), 2.2) * .34, back = i % 2; k.at(back ? q() * 13 - 6.4 : -6.46, 3.9 - len / 2, back ? -1.07 : q() * 11.6 - 1, 0).put(K.turn([[0, -len / 2], [.012 + len * .05, len / 2], [0, len / 2]], 7), ice); }
        k.at(0, 0, 0); [[2.95, 10.35], [6.38, 10.35], [2.95, 4.35], [6.38, 4.35]].forEach(function (p) { k.put(K.turn([[0, .07], [.045, .055], [.07, .02], [.066, 0], [0, 0]], 14), white, p[0], .83, p[1]); }); k.weld();
        var top = new T.Group(), k2 = K.welder(top); bay.add(top); box.userData.with = [top]; k2.put(K.cut([[-1.62, .02], [1.62, .02], [1.56, .12], [.8, .19], [0, .21], [-.8, .18], [-1.56, .13]], 1.98, .05), white, 0, 2.38, -.4).box(1.7, .09, .5, white, 0, 2.14, 1.86).box(1.5, .05, .22, white, 0, 1.19, 2.33); k2.weld();
        snow = K.snowfall(1500, q, [-7.1, 7.1, -1.6, 11]); box.add(snow); under.push(snow);
      },
      green: function (box) {
        var out = new T.Group(), k = K.welder(out), leaf = leafy("leaf_c", { color: "#e6efcf" }), q = rng(41), i, n = V(0, 0, 0), list = []; box.add(out); under.push(out);
        forest(k, leaf, false);
        function shrub(x, z, r, y) { var l = [], m = 26; for (var j = 0; j < m; j++) { var a = q() * 6.283, u = V(Math.cos(a), .5 + q() * 1.2, Math.sin(a)); l.push([V(u.x * r * .25 * q(), 0, u.z * r * .25 * q()), u, r * (.75 + q() * .45), q() * 6.3, V(u.x, 1.1, u.z)]); } return [K.twigs(l), x, y || 0, z]; }
        for (i = 0; i < 9; i++) { var s = shrub(-6.2 + i * 1.02 + q() * .3, 11.35 + q() * .35, .5 + q() * .2, -.42); k.put(s[0], leaf, s[1], s[2], s[3]); } for (i = 0; i < 9; i++) { s = shrub(7.3 + q() * .5, -.6 + i * 1.1, .5 + q() * .25, -.42); k.put(s[0], leaf, s[1], s[2], s[3]); } for (i = 0; i < 12; i++) { s = shrub(-7.4 - q() * .6, -1 + i * 1.05, .7 + q() * .5, -.42); k.put(s[0], leaf, s[1], s[2], s[3]); } k.weld();
        // A climber along the wall tops and down two columns
        k = K.welder(box); function vine(x, z, y, back, l, side) { list.push([V(x, y, z), V(back ? (q() - .5) * .9 : .25 + q() * .2, side ? .6 - q() * 1.3 : -1, back ? .25 + q() * .2 : (q() - .5) * .9), l, q() * 1.2 - .6 + (back ? 0 : 1.57), back ? V(0, .5, 1) : V(1, .5, 0)]); }
        for (i = 0; i < 230; i++) { var t = q(), hang2 = .5 + .5 * Math.sin(t * 17) * Math.sin(t * 7.3 + 1); vine(t * 13 - 6.45, -1.07, 3.98 - q() * hang2 * .55, true, .38 + q() * .3); } for (i = 0; i < 210; i++) { t = q(); hang2 = .5 + .5 * Math.sin(t * 15 + 2) * Math.sin(t * 6.1); vine(-6.47, t * 11.6 - 1, 3.98 - q() * hang2 * .6, false, .38 + q() * .3); }
        for (i = 0; i < 60; i++) { vine(6.25 + (q() - .5) * .5, -1.05, q() * 3.6 + .2, true, .3 + q() * .2, true); vine(-6.45, 10.55 + (q() - .5) * .3, 2.6 + q() * 1.4, false, .3 + q() * .2, true); } k.put(K.twigs(list), leaf);
        // Pots and planters; the leaves arrive with plants.js
        var pot = plain("#e9e6dc", .6), soil = plain("#2c2119", 1), body = K.turn([[0, 0], [.15, 0], [.165, .012], [.215, .34], [.225, .345], [.225, .385], [.2, .385], [.195, .33], [0, .33]], 30), tall = [[-6.1, 1.95, 1.25], [-6.12, 5.35, 1.1], [6.15, -.72, 1.45], [-6.1, -.7, 1.4], [1.25, 10.1, .95], [6.2, 3.95, 1.05]];
        tall.forEach(function (p, i) { k.scale(p[2]).at(p[0], 0, p[1], i).put(body, pot).put(K.drum(.196, .02, 20), soil, 0, .335, 0); }); k.scale(1).at(0, 0, 0);
        var troughs = [[-4.9, 10.45, 2.1, 0], [-2.5, 10.45, 2.1, 0], [-.1, 10.45, 1.9, 0], [6.48, 1.2, 2.2, Math.PI / 2]]; troughs.forEach(function (p) { k.at(p[0], 0, p[1], p[3]).box(p[2], .05, .3, soil, 0, .27, 0); [-.17, .17].forEach(function (z) { [.06, .165, .27].forEach(function (y) { k.box(p[2], .095, .025, wood, 0, y, z); }); }); [-1, 1].forEach(function (e) { k.box(.03, .33, .37, wood, e * p[2] / 2, .165, 0); }); }); k.at(0, 0, 0); k.weld();
        function grow() {
          var m = new T.MeshStandardMaterial({ map: pic("plants_c", true), alphaTest: .4, alphaToCoverage: true, side: T.DoubleSide, roughness: .5, color: "#f0f6e4" }), taro = K.unpack(window.SHAPES.taro), bush = K.unpack(window.SHAPES.bush), M = new T.Matrix4(), Q = new T.Quaternion(), A = [], B = [], r = rng(47);
          tall.forEach(function (p, i) { (i % 2 ? B : A).push([p[0], .33 * p[2], p[1], p[2] * (i % 2 ? 1.15 : 1.35)]); });
          troughs.forEach(function (p) { for (var c = 0, n = Math.round(p[2] / .42); c < n; c++) { var o = (c + .5) / n * p[2] - p[2] / 2; (c % 3 === 1 ? A : B).push([p[0] + Math.cos(p[3]) * o, .27, p[1] - Math.sin(p[3]) * o, .62 + r() * .2]); } });
          [[taro, A], [bush, B]].forEach(function (g) { var im = new T.InstancedMesh(g[0], m, g[1].length); g[1].forEach(function (a, i) { im.setMatrixAt(i, M.compose(V(a[0], a[1], a[2]), Q.setFromEuler(new T.Euler(0, r() * 6.3, 0)), V(a[3], a[3], a[3]))); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; box.add(im); }); shade(); ask();
        }
        if (window.SHAPES.taro) grow(); else { var js = document.createElement("script"); js.src = "plants.js"; js.onload = grow; document.head.appendChild(js); }
      }
    };
    on(function () { var want = ALL[worn].extra; if (want && !extras[want]) { scene.add(extras[want] = new T.Group()); MAKE[want](extras[want]); } Object.keys(extras).forEach(function (k) { extras[k].visible = k === want; (extras[k].userData.with || []).forEach(function (o) { o.visible = k === want; }); }); });

    /* ---- camera and drawing ---- */
    var raf = 0, tw = [], at = null, size = { w: 1, h: 1, inset: 0, top: 0, right: 0 }, cur = { l: V(0, 0, 0), az: 0, el: .6, w: 10, h: 8 }, orbit = { x: 0, y: 0 }, where = { lvl: "floor" }, aliveTill = 0, running = true, still = false;
    var post = K.finish(gl, L); redo.push(function () { if (post) post.tone(L); }); var slow = 0, beat = 0, lite = 0, flow = false; // flow: this frame follows straight on from the last one
    // A phone that cannot keep up first loses the reflections and corner shadows, then the blur behind the glass, then the glow and half the dots.
    function lighter() { lite++; if (lite === 1) { if (post) post.rich = false; UF.wet.value = 0; } else if (lite === 2) { gl.setPixelRatio(ratio = Math.min(ratio, 1.25)); hooks.lite && hooks.lite(); } else { post = null; gl.setPixelRatio(ratio = Math.min(ratio, 1)); } resize(); }
    function pace(t) { var ms = t - beat; beat = t; if (!flow || ms > 2000 || lite > 2) return; slow = Math.max(0, slow + (ms > SLOW * 3 ? 4 : ms > SLOW ? 1 : -.5)); if (slow > 24) { slow = 0; lighter(); } }
    function paintScene(d) {
      if (!post) return gl.render(scene, cam); var near = where.lvl === "bin" || where.lvl === "desk";
      if (post.rich && !near) { post.reflect(scene, cam, cur.l, under); UF.mir.value = post.mirror; UF.look.value.copy(post.look); UF.wet.value = 1; } else UF.wet.value = 0;
      post.draw(scene, cam, d, where.lvl === "bin" ? .8 : where.lvl === "desk" ? .45 : 0);
    }
    function ask() { if (!raf && !still) { flow = false; raf = requestAnimationFrame(tick); } }
    function tick(t) {
      raf = 0; pace(t); var ended = [];
      tw = tw.filter(function (a) { if (a.dead) return false; if (a.t0 == null) a.t0 = t; var k = Math.min(1, (t - a.t0) / a.ms); a.fn(a.line ? k : k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); if (k === 1 && a.done) ended.push(a.done); return k < 1; });
      ended.forEach(function (f) { f(); }); // after the filter, so a move started here is kept
      var alive = !calm && where.lvl === "floor" && t < aliveTill && !document.hidden;
      if (alive && running) { rams.forEach(function (r) { r.position.y = 1.66 - Math.max(0, Math.sin(t / 330 + r.userData.p)) * .42; }); wheels.forEach(function (w) { w.rotation.x = t / 330; }); }
      if (alive && snow) { snow.time.value = t / 1000; snow.px.value = size.h * ratio / 2; }
      if (alive) { var b = Math.sin(t / 900); KP.head[0] = .42 + b * .05; KP.head[1] = .12 + Math.sin(t / 2100) * .16; KP.handR[0] = -.24 + Math.sin(t / 420) * .02; keeper.pose(KP); OP.head[1] = .1 + Math.sin(t / 1700) * .2; operator.pose(OP); }
      draw(); if ((tw.length || alive) && !raf) raf = requestAnimationFrame(tick); flow = !!raf && (tw.length > 0 || alive);
    }
    function draw() {
      var eff = Math.max(120, size.h - size.inset - size.top), wide = Math.max(200, size.w - size.right), half = Math.tan(cam.fov * Math.PI / 360), a = wide / eff, near = where.lvl === "floor" ? 1 : where.lvl === "rack" ? .6 : .22;
      cam.aspect = a; cam.setViewOffset(wide, eff, 0, -size.top, size.w, size.h);
      var d = Math.max(cur.h / 2 / half, cur.w / 2 / half / a), az = cur.az + orbit.x * near * .75, el = Math.max(.06, Math.min(1.35, cur.el + orbit.y * near * .45));
      cam.position.set(cur.l.x + Math.sin(az) * Math.cos(el) * d, cur.l.y + Math.sin(el) * d, cur.l.z + Math.cos(az) * Math.cos(el) * d); cam.lookAt(cur.l); cam.updateMatrixWorld(); paintScene(d); hooks.moved && hooks.moved();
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
      where = p; detail(p); wake(); hooks.level && hooks.level(); if (move) move.dead = true; if (p.lvl !== "floor") { orbit.x *= .3; orbit.y *= .3; }
      var a = { l: cur.l.clone(), az: cur.az, el: cur.el, w: cur.w, h: cur.h }, b = pose(p), ox = orbit.x, oy = orbit.y;
      var cleared = false; move = tween(ms || 1100, function (k) { if (k > .3 && !cleared) { cleared = true; clear(); } cur.l.lerpVectors(a.l, b.l, k); ["az", "el", "w", "h"].forEach(function (n) { cur[n] = a[n] + (b[n] - a[n]) * k; }); orbit.x = ox * (1 - k); orbit.y = oy * (1 - k); }, done);
    }
    function wake() { aliveTill = performance.now() + 25000; ask(); }
    function shade() { gl.shadowMap.needsUpdate = true; }
    var trips = 0; function clear() { trolley.visible = trips > 0 || (where.lvl !== "rack" && where.lvl !== "bin"); shade(); }
    function travel(o, pts, ms, done) { // walk along the points, facing the way it goes
      var L = [0]; for (var i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); var all = L[L.length - 1];
      return tween(ms, function (k) { var d = k * all, i = 1; while (i < L.length - 1 && L[i] < d) i++; var u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i]; o.position.x = a[0] + (b[0] - a[0]) * u; o.position.z = a[1] + (b[1] - a[1]) * u; if (o === trolley) { helper.walk(d, HP);  var want = Math.atan2(b[0] - a[0], b[1] - a[1]), df = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += df * (k === 1 ? 1 : .22); } shade(); }, done, o === trolley);
    }
    function resize() { var r = canvas.parentNode.getBoundingClientRect(); if (!r.width || !r.height) return; size.w = r.width; size.h = r.height; gl.setSize(r.width, r.height, false); if (post) post.size(r.width * ratio, r.height * ratio); ask(); }

    var down = null, change = 0, ray = new T.Raycaster();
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

    Object.assign(cur, pose(where)); register("500"); shade(); resize(); if (navigator.deviceMemory && navigator.deviceMemory < 4) lighter();
    function xy(x, y, z) { var v = V(x, y, z).project(cam); return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h, on: v.z < 1 }; }
    return {
      go: go, where: function () { return where; }, resize: resize, register: register,
      inset: function (px, top, right) { if (size.top !== top || size.right !== right) { size.top = top; size.right = right; ask(); } var a = size.inset; if (Math.abs(a - px) < 1) return; if (at) at.dead = true; at = tween(450, function (k) { size.inset = a + (px - a) * k; }); },
      setQty: function (it, low, jump) {
        var b = bins[it.id], n = it.qty <= 0 ? 0 : Math.max(1, Math.min(b.max, Math.round(it.qty / it.full * b.max))), from = b.shown; crates.setColorAt(b.i, TONE[b.tone = it.empty ? "empty" : low ? "low" : "ok"]); crates.instanceColor.needsUpdate = true;
        function put(v) { b.parts.forEach(function (p) { p.count = v; }); b.shown = v; } if (from === n || jump) { put(n); ask(); } else tween(700, function (k) { put(Math.round(from + (n - from) * k)); });
      },
      setLabel: function (it, cv) { var t = new T.CanvasTexture(cv), m = bins[it.id].lab.material; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (m.map) m.map.dispose(); m.map = m.emissiveMap = t; m.needsUpdate = true; ask(); },
      running: function (on) { running = on; lampOn.color.copy(on ? GO : STOP); wake(); },
      toLine: function (it, done) { load.visible = true; trips++; trolley.visible = true; var x = slot(it).x; travel(trolley, [[x, 1.7], [x, 2.6], [-1.3, 2.9], [-1.3, 5.9]], 3000, function () { load.visible = false; trips--; clear(); ask(); done && done(); }); },
      toRack: function (it, done) { load.visible = true; trips++; trolley.visible = true; var x = slot(it).x; travel(trolley, [[3.4, 5], [3.2, 2.9], [x, 2.6], [x, 1.75]], 3000, function () { load.visible = false; trips--; clear(); ask(); done && done(); }); },
      truck: function (here, done) { if (here === bay.userData.here) { done && done(); return; } bay.userData.here = here; travel(bay, here ? [[4.6, 16], [4.6, 7.6]] : [[4.6, 7.6], [4.6, 17]], here ? 1900 : 1500, done); },
      dusk: function (on) { var from = night, to = on ? 1 : 0; tween(1400, function (k) { night = from + (to - from) * k; level(); }); },
      theme: function (name) {
        if (name === worn) return; worn = name; clearTimeout(change); canvas.style.transition = "opacity .16s"; canvas.style.opacity = calm ? 1 : 0;
        change = setTimeout(function () { Object.assign(L, ALL.festive.look, ALL[name].look); redo.forEach(function (f) { f(); }); shade(); wake(); requestAnimationFrame(function () { canvas.style.transition = "opacity .4s"; show(); }); }, calm ? 0 : 170);
      },
      spot: function (k) { return k.id != null ? (function (s) { return xy(s.x, s.y + .66, .38); })(bins[k.id].s) : k.r ? xy(RACKS[k.r], 3.72, .5) : k.at ? xy(k.at[0], k.at[1], k.at[2]) : null; },
      still: function (v) { still = v; if (!v) ask(); else draw(); }
    };
  }
  window.Room = { make: make };
})();
