/* Building blocks for the 3D factory: soft-edged shapes, photographed surfaces, people, and the last pass
   (contact shadows, reflections, glow, colour grade). room.js puts them together. */
(function () {
  "use strict";
  var T = window.THREE, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------------- shapes ---------------- */
  // A box with its edges cut back. Every corner keeps the normal of its own face, so light rolls round the edge
  // the way it does on real sheet metal. Texture positions are in metres.
  function soft(w, h, d, b) {
    var s = [w / 2, h / 2, d / 2]; b = Math.min(b == null ? .01 : b, w * .3, h * .3, d * .3);
    var pos = [], nor = [], uv = [], idx = [], id = function (a, sa, su, sv) { return (a * 2 + (sa > 0 ? 1 : 0)) * 4 + (su > 0 ? 2 : 0) + (sv > 0 ? 1 : 0); };
    for (var a = 0; a < 3; a++) [-1, 1].forEach(function (sa) { var u = (a + 1) % 3, v = (a + 2) % 3; [-1, 1].forEach(function (su) { [-1, 1].forEach(function (sv) {
      var p = [0, 0, 0], n = [0, 0, 0]; p[a] = sa * s[a]; p[u] = su * (s[u] - b); p[v] = sv * (s[v] - b); n[a] = sa; pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); uv.push(a === 0 ? p[2] : p[0], a === 1 ? p[2] : p[1]);
    }); }); });
    function tri(i, j, k, out) { // wind it so that it faces out
      var P = function (q) { return V(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]); }, A = P(i), n = P(j).sub(A).cross(P(k).sub(A)); if (n.dot(out) < 0) idx.push(i, k, j); else idx.push(i, j, k);
    }
    for (a = 0; a < 3; a++) [-1, 1].forEach(function (sa) {
      var o = V(0, 0, 0).setComponent(a, sa); tri(id(a, sa, -1, -1), id(a, sa, 1, -1), id(a, sa, 1, 1), o); tri(id(a, sa, -1, -1), id(a, sa, 1, 1), id(a, sa, -1, 1), o);
      var u = (a + 1) % 3, v = (a + 2) % 3; // the edge between this face and the next one round
      [-1, 1].forEach(function (su) { var e = V(0, 0, 0).setComponent(a, sa).setComponent(u, su), A = id(a, sa, su, -1), B = id(a, sa, su, 1), C = id(u, su, -1, sa), D = id(u, su, 1, sa); tri(A, B, D, e); tri(A, D, C, e); });
    });
    [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) { tri(id(0, x, y, z), id(1, y, z, x), id(2, z, x, y), V(x, y, z)); }); }); });
    return geo(pos, nor, uv, idx);
  }
  function geo(pos, nor, uv, idx) { var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new T.BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); return g; }
  function metres(g, around, along) { var u = g.attributes.uv; for (var i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * around, u.getY(i) * along); return g; }
  function rod(r, len, seg) { return metres(new T.CylinderGeometry(r, r, len, seg || 14), r * 6.28, len); }
  function turn(pts, seg) { return metres(new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 24), .6, .4); } // [radius, height] pairs
  function drum(r, h, seg, b) { b = b || Math.min(r, h) * .12; return turn([[0, -h / 2], [r - b, -h / 2], [r - b * .3, -h / 2 + b * .3], [r, -h / 2 + b], [r, h / 2 - b], [r - b * .3, h / 2 - b * .3], [r - b, h / 2], [0, h / 2]], seg || 24); }
  function pipe(pts, r, seg, sides) { return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function (p) { return V(p[0], p[1], p[2]); }), false, "catmullrom", .12), (pts.length - 1) * (seg || 8), r, sides || 8); }
  function cut(pts, thick, bevel) { // a plate cut to an outline (z, y), standing across x
    var s = new T.Shape(); pts.forEach(function (p, i) { s[i ? "lineTo" : "moveTo"](p[0], p[1]); });
    var g = new T.ExtrudeGeometry(s, { depth: thick - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -(thick - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return g;
  }

  // Collects parts, then welds them into one mesh for each material: hundreds of parts, a few draws.
  function welder(parent) {
    var bag = new Map(), frame = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), one = V(1, 1, 1), big = 1;
    var k = {
      scale: function (n) { big = n; return k; }, // for what is placed after this
      at: function (x, y, z, ry) { frame.makeRotationY(ry || 0).scale(V(big, big, big)).setPosition(x, y, z); return k; },
      put: function (g, m, x, y, z, rx, ry, rz) { var M = new T.Matrix4().compose(V(x || 0, y || 0, z || 0), Q.setFromEuler(E.set(rx || 0, ry || 0, rz || 0)), one).premultiply(frame); if (!bag.has(m)) bag.set(m, []); bag.get(m).push([g, M]); return k; },
      box: function (w, h, d, m, x, y, z, rx, ry, rz) { return k.put(soft(w, h, d), m, x, y, z, rx, ry, rz); },
      weld: function () {
        var made = []; bag.forEach(function (list, m) {
          var nv = 0, ni = 0; list.forEach(function (p) { nv += p[0].attributes.position.count; ni += p[0].index ? p[0].index.count : p[0].attributes.position.count; });
          var P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni), v = 0, i = 0, a = V(), nm = new T.Matrix3(), tile = m.userData.tile || 1, fixed = m.userData.fixed;
          list.forEach(function (p) {
            var g = p[0], M = p[1], gp = g.attributes.position, gn = g.attributes.normal, gu = g.attributes.uv, e = M.elements, jx = fixed != null ? fixed : e[12] * .37 + e[14] * .61, jy = fixed != null ? fixed : e[13] * .53 + e[12] * .29, n = gp.count, j; nm.getNormalMatrix(M);
            for (j = 0; j < n; j++) { a.fromBufferAttribute(gp, j).applyMatrix4(M).toArray(P, (v + j) * 3); a.fromBufferAttribute(gn, j).applyMatrix3(nm).normalize().toArray(N, (v + j) * 3); U[(v + j) * 2] = gu.getX(j) / tile + jx; U[(v + j) * 2 + 1] = gu.getY(j) / tile + jy; }
            if (g.index) for (j = 0; j < g.index.count; j++) I[i++] = g.index.getX(j) + v; else for (j = 0; j < n; j++) I[i++] = v + j; v += n;
          });
          var G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(P, 3)); G.setAttribute("normal", new T.BufferAttribute(N, 3)); G.setAttribute("uv", new T.BufferAttribute(U, 2)); G.setIndex(new T.BufferAttribute(I, 1));
          var mesh = new T.Mesh(G, m); mesh.castShadow = mesh.receiveShadow = !m.userData.light; if (m.userData.noCast) mesh.castShadow = false; parent.add(mesh); made.push(mesh);
        }); bag.clear(); return made;
      }
    };
    return k;
  }

  /* ---------------- surfaces ---------------- */
  // Pictures arrive after the first frame; until then a plain grey dot stands in for each one.
  function pictures(aniso, changed) {
    var have = {}, left = 0, dot = document.createElement("canvas"); dot.width = dot.height = 2; var g = dot.getContext("2d");
    function load(name, colour) {
      if (have[name]) return have[name]; g.fillStyle = /_n$/.test(name) ? "#8080ff" : "#9a9a9a"; g.clearRect(0, 0, 2, 2); if (!/^(leaf|pine|plants)_/.test(name)) g.fillRect(0, 0, 2, 2); var c = document.createElement("canvas"); c.width = c.height = 2; c.getContext("2d").drawImage(dot, 0, 0);
      var t = have[name] = new T.Texture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; if (/^(person|lamp|plants_c)$/.test(name)) t.flipY = false; t.colorSpace = colour ? T.SRGBColorSpace : ""; t.needsUpdate = true; left++;
      var im = new Image(); im.onload = function () { t.dispose(); t.image = im; t.needsUpdate = true; if (t.ready) t.ready(); left--; changed(left); }; im.onerror = function () { left--; changed(left); }; im.src = (window.PICTURES && window.PICTURES[name]) || "tex/" + name + ".webp"; return t;
    }
    var HAS = { floor: "cnr", paint: "cnr", sheet: "cnr", steel: "cr", card: "cn", wood: "cn", plaster: "cn", cloth: "n", brick: "cn", bark: "c" };
    // Puts one surface's pictures on a material, taking the last ones off
    load.wear = function (m, name, bump) {
      var has = HAS[name]; m.map = has.indexOf("c") >= 0 ? load(name + "_c", true) : null; m.roughnessMap = has.indexOf("r") >= 0 ? load(name + "_r") : null;
      m.normalMap = has.indexOf("n") >= 0 && bump !== 0 ? load(name + "_n") : null; if (m.normalMap) m.normalScale.set(bump || 1, bump || 1); m.needsUpdate = true; return m;
    };
    // tile: how many metres one picture covers
    load.surface = function (name, tile, o) { var bump = o.bump; delete o.bump; var m = new T.MeshStandardMaterial(o); m.userData.tile = tile; return load.wear(m, name, bump); };
    return load;
  }

  /* ---------------- people ---------------- */
  function bytes(s, Type) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return new Type(a.buffer); }
  function unpack(d, mats, lift) { // packed numbers from shapes.js to a mesh shape
    var g = new T.BufferGeometry(), p = bytes(d.p, Int16Array), u = bytes(d.u, Int16Array), P = new Float32Array(p.length), U = new Float32Array(u.length), i; for (i = 0; i < p.length; i++) P[i] = p[i] / 16000; for (i = 0; i < u.length; i++) U[i] = u[i] / 8000;
    g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(bytes(d.n, Int8Array), 3, true)); g.setAttribute("uv", new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(bytes(d.i, Uint16Array), 1));
    if (d.s) { g.setAttribute("skinIndex", new T.BufferAttribute(bytes(d.s, Uint8Array), 4)); g.setAttribute("skinWeight", new T.BufferAttribute(bytes(d.w, Uint8Array), 4, true)); }
    d.g.forEach(function (q, k) { g.addGroup(q[1], q[2], k); }); return g;
  }
  var man = null, UP = V(0, 1, 0);
  // Where the joint goes when a two-part limb from S reaches for W, bending towards `pole`
  function reach(S, W, a, b, pole) { var d = W.clone().sub(S), l = Math.min(d.length(), (a + b) * .998), x, n, K; d.normalize(); x = (a * a - b * b + l * l) / (2 * l); n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); K = S.clone().addScaledVector(d, x).addScaledVector(n, Math.sqrt(Math.max(0, a * a - x * x))); return [K.clone().sub(S).normalize(), S.clone().addScaledVector(d, l).sub(K).normalize()]; }
  function axes(d, n) { d = d.clone().normalize(); n = n.clone().addScaledVector(d, -n.dot(d)).normalize(); return new T.Matrix4().makeBasis(d, n, d.clone().cross(n)); } // a hand: where it points, where the palm faces
  function figure(mats) {
    var D = window.SHAPES.man; if (!man) man = unpack(D);
    var at = function (a) { return V(a[0], a[1], a[2]); }, hd = D.hd.map(at), id = {}, bones = D.keep.map(function (n, i) { id[n] = i; var b = new T.Bone(), p = D.par[i]; b.position.copy(hd[i]); if (p >= 0) b.position.sub(hd[p]); return b; });
    bones.forEach(function (b, i) { if (D.par[i] >= 0) bones[D.par[i]].add(b); });
    var body = new T.SkinnedMesh(man, mats); body.add(bones[0]); body.updateMatrixWorld(true); body.bind(new T.Skeleton(bones)); body.castShadow = body.receiveShadow = true; body.frustumCulled = false;
    var Q = bones.map(function () { return new T.Quaternion(); }), P = hd.map(function (h) { return h.clone(); }), E = new T.Euler(0, 0, 0, "YXZ"), base = hd[0].clone();
    function turnTo(name, x, y, z) { Q[id[name]].setFromEuler(E.set(x || 0, y || 0, z || 0)); }
    function place() { for (var i = 0; i < P.length; i++) { var p = D.par[i]; if (p < 0) P[i].copy(base); else P[i].copy(hd[i]).sub(hd[p]).applyQuaternion(Q[p]).add(P[p]); } }
    function limb(a, b, c, target, pole) { a = id[a]; b = id[b]; c = id[c]; var u = hd[b].clone().sub(hd[a]), l = hd[c].clone().sub(hd[b]), r = reach(P[a], target, u.length(), l.length(), pole); Q[a].setFromUnitVectors(u.normalize(), r[0]); Q[b].setFromUnitVectors(l.normalize(), r[1]); }
    // o: hips [x, y, z] offset, hipTurn, lean, bend, twist, head [down, turn, tilt], hands and feet as places in metres
    body.pose = function (o) {
      base.copy(hd[0]).add(at(o.hips || [0, 0, 0])); turnTo("root", o.tip || 0, o.hipTurn || 0, 0); turnTo("spine03", (o.tip || 0) + (o.lean || 0) * .5, (o.twist || 0) * .5, 0); turnTo("spine01", (o.tip || 0) + (o.lean || 0), o.twist || 0, 0);
      var h = o.head || [0, 0, 0]; turnTo("neck01", (o.lean || 0) * .6 + h[0] * .45, (o.twist || 0) * .5 + h[1] * .5, h[2] || 0); turnTo("head", h[0], h[1], h[2] || 0); ["L", "R"].forEach(function (s) { Q[id["clavicle." + s]].copy(Q[id.spine01]); }); place();
      [["L", o.handL, 1], ["R", o.handR, -1]].forEach(function (q) { limb("upperarm01." + q[0], "lowerarm01." + q[0], "wrist." + q[0], at(q[1]), V(q[2] * (o.elbow || .5), -.6, -.75)); var w = id["wrist." + q[0]]; var d = hd[id["wrist." + q[0]]].clone().sub(hd[id["lowerarm01." + q[0]]]).normalize(), palm = { down: [0, -1, 0], in: [-q[2], -.25, 0], up: [-q[2] * .5, .8, 0] }[o.palm || "in"], aim = at(o.fingers || [0, -.12, 1]); aim.x *= q[2];
        Q[w].setFromRotationMatrix(axes(aim, at(palm)).multiply(axes(d, V(d.y * q[2], -d.x * q[2], 0)).transpose())); });
      [["L", o.footL || [.11, 0, .02], .25], ["R", o.footR || [-.11, 0, -.02], -.25]].forEach(function (q) { var f = at(q[1]), roll = q[1][3] || 0; f.y += hd[id["foot." + q[0]]].y; limb("upperleg01." + q[0], "lowerleg01." + q[0], "foot." + q[0], f, V(q[2] * .5, 0, 1)); Q[id["foot." + q[0]]].setFromEuler(E.set(roll, q[2], 0)); });
      bones[0].position.copy(base); bones.forEach(function (b, i) { var p = D.par[i]; if (p < 0) b.quaternion.copy(Q[i]); else b.quaternion.copy(Q[p]).invert().multiply(Q[i]); }); return body;
    };
    // A step cycle; d is metres walked
    body.walk = function (d, o) { var s = {}, k; for (k in o) s[k] = o[k]; ["L", "R"].forEach(function (q, i) { var f = d / 1.3 * 6.283 + i * Math.PI, z = Math.cos(f) * .30, up = Math.max(0, -Math.sin(f)); s["foot" + q] = [i ? -.1 : .1, up * .11, z, z < 0 ? up * .5 : -up * .15]; }); s.hips = [0, -.045 + Math.abs(Math.sin(d / 1.3 * 6.283)) * .03, 0]; return body.pose(s); };
    return body;
  }

  /* ---------------- trees, bushes and climbers: photographed twigs on flat cards ---------------- */
  // Each twig: where it starts, which way it grows, its length, its roll, and which way the light should see it facing
  function twigs(list) {
    var pos = [], nor = [], uv = [], idx = []; list.forEach(function (t, k) {
      var d = t[1].clone().normalize(), s = d.clone().cross(Math.abs(d.y) > .95 ? V(1, 0, 0) : UP).normalize().applyAxisAngle(d, t[3]).multiplyScalar(t[2] / 2), e = t[0].clone().addScaledVector(d, t[2]), n = t[4].clone().normalize();
      [t[0].clone().sub(s), t[0].clone().add(s), e.clone().add(s), e.clone().sub(s)].forEach(function (p) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); }); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
    }); return geo(pos, nor, uv, idx);
  }
  function tree(q, h, pine) {
    var list = [], wood = [], i, t, n, a;
    if (pine) {
      wood.push(pipe([[0, -.4, 0], [0, h * .5, 0]], h * .017, 2)); wood.push(pipe([[0, h * .5, 0], [0, h * .95, 0]], h * .008, 2));
      for (t = .1; t < .97; t += .045) { var r = (1 - t) * h * .3 + .14; n = Math.ceil(5 + (1 - t) * 8); for (i = 0; i < n; i++) { a = (i + q()) / n * 6.283; var d = V(Math.cos(a), -.18 + t * .55 + (q() - .5) * .25, Math.sin(a)); list.push([V(d.x * r * .1, t * h, d.z * r * .1), d, r * (.95 + q() * .35), (q() - .5) * (i % 3 ? .9 : 2.4), V(d.x * .7, .9, d.z * .7)]); } }
      for (i = 0; i < 3; i++) list.push([V(0, h * .9, 0), V(0, 1, 0), h * .13, i * 1.05, V(.3, 1, .3)]);
    } else {
      wood.push(pipe([[0, -.4, 0], [h * .01, h * .22, 0], [-h * .01, h * .5, h * .01]], h * .022, 4));
      for (i = 0; i < 6; i++) { a = i * 1.05 + q(); wood.push(pipe([[0, h * (.34 + i * .025), 0], [Math.cos(a) * h * .1, h * (.5 + i * .02), Math.sin(a) * h * .1], [Math.cos(a) * h * .19, h * (.62 + i * .03), Math.sin(a) * h * .19]], h * .008, 4, 5)); }
      for (i = 0; i < 150; i++) { var z = q() * 1.7 - .7, b = q() * 6.283, w = Math.sqrt(Math.max(0, 1 - z * z)), u = V(Math.cos(b) * w, z, Math.sin(b) * w), k = .15 + q() * .6; list.push([V(u.x * h * .25 * k, h * .68 + u.y * h * .24 * k, u.z * h * .25 * k), V(u.x + (q() - .5) * .9, u.y + q() * .5, u.z + (q() - .5) * .9), h * (.16 + q() * .07), q() * 6.3, V(u.x, u.y + .35, u.z)]); }
    }
    return { wood: wood, leaf: twigs(list) };
  }
  // Snow falling round the building, never inside it. One draw; the graphics chip moves the flakes.
  function snowfall(n, q, inside) {
    var p = new Float32Array(n * 3), i = 0, U = { t: { value: 0 }, px: { value: 400 } }; while (i < n) { var x = q() * 30 - 15, z = q() * 26 - 7; if (x > inside[0] && x < inside[1] && z > inside[2] && z < inside[3]) continue; p[i * 3] = x; p[i * 3 + 1] = q() * 9; p[i * 3 + 2] = z; i++; }
    var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3));
    var o = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: "uniform float t,px;void main(){vec3 p=position;float a=fract(p.x*7.13),b=fract(p.z*5.71);p.y=mod(p.y-t*(.5+a*.5),9.)-.4;p.x+=sin(t*.6+b*20.)*.3;p.z+=cos(t*.5+a*20.)*.2;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.6,projectionMatrix[1][1]*px*(.035+.045*b)/-m.z);}", fragmentShader: "void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.92,.96,1.),(1.-smoothstep(.15,.5,r))*.9);}" }));
    o.frustumCulled = false; o.time = U.t; o.px = U.px; return o;
  }

  /* ---------------- light from a photographed workshop, plus the theme's tube lights ---------------- */
  function surroundings(gl, pic, L) {
    var dome = new T.Scene(), sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { t: { value: pic }, k: { value: new T.Color(L.envTint) } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D t;uniform vec3 k;varying vec2 u;void main(){vec3 e=pow(texture2D(t,vec2(1.-u.x,u.y)).rgb,vec3(2.2));gl_FragColor=vec4(e/(1.03-e)*k,1.);}" });
    dome.add(new T.Mesh(new T.SphereGeometry(20, 48, 32), sky));
    [[L.neonA, 5, -14, 5, 2, 9, .7], [L.neonA, 5, 0, 5, -14, 12, .7], [L.neonB, 6, -13, 0, 4, 12, .5], [L.neonB, 6, 2, 0, -13, 12, .5]].forEach(function (q) { var m = new T.MeshBasicMaterial({ color: q[0], side: T.DoubleSide }); m.color.multiplyScalar(q[1] * L.strip); m = new T.Mesh(new T.PlaneGeometry(q[5], q[6]), m); m.position.set(q[2], q[3], q[4]); m.lookAt(0, q[3], 0); dome.add(m); });
    var pm = new T.PMREMGenerator(gl), t = pm.fromScene(dome, .01).texture; pm.dispose(); return t;
  }

  /* ---------------- the last pass ---------------- */
  function finish(gl, L) {
    if (!gl.extensions.has("EXT_color_buffer_float") && !gl.extensions.has("EXT_color_buffer_half_float")) return null;
    var tri = new T.PlaneGeometry(2, 2), eye = new T.Camera(), sc = new T.Scene(), m = new T.Mesh(tri); m.frustumCulled = false; sc.add(m);
    function target(ms) { return new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: ms || 0, depthBuffer: !!ms }); }
    var main = target(4); main.depthTexture = new T.DepthTexture(4, 4);
    var rt = [target(), target(), target(), target()], soft = [target(), target()], shade = [target(), target()], size = new T.Vector2();
    var mirror = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), eye2 = new T.PerspectiveCamera(), look = new T.Matrix4();
    function pass(u, code) { return new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 u;" + code }); }
    function v(x) { return { value: x === undefined ? null : x }; }
    var pick = pass({ a: v(), d: v(size) }, "uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(texture2D(a,u+o*d).rgb,vec3(6.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(1.1,2.1,l);}gl_FragColor=vec4(c*.25,1.);}");
    var down = pass({ a: v(), d: v(size) }, "uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(a,u+o*d).rgb,vec3(5.));}gl_FragColor=vec4(c*.25,1.);}");
    var blur = pass({ a: v(), d: v(new T.Vector2()) }, "uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316;c+=(texture2D(a,u+d*3.231).rgb+texture2D(a,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}");
    // How shut in each spot is by what stands next to it: the soft dark where things touch
    var nook = pass({ z: v(main.depthTexture), pi: v(new T.Matrix4()), pm: v(new T.Matrix4()), d: v(new T.Vector2()), R: v(.4) }, "uniform sampler2D z;uniform mat4 pi,pm;uniform vec2 d;uniform float R;vec3 at(vec2 q){vec4 p=pi*vec4(vec3(q,texture2D(z,q).r)*2.-1.,1.);return p.xyz/p.w;}void main(){if(texture2D(z,u).r>.9999){gl_FragColor=vec4(1.,-90.,0.,1.);return;}vec3 p=at(u),l=at(u-vec2(d.x,0.)),r=at(u+vec2(d.x,0.)),b=at(u-vec2(0.,d.y)),t=at(u+vec2(0.,d.y));vec3 ax=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,ay=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p,n=normalize(cross(ax,ay));vec2 k=min(vec2(pm[0][0],pm[1][1])*R/max(-p.z,.01)*.5,vec2(.16));float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,o=0.;for(int i=0;i<10;i++){float f=float(i),g=a+f*2.4;vec3 s=at(u+vec2(cos(g),sin(g))*k*(f+.6)/10.)-p;float e=length(s);o+=max(0.,dot(n,s)/max(e,1e-4)-.1)*(1.-smoothstep(R*.5,R*1.5,e));}gl_FragColor=vec4(clamp(1.-o*.2,0.,1.),p.z,0.,1.);}");
    var calm = pass({ a: v(), d: v(new T.Vector2()) }, "uniform sampler2D a;uniform vec2 d;void main(){vec2 c=texture2D(a,u).rg;float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture2D(a,u+d*float(i)).rg;float k=exp(-abs(q.g-c.g)*18./max(1.,-c.g*.35))*.9;s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}");
    var last = pass({ a: v(), b: v(), c: v(), o: v(), e: v(), on: v(1), dof: v(0), far: v(5), k: v(L.bloom), lo: v(new T.Color(L.shade)), hi: v(new T.Color(L.light)), v: v(L.vig) },
      "uniform sampler2D a,b,c,o,e;uniform float k,v,on,dof,far;uniform vec3 lo,hi;vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 s=texture2D(a,u).rgb;vec2 q=texture2D(o,u).rg;float hot=smoothstep(.9,2.,max(s.r,max(s.g,s.b)));" +
      "if(dof>0.){float f=clamp((abs(-q.g-far)/far-.16)*2.6,0.,1.)*dof;s=mix(s,texture2D(e,u).rgb,f);}s*=mix(1.,mix(q.r*q.r*.55+q.r*.45,1.,hot),on);" +
      "s=mix(s,vec3(dot(s,vec3(.33))),.05)+(texture2D(b,u).rgb*.6+texture2D(c,u).rgb)*k;s=film(s*1.02);float l=dot(s,vec3(.2126,.7152,.0722));s+=lo*(1.-smoothstep(0.,.45,l))*.07;s*=mix(vec3(1.),hi,smoothstep(.35,1.,l)*.45);vec2 w=u-.5;s*=1.-v*smoothstep(.25,.85,length(w)*1.25);" +
      "s=pow(clamp(s,0.,1.),vec3(1./2.2));s+=(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.012;gl_FragColor=vec4(s,1.);}");
    function run(mat, from, to, x, y) { if (from) mat.uniforms.a.value = from.texture; if (x != null) mat.uniforms.d.value.set(x, y); m.material = mat; gl.setRenderTarget(to); gl.render(sc, eye); }
    function smooth(pair, n) { for (var i = 0; i < n; i++) { run(blur, pair[0], pair[1], 1 / pair[0].width, 0); run(blur, pair[1], pair[0], 0, 1 / pair[0].height); } }
    return {
      rich: true, mirror: mirror.texture, look: look,
      tone: function (L) { var U = last.uniforms; U.k.value = L.bloom; U.lo.value.set(L.shade); U.hi.value.set(L.light); U.v.value = L.vig; },
      size: function (w, h) { main.setSize(w, h); size.set(1 / w, 1 / h); function s(t, q) { t.setSize(Math.max(8, w / q | 0), Math.max(8, h / q | 0)); } s(rt[0], 4); s(rt[1], 4); s(rt[2], 12); s(rt[3], 12); s(soft[0], 3); s(soft[1], 3); s(shade[0], 2); s(shade[1], 2); s(mirror, 2.5); },
      // The room as the floor sees it: same view from under the ground
      reflect: function (scene, cam, aim, hide) {
        eye2.position.set(cam.position.x, -cam.position.y, cam.position.z); eye2.up.set(0, 1, 0); eye2.lookAt(aim.x, -aim.y, aim.z); eye2.updateMatrixWorld(true); eye2.projectionMatrix.copy(cam.projectionMatrix); eye2.projectionMatrix.elements[9] *= -1; eye2.projectionMatrixInverse.copy(eye2.projectionMatrix).invert(); look.multiplyMatrices(eye2.projectionMatrix, eye2.matrixWorldInverse);
        var was = hide.map(function (o) { return o.visible; }); hide.forEach(function (o) { o.visible = false; }); gl.setRenderTarget(mirror); gl.render(scene, eye2); hide.forEach(function (o, i) { o.visible = was[i]; });
      },
      draw: function (scene, cam, far, dof) {
        gl.setRenderTarget(main); gl.render(scene, cam); run(pick, main, rt[0]); smooth(rt, 2);
        run(blur, rt[0], rt[3], 1 / rt[3].width, 0); run(blur, rt[3], rt[2], 0, 1 / rt[3].height); run(blur, rt[2], rt[3], 1 / rt[3].width, 0); run(blur, rt[3], rt[2], 0, 1 / rt[3].height);
        var U = last.uniforms; U.on.value = this.rich ? 1 : 0; U.dof.value = this.rich ? dof : 0; U.far.value = far;
        if (this.rich) {
          nook.uniforms.pi.value.copy(cam.projectionMatrixInverse); nook.uniforms.pm.value.copy(cam.projectionMatrix); nook.uniforms.R.value = Math.max(.05, Math.min(.5, far * .045)); run(nook, null, shade[0], 1 / shade[0].width, 1 / shade[0].height); run(calm, shade[0], shade[1], 1 / shade[0].width, 0); run(calm, shade[1], shade[0], 0, 1 / shade[0].height);
          if (dof) { run(down, main, soft[0]); smooth(soft, 2); }
        }
        U.o.value = shade[0].texture; U.e.value = soft[0].texture; U.b.value = rt[0].texture; U.c.value = rt[2].texture; run(last, main, null);
      }
    };
  }
  window.Kit = { soft: soft, rod: rod, turn: turn, drum: drum, pipe: pipe, cut: cut, welder: welder, pictures: pictures, unpack: unpack, twigs: twigs, tree: tree, snowfall: snowfall, figure: figure, surroundings: surroundings, finish: finish, rng: rng };
})();
