/* The night-shift room: a small WebGL2 player with no library behind it.
   The room was modelled and lit in Blender. Each lamp was baked on its own, so this file only has to add them up:
   colour = surface x (lamp 1 x how far it is on + lamp 2 x ...). That is cheap enough for a budget phone.
   Night.load(canvas, folder, small, anyway, look) gives back a player; store.js and factory.js tell it what to show.
   look.phone, look.laptop and look.calendar draw what the screens and the wall calendar say; look.paper names a picture for the open register. */
(function () {
  "use strict";
  var DEG = Math.PI / 180;
  /* ---------- small maths ---------- */
  function mul(a, b) { var o = new Float32Array(16), i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function look(eye, at) { var f = unit(sub(at, eye)), s = unit(cross(f, [0, 0, 1])), u = cross(s, f); return new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1]); }
  function lens(fov, aspect, near, far, sx, sy) { var t = 1 / Math.tan(fov * DEG / 2); return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, -sx, -sy, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]); }
  function spin(axis, deg, o) { var c = Math.cos(deg * DEG), s = Math.sin(deg * DEG), x = axis[0], y = axis[1], z = axis[2], t = 1 - c, m = [t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0]; // turns about a line through o
    return new Float32Array(m.concat([o[0] - (m[0] * o[0] + m[4] * o[1] + m[8] * o[2]), o[1] - (m[1] * o[0] + m[5] * o[1] + m[9] * o[2]), o[2] - (m[2] * o[0] + m[6] * o[1] + m[10] * o[2]), 1])); }
  var ONE = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  /* ---------- shaders ---------- */
  var HEAD = "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n";
  var TONE = "vec3 film(vec3 x){x=max(x,0.);vec3 y=(x*(x*.22+.03)+.002)/(x*(x*.22+.30)+.06)-.0333;return clamp(y*1.2305,0.,1.);}vec3 show(vec3 c){c=film(c);return mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));}\n";
  var ROOM_V = HEAD + "layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aM;layout(location=3)in vec2 aU;layout(location=4)in vec2 aL;layout(location=5)in float aO;\n" +
    "uniform mat4 uV,uM;uniform float uMir;uniform vec4 uMelt,uA[48],uB[48];out vec3 vP,vN;out vec2 vU,vL;out float vO;flat out vec4 vA,vB;\n" +
    "void main(){int m=int(aM+.5);vA=uA[m];vB=uB[m];vec4 p=uM*vec4(aP/6000.,1.);if(uMelt.w>0.&&abs(p.z-.1)<.003&&(p.y>3.19||p.x<.008))p.z=0.;vP=p.xyz;vN=mat3(uM)*aN;vU=aU*vB.y;vL=aL;vO=aO;p.z*=uMir;gl_Position=uV*p;if(uMir<0.&&vB.w>.5)gl_Position=vec4(2.,2.,2.,1.);}";
  var ROOM_F = HEAD + "in vec3 vP,vN;in vec2 vU,vL;in float vO;flat in vec4 vA,vB;uniform sampler2DArray uT;uniform sampler2D uAt,uL0,uL1,uL2,uE,uR;uniform vec3 uC[8];uniform vec4 uS;uniform vec3 uEye,uSun;uniform float uGate,uMir,uRef,uTop;uniform vec4 uMelt;uniform vec2 uPx;uniform float uMine;uniform mat4 uBox;uniform vec4 uHalf;out vec4 o;\n" + TONE +
    "float under(vec3 p){vec3 q=(uBox*vec4(p,1.)).xyz;vec2 d=abs(q.xy)-uHalf.xy;float a=length(max(d,0.))+min(max(d.x,d.y),0.);float h=max(-q.z,0.);return uHalf.w*(1.-smoothstep(-.03-h*.5,.045+h*.9,a))*exp(-h*3.2);}" +
    "float blocked(vec3 p){float b=0.;for(int i=0;i<5;i++){float z=uHalf.z*(float(i)+.5)/5.;vec3 q0=(uBox*vec4(p,1.)).xyz;vec3 d=(uBox*vec4(-uSun,0.)).xyz;float t=(z-q0.z)/max(d.z,.05);if(t<.0)continue;vec2 e=abs(q0.xy+d.xy*t)-uHalf.xy;b=max(b,smoothstep(.012,-.012,max(e.x,e.y)));}return b*step(.001,uHalf.w);}\n" +
    "float melt(vec3 p){if(length(p.xz-uMelt.xy)<uMelt.z&&p.y<3.194&&p.y>3.)return 1.;float fl=step(p.z,.004)*step(.016,p.x),bw=step(3.184,p.y),lw=step(p.x,.016);if(fl+bw+lw<.5&&(p.y<3.06||p.x<2.6))return 1.;float a;if(fl>.5&&p.y<3.18){vec2 q=max(vec2(p.x-1.9,1.75-p.y),0.)/vec2(2.25,1.72);a=1.-smoothstep(.34,.98,length(q));}else{float s=lw>.5?max(2.1-p.y,0.)/2.05:max(p.x-2.35,0.)/1.8;float t=max(p.z-1.35,0.)/1.40;a=1.-smoothstep(.16,.96,length(vec2(s,t)));}return a;}\n" +
    "vec3 env(vec3 r,float l){vec3 c=vec3(2.3,1.35,1.25);vec3 a=(vec3(4.2,3.2,2.75)-vP)/r,b=-vP/r;vec3 m=max(a,b);float d=min(min(m.x,m.y),m.z);vec3 q=normalize(vP+r*max(d,0.)-c);vec2 u=vec2(atan(q.x,q.y)/6.28318+.5,acos(clamp(q.z,-1.,1.))/3.14159);vec2 dx=vec2(0.);vec3 e=textureLod(uE,u,l).rgb;e*=e*6.;return mix(vec3(dot(e,vec3(.3,.55,.15)))*vec3(1.05,1.,.92),e,.15);}\n" +
    "void main(){if(uMir<0.&&vP.z<.002)discard;if(vP.z>uTop||uMelt.w>0.&&vP.z>1.97&&vP.y<.3995&&vP.x>.0085&&vP.x<.36)discard;vec3 al;if(vB.x<-.5){vec4 t=texture(uAt,vU);if(t.a<.5)discard;al=t.rgb;}else al=texture(uT,vec3(vU,vB.x)).rgb;al*=vA.rgb;\n" +
    "vec4 a=texture(uL0,vL),b=texture(uL1,vL);a*=a;b*=b;vec3 c=texture(uL2,vL).rgb;c*=c;c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.2);float z=vP.z;float s=vP.y<2.6||vP.x>2.4||vP.x<.55?dot(uS,vec4(.25)):z<.6?uS.x:z<1.05?uS.y:z<1.5?uS.z:uS.w;\n" +
    "float k=max(vP.x-.03,0.)/uSun.x;float g=smoothstep(uGate+.012,uGate-.012,vP.z-uSun.z*k);if(uGate<=0.)g=0.;vec3 gN=normalize(vN);float oc=vO;if(uHalf.w>0.&&uMine<.5&&gN.z>.8){g*=1.-blocked(vP);oc*=1.-.72*under(vP);}\n" +
    "vec3 E=a.x*uC[0]+a.y*uC[1]+a.z*uC[2]+a.w*uC[3]+b.x*s*uC[4]+b.y*uC[5]+c*uC[7];E*=oc;E+=b.z*g*uC[6]*mix(1.,vO,.5);\n" +
    "vec3 N=normalize(vN),V=normalize(uEye-vP);float nv=clamp(dot(N,V),0.,1.);vec3 R=reflect(-V,N);float r=vA.w,m=vB.z;float open=clamp(a.x*1.3+.05,0.,1.)*vO;\n" +
    "vec3 F0=mix(vec3(.04),al,m);vec3 F=F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.);vec3 sp=vec3(0.);if(uMir>0.){if(vB.w>.5&&uRef>.5){vec2 q=gl_FragCoord.xy*uPx;vec3 e=vec3(0.);for(int i=0;i<4;i++){float t=float(i)-1.5;e+=textureLod(uR,q+vec2(t*.7,mod(float(i),2.)-.5)*uPx*6.,1.6).rgb;}e*=.25;sp=e*e*4.*(F*.9+.035);}else sp=env(R,r*5.)*F*open;}\n" +
    "vec3 col=al*E*(1.-m*.72)+sp;if(uMir<0.){o=vec4(sqrt(col*.25),1.);return;}float A=uMelt.w>0.?melt(vP):1.;o=vec4(show(col)*A,A);}";
  var FLAT_V = HEAD + "layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;uniform mat4 uV,uM;uniform float uMir;out vec4 vC;out vec3 vP;void main(){vec4 p=uM*vec4(aP,1.);vP=p.xyz;p.z*=uMir;vC=aC;gl_Position=uV*p;}";
  var FLAT_F = HEAD + "in vec4 vC;in vec3 vP;uniform vec3 uEye;uniform vec4 uK;uniform sampler2D uAt;uniform int uHow;uniform float uMir,uGate;uniform vec3 uSun;out vec4 o;\n" + TONE +
    "float seam(float v,float s){float w=fwidth(v);return (1.-smoothstep(.006,.006+w*1.4,abs(fract(v/s+.5)-.5)*s))*clamp(.05/max(w,.0001),0.,1.);}void main(){vec4 c;if(uHow==1){c=texture(uAt,vC.xy);c.rgb=mix(uK.rgb,c.rgb*(1.+.0*vC.z),uK.a);}" +                       // a screen
    "else if(uHow==2){vec2 q=vC.xy;q.x=max(abs(q.x)-vC.z,0.)/(1.-vC.z);float d=length(q);c=vec4(uK.rgb*uK.a*pow(max(1.-d,0.),3.),0.);}" +   // a glow
    "else if(uHow==3){float e=min(vC.x,1.-vC.x);float a=smoothstep(0.,.5,e)*(1.-vC.y)*(1.-vC.y);c=vec4(uK.rgb*uK.a*a*vC.z,0.);}" +         // a beam of morning light
    "else if(uHow==5){vec3 d=vP-uEye;float t=max(vP.z,0.)/max(-d.z/length(d),.02);vec2 g=vP.xy+d.xy/length(d)*t;float f=clamp(-g.x/7.,0.,1.);float e=1.;if(g.x>-1.5)e-=.10*max(seam(g.y,.6),seam(g.x+.3,.6));else if(g.x>-1.66)e+=.02;else{e-=.075;if(g.x>-1.76)e-=.10;if(abs(g.x+4.1)<.07&&fract(g.y/1.9)<.55)e+=.075;}c=vec4(uK.rgb*mix(e,1.,f*f*.75),1.);}" +   // the street outside
    "else if(uHow==4){vec3 t=texture(uAt,vC.xy).rgb;c=vec4(show(t*t*uK.rgb),1.);}else c=vec4(uK.rgb,1.);if(uMir<0.){if(vP.z<.002)discard;o=vec4(c.rgb*.5,1.);return;}o=c;}";
  var COPY_V = HEAD + "out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0.,1.);}";
  var COPY_F = HEAD + "in vec2 u;uniform sampler2D uAt;uniform float uGrey;out vec4 o;void main(){o=texture(uAt,u);if(uGrey>0.)o=o.rrrr;}";
  var MIX_F = HEAD + "in vec2 u;uniform sampler2D uAt;uniform vec3 uC[8];out vec4 o;void main(){vec3 s=vec3(0.);for(int i=0;i<8;i++){vec2 q=(vec2(float(i%4),float(i/4))+clamp(u,vec2(.004,.008),vec2(.996,.992)))/vec2(4.,2.);vec3 c=texture(uAt,q).rgb;s+=c*c*uC[i];}o=vec4(sqrt(clamp(s/6.,0.,1.)),1.);}";
  // Close-ups fade out on every side: the finished picture is multiplied by this. On a phone only the top and the bottom fade
  var EDGE_F = HEAD + "in vec2 u;uniform vec4 uF;uniform vec2 uK;out vec4 o;void main(){vec2 p=vec2(u.x,1.-u.y);float m;if(uK.y>.5)m=smoothstep(uF.x,uF.y,p.y)*(1.-smoothstep(uF.z,uF.w,p.y));else{vec2 q=pow(abs(p-uF.xy)/uF.zw,vec2(3.));m=1.-smoothstep(.50,1.,pow(q.x+q.y,1./3.));}o=vec4(mix(1.,m,uK.x));}";
  var DUST_V = HEAD + "layout(location=0)in vec4 aP;uniform mat4 uV;uniform float uTime,uPt,uGate;uniform vec3 uSun;out float a;void main(){vec3 p=aP.xyz;p.x+=.05*sin(uTime*.31+aP.w*9.);p.y+=.05*sin(uTime*.23+aP.w*17.);p.z=mod(p.z-uTime*.012*(.5+fract(aP.w*3.)),2.3);float k=(p.x-.03)/uSun.x,z=p.z-uSun.z*k,y=p.y-uSun.y*k;a=smoothstep(uGate,uGate-.08,z)*step(.5,y)*step(y,2.5)*(.35+.65*fract(aP.w*7.));gl_Position=uV*vec4(p,1.);gl_PointSize=max(1.,uPt*(.6+fract(aP.w*5.))/gl_Position.w);}";
  var DUST_F = HEAD + "in float a;uniform float uK;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vec3(1.,.96,.97)*max(1.-d,0.)*a*uK,0.);}";

  function load(canvas, base, small, anyway, look_) {
    var gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", stencil: false, failIfMajorPerformanceCaveat: !anyway });   // without a graphics chip the room would stutter, so the page shows pictures of it instead
    if (!gl || typeof DecompressionStream === "undefined") return Promise.reject(new Error("no webgl2"));
    var P = {}, N = small ? 1024 : 1536, meta, rooms, tiles, atlas, paper, L = [], pano, envT, dyn = {}, mirror = null, mats, W = 0, H = 0, view, proj, eye = [0, 0, 0], VP, dead = false;
    // Setting up is cut into small steps with a pause after each, so the page keeps scrolling while the room gets ready
    function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms || 0); }); }
    function steps(list) { return list.reduce(function (p, step) { return p.then(wait).then(function () { if (gl.isContextLost()) throw new Error("lost"); return step(); }); }, Promise.resolve()); }
    var quiet = gl.getExtension("KHR_parallel_shader_compile");
    function program(v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var x = gl.createShader(q[0]); gl.shaderSource(x, q[1]); gl.compileShader(x); gl.attachShader(p, x); }); gl.linkProgram(p); return { p: p, u: {} }; }
    function ready(o) {
      if (quiet && !gl.isContextLost() && !gl.getProgramParameter(o.p, quiet.COMPLETION_STATUS_KHR)) return wait(16).then(function () { return ready(o); });
      if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(o.p) || "shader"); var n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var q = gl.getActiveUniform(o.p, i).name.replace("[0]", ""); o.u[q] = gl.getUniformLocation(o.p, q); }
    }
    var aniso = gl.getExtension("EXT_texture_filter_anisotropic"), maxA = aniso ? Math.min(small ? 4 : 8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
    function tex(w, h, mip, wrap) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t; }
    function target(t) { var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; }
    var PLAIN = { colorSpaceConversion: "none", premultiplyAlpha: "none" };
    function image(n) { // decoded away from the page's own thread, where the browser can
      function old() { return new Promise(function (ok, no) { var i = new Image(); i.decoding = "async"; i.onload = function () { ok(i); }; i.onerror = function () { no(new Error(n)); }; i.src = base + n; }); }
      return window.createImageBitmap ? fetch(base + n).then(function (r) { if (!r.ok) throw new Error(n); return r.blob(); }).then(function (b) { return createImageBitmap(b, PLAIN); }).catch(old) : old();
    }
    function bytes(n) { return fetch(base + n).then(function (r) { if (!r.ok) throw new Error(n); return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }); }

    /* ---------- unpacking ---------- */
    function open(buf) {
      var dv = new DataView(buf), jl = dv.getUint32(0, true), u8 = new Uint8Array(buf); meta = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + jl))); var at = 4 + jl, n = meta.points;
      function plane(count, parts) { var t = count * parts, out = new Int32Array(t), lo = at, hi = at + t; for (var c = 0; c < parts; c++) { var v = 0; for (var i = 0; i < count; i++) { var k = c * count + i, z = u8[lo + k] | u8[hi + k] << 8; v = (v + (z >> 1 ^ -(z & 1))) & 65535; out[k] = v; } } at += 2 * t; return out; }
      var p = plane(n, 3), no = plane(n, 3), m = plane(n, 1), o = plane(n, 1), u = plane(n, 2), l = plane(n, 2), ix = plane(meta.corners, 1), vb = new ArrayBuffer(n * 20), d = new DataView(vb);
      for (var i = 0; i < n; i++) { var q = i * 20; d.setUint16(q, p[i], true); d.setUint16(q + 2, p[n + i], true); d.setUint16(q + 4, p[2 * n + i], true); d.setUint8(q + 6, no[i] & 255); d.setUint8(q + 7, no[n + i] & 255); d.setUint8(q + 8, no[2 * n + i] & 255); d.setUint8(q + 9, m[i]); d.setUint16(q + 10, u[i], true); d.setUint16(q + 12, u[n + i], true); d.setUint16(q + 14, l[i], true); d.setUint16(q + 16, l[n + i], true); d.setUint8(q + 18, o[i]); }
      return { v: vb, i: Uint16Array.from(ix) };
    }
    function solid(vb, ib) { // the room's own layout
      var a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, vb, gl.STATIC_DRAW); [[0, 3, gl.SHORT, false, 0], [1, 3, gl.BYTE, true, 6], [2, 1, gl.UNSIGNED_BYTE, false, 9], [3, 2, gl.SHORT, false, 10], [4, 2, gl.UNSIGNED_SHORT, true, 14], [5, 1, gl.UNSIGNED_BYTE, true, 18]].forEach(function (q) { gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], q[2], q[3], 20, q[4]); });
      if (ib) { var e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ib, gl.STATIC_DRAW); } gl.bindVertexArray(null); return { a: a, b: b, n: ib ? ib.length : vb.byteLength / 20 };
    }
    // A loose piece: faces are [four corners, facing, surface name, four picture positions]; it takes its light from one spot of the light picture
    function pack(faces, spot) {
      var n = faces.length * 6, vb = new ArrayBuffer(n * 20), d = new DataView(vb), q = 0; faces.forEach(function (f) { var m = names[f[2]], k = 1 / meta.mats[m].k; [0, 1, 2, 0, 2, 3].forEach(function (c) { var p = f[0][c], u = f[3] ? f[3][c] : [p[0] + p[1], p[2] + p[1]]; for (var i = 0; i < 3; i++) { d.setInt16(q + i * 2, Math.round(p[i] * 6000), true); d.setInt8(q + 6 + i, Math.round(f[1][i] * 127)); } d.setUint8(q + 9, m); d.setInt16(q + 10, Math.max(-32767, Math.min(32767, Math.round(u[0] * k))), true); d.setInt16(q + 12, Math.max(-32767, Math.min(32767, Math.round(u[1] * k))), true); d.setUint16(q + 14, spot[0] * 65535, true); d.setUint16(q + 16, spot[1] * 65535, true); d.setUint8(q + 18, 255); q += 20; }); }); return vb;
    }
    var names = {};
    function boxFaces(x0, x1, y0, y1, z0, z1, m) { function f(a, b, c, d, n) { return [[a, b, c, d], n, m]; } var p = function (i, j, k) { return [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0]; }; return [f(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), [0, -1, 0]), f(p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1), [1, 0, 0]), f(p(0, 1, 0), p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), [-1, 0, 0]), f(p(1, 1, 0), p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), [0, 1, 0]), f(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), [0, 0, 1]), f(p(0, 1, 0), p(1, 1, 0), p(1, 0, 0), p(0, 0, 0), [0, 0, -1])]; }
    function plain(list) { var a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.bindVertexArray(null); return { a: a, b: b, n: list.length / 7 }; }
    function quad(c, uv, out) { [0, 1, 2, 0, 2, 3].forEach(function (i) { out.push(c[i][0], c[i][1], c[i][2], uv[i][0], uv[i][1], uv[i][2] || 0, uv[i][3] || 0); }); return out; }
    var UV = [[0, 1], [1, 1], [1, 0], [0, 0]];

    /* ---------- pictures ---------- */
    function sheetTiles(img) { // sixteen repeating surfaces from one picture, four by four
      var q = img.width / 4, rim = q / 64, k = q - 2 * rim, n = meta.layers.length, T = gl.TEXTURE_2D_ARRAY, t = gl.createTexture(), g, list = []; tiles = t; gl.bindTexture(T, t); gl.texStorage3D(T, Math.floor(Math.log2(q)) + 1, gl.SRGB8_ALPHA8, q, q, n);
      function drawn(x, y) { if (!g) { var c = document.createElement("canvas"); c.width = c.height = q; g = c.getContext("2d", { willReadFrequently: true }); } g.drawImage(img, x, y, k, k, 0, 0, q, q); return g.getImageData(0, 0, q, q); }
      function cut(i) { var x = (i % 4) * q + rim, y = (i >> 2) * q + rim; return (window.createImageBitmap ? createImageBitmap(img, x, y, k, k, { resizeWidth: q, resizeHeight: q, resizeQuality: "medium", premultiplyAlpha: "none", colorSpaceConversion: "none" }) : Promise.reject()).then(function (b) { if (b.width !== q) throw 0; return b; }).catch(function () { return drawn(x, y); }).then(function (b) { gl.bindTexture(T, t); gl.texSubImage3D(T, 0, 0, 0, i, q, q, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); }); }
      for (var i = 0; i < n; i++) list.push(cut.bind(null, i)); return steps(list).then(function () { gl.bindTexture(T, t); gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (aniso) gl.texParameterf(T, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxA); });
    }
    function picture(img, srgb, mip) { var t = tex(0, 0, mip); gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxA); } return t; }
    // Four grey pictures of light become one with four channels
    function lamps(list) {
      var t = tex(N, N, true), f = target(t), v = gl.createVertexArray(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); L.push(t);
      return steps(list.map(function (im, i) { return function () {
        gl.activeTexture(gl.TEXTURE0); var q = picture(im, false, im.width > N); gl.viewport(0, 0, N, N); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(P.copy.p); gl.uniform1i(P.copy.u.uAt, 0); gl.uniform1f(P.copy.u.uGrey, list.length > 1 ? 1 : 0); gl.bindVertexArray(v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (list.length === 1) gl.colorMask(true, true, true, true); else gl.colorMask(i === 0, i === 1, i === 2, i === 3); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.deleteTexture(q); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
      }; })).then(function () { gl.deleteFramebuffer(f); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); });
    }
    // Something that changes: a phone, a laptop, a calendar page
    function live(name, w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"), t = tex(0, 0, true), key; dyn[name] = { t: t, set: function (s) { var k = JSON.stringify(s); if (k === key) return; key = k; draw(g, w, h, s); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxA); } }; }

    var things = {}, scale = {};
    function furnish() {
      var S = meta.screens, r = meta.room, sp = meta.spots, c = [], B = 0.12; meta.mats.forEach(function (m, i) { names[m.n] = i; });
      var A = new Float32Array(48 * 4), Bm = new Float32Array(48 * 4); meta.mats.forEach(function (m, i) { A.set([m.c[0], m.c[1], m.c[2], m.r], i * 4); Bm.set([m.layer, m.k, m.m, m.n === "floor" ? 1 : 0], i * 4); }); mats = { a: A, b: Bm };
      // the slice through the building
      function face(p) { quad(p, UV, c); } var x1 = r.W, y1 = r.D, h = r.H, y0 = 0, d = r.door;
      face([[-B, y1, h], [x1, y1, h], [x1, y1 + B, h], [-B, y1 + B, h]]); face([[-B, y0, h], [0, y0, h], [0, y1, h], [-B, y1, h]]); face([[x1, y1, -B], [x1, y1 + B, -B], [x1, y1 + B, h], [x1, y1, h]]); face([[-B, y0, -B], [0, y0, -B], [0, y0, h], [-B, y0, h]]); face([[-B, y0, -B], [x1, y0, -B], [x1, y0, 0], [-B, y0, 0]]); face([[x1, y0, -B], [x1, y1 + B, -B], [x1, y1 + B, 0], [x1, y0, 0]]); var k = .0118, z = .1005; face([[0, y1 - k, 0], [x1, y1 - k, 0], [x1, y1 - k, z], [0, y1 - k, z]]); face([[0, y1 - k, z], [x1, y1 - k, z], [x1, y1, z], [0, y1, z]]); [[0, d[0]], [d[1], y1]].forEach(function (e) { face([[k, e[0], 0], [k, e[1], 0], [k, e[1], z], [k, e[0], z]]); face([[0, e[0], z], [k, e[0], z], [k, e[1], z], [0, e[1], z]]); });   // the skirting boards, which the room file leaves out
      things.cut = plain(c);
      things.out = plain(quad([[-B, d[0], 0], [-B, d[1], 0], [-B, d[1], d[2]], [-B, d[0], d[2]]], UV, []));
      ["phone", "laptop", "calendar", "register"].forEach(function (k) { if (S[k]) things[k] = plain(quad(S[k], UV, [])); });
      // tube light and shelf lights: a bright bar each, and the glow round it
      var t = S.tube, bar = []; function rod(x, y, z, w, s, out) { var a = w / 2; [[0, -1, 0], [0, 0, -1], [0, 0, 1]].forEach(function (n) { var f = n[1] ? [[x - a, y - s, z - s], [x + a, y - s, z - s], [x + a, y - s, z + s], [x - a, y - s, z + s]] : [[x - a, y - s, z + s * n[2]], [x + a, y - s, z + s * n[2]], [x + a, y + s, z + s * n[2]], [x - a, y + s, z + s * n[2]]]; quad(f, UV, out); }); } rod(t[0], t[1], t[2], t[3], t[4], bar); things.tube = plain(bar);
      things.strips = S.strips.map(function (q) { var b = []; rod(q[0], q[1], q[2], q[3], .0035, b); return plain(b); });
      function glow(x, y, z, w, h, core) { return plain(quad([[x - w, y, z - h], [x + w, y, z - h], [x + w, y, z + h], [x - w, y, z + h]], [[-1, -1, core], [1, -1, core], [1, 1, core], [-1, 1, core]], [])); }
      things.tubeGlow = glow(t[0], t[1] - .05, t[2], 1.15, .5, .5); things.stripGlow = S.strips.map(function (q) { return glow(q[0], q[1] - .03, q[2] - .02, .95, .16, .78); }); var m = S.phone, cx = (m[0][0] + m[2][0]) / 2, cy = (m[0][1] + m[2][1]) / 2, cz = (m[0][2] + m[2][2]) / 2; things.phoneGlow = glow(cx, cy - .02, cz, .26, .3, 0); m = S.laptop; if (m) things.laptopGlow = glow((m[0][0] + m[2][0]) / 2, m[0][1] - .03, (m[0][2] + m[2][2]) / 2, .42, .34, .3);
      // a scanner's red line, drawn where the page says; it is moved into place, not rebuilt
      things.scan = plain(quad([[-.058, 0, -.0011], [.058, 0, -.0011], [.058, 0, .0011], [-.058, 0, .0011]], UV, [])); things.scanGlow = glow(0, -.004, 0, .10, .05, .5);
      // clock hands: pointing at twelve
      var k = S.clock; function hand(w, a, b, y) { return solid(pack(boxFaces(k[0] - w / 2, k[0] + w / 2, k[1] - y - .002, k[1] - y, k[2] - b, k[2] + a, "black"), sp.dial)); } things.hour = hand(.011, .082, .018, 0); things.minute = hand(.0075, .124, .022, .003);
      // the box on the table: four flaps, a strip of tape, a label
      var b = meta.box, w = b.w, dd = b.d, bh = b.h, M = b.M; function place(faces) { return faces.map(function (f) { return [f[0].map(function (p) { return [0, 1, 2].map(function (i) { return M[i][0] * p[0] + M[i][1] * p[1] + M[i][2] * p[2] + b.o[i]; }); }), [0, 1, 2].map(function (i) { return M[i][0] * f[1][0] + M[i][1] * f[1][1] + M[i][2] * f[1][2]; }), f[2], f[3]]; }); } function pt(x, y, z) { return [0, 1, 2].map(function (i) { return M[i][0] * x + M[i][1] * y + M[i][2] * z + b.o[i]; }); } function dir(x, y, z) { return [0, 1, 2].map(function (i) { return M[i][0] * x + M[i][1] * y + M[i][2] * z; }); }
      var e = .003, hem = function (y) { return boxFaces(-w / 2 - .0022, w / 2 + .0022, y, y + .006, bh - .0004, bh + e, "card"); }; things.flaps = [[boxFaces(-w / 2, -w / 2 + dd / 2 - .004, -dd / 2 + .004, dd / 2 - .004, bh, bh + e, "card"), dir(0, 1, 0), pt(-w / 2, 0, bh), -1], [boxFaces(w / 2 - dd / 2 + .004, w / 2, -dd / 2 + .004, dd / 2 - .004, bh, bh + e, "card"), dir(0, 1, 0), pt(w / 2, 0, bh), 1], [boxFaces(-w / 2 - .0022, w / 2 + .0022, -dd / 2 - .0022, -.0008, bh + e, bh + 2 * e, "card").concat(hem(-dd / 2 - .0022)), dir(1, 0, 0), pt(0, -dd / 2, bh), 1], [boxFaces(-w / 2 - .0022, w / 2 + .0022, .0008, dd / 2 + .0022, bh + e, bh + 2 * e, "card").concat(hem(dd / 2 - .0038)), dir(1, 0, 0), pt(0, dd / 2, bh), -1]].map(function (f) { var g = solid(pack(place(f[0]), sp.lid)); g.axis = f[1]; g.o = f[2]; g.s = f[3]; return g; });
      things.tapeAt = function (k) { return pack(place(boxFaces(-w / 2 - .001, -w / 2 + (w + .002) * k, -.024, .024, bh + 2 * e, bh + 2 * e + .0008, "tape")), sp.lid); }; things.tape = solid(things.tapeAt(1)); var lx = .03, ly = -.075, lw = .1, lh = .15, a = [404 / 1024, 680 / 1024, 0, 414 / 1024]; things.stick = solid(pack(place([[[[lx - lh / 2, ly - lw / 2 + .06, bh + .0078], [lx + lh / 2, ly - lw / 2 + .06, bh + .0078], [lx + lh / 2, ly + lw / 2 + .06, bh + .0078], [lx - lh / 2, ly + lw / 2 + .06, bh + .0078]], [0, 0, 1], "print", [[a[1], a[3]], [a[1], a[2]], [a[0], a[2]], [a[0], a[3]]]]]), sp.lid));
      // the label coming out of the printer: out of the slot, over the edge, then flat on the table
      var q = S.label, o = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2, q[0][2]], side = unit(sub(q[1], q[0])), out = S.label_dir, path = [], top = o[2] - (S.table || .7612), R = 24, i, s; for (i = 0; i <= 60; i++) { s = i / 60 * .19; var y1_, z1_, bend = .034; if (s < .012) { y1_ = s; z1_ = o[2]; } else { var g2 = Math.min(1, (s - .012) / .125); y1_ = .012 + bend * Math.sin(g2 * 1.9) + Math.max(0, s - .137) * .9 + g2 * g2 * .02; z1_ = o[2] - (top - .0015) * (1 - Math.pow(1 - g2, 1.7)); } path.push([y1_, z1_]); }
      function along(s) { var k = Math.max(0, Math.min(59.999, s / .19 * 60)), i = Math.floor(k), f = k - i; return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f]; }
      things.labelAt = function (k) { var len = .15, outL = len * k + .004, F = [], a0 = 404 / 1024, a1 = 680 / 1024, v1 = 414 / 1024; for (var i = 0; i < R; i++) { var s0 = outL * i / R, s1 = outL * (i + 1) / R, p0 = along(s0), p1 = along(s1), u0 = Math.max(0, 1 - (outL - s0) / len), u1 = Math.max(0, 1 - (outL - s1) / len), tx = p1[0] - p0[0], tz = p1[1] - p0[1], l = Math.hypot(tx, tz) || 1, n = [out[0] * -tz / l, out[1] * -tz / l, tx / l]; function c(p, e) { return [o[0] + side[0] * .05 * e + out[0] * p[0], o[1] + side[1] * .05 * e + out[1] * p[0], p[1]]; } var va_ = v1 * (1 - Math.max(0, Math.min(1, (outL - s1) / len))), vb_ = v1 * (1 - Math.max(0, Math.min(1, (outL - s0) / len))); F.push([[c(p1, -1), c(p1, 1), c(p0, 1), c(p0, -1)], n, "print", [[a0, va_], [a1, va_], [a1, vb_], [a0, vb_]]]); } return pack(F, sp.printer); }; things.label = solid(things.labelAt(1));
      // morning light in the air
      var bm = [], sn = meta.sun, nB = small ? 7 : 12; for (i = 0; i < nB; i++) { var yb = d[0] + .06 + (d[1] - d[0] - .12) * i / (nB - 1), LL = 3.6; quad([[.05, yb, 0], [.05 + sn[0] * LL, yb + sn[1] * LL, sn[2] * LL], [.05 + sn[0] * LL, yb + sn[1] * LL, d[2] + sn[2] * LL], [.05, yb, d[2]]], [[0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 0, 1]], bm); } things.beam = plain(bm); things.beamBuf = bm;
      var du = [], rs = 7; function rnd() { rs = rs * 16807 % 2147483647; return rs / 2147483647; } for (i = 0; i < (small ? 90 : 170); i++) du.push(.1 + rnd() * 3.2, .5 + rnd() * 2.6, rnd() * 2.2, rnd()); var va = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(du), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null); things.dust = { a: va, n: du.length / 4 };
      live("phone", 360, 740, look_.phone); if (S.laptop) live("laptop", 1000, 625, look_.laptop); live("calendar", 300, 420, look_.calendar);
      envT = tex(256, 128, true, gl.REPEAT); envT.f = target(envT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    /* ---------- drawing ---------- */
    var out = null;   // while the room gets ready it is drawn out of sight, into this
    function done() { // comes back when the graphics chip has finished what it was given; the page is free meanwhile
      var f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); return new Promise(function (ok) { (function look() { if (!f || gl.isContextLost() || performance.now() - t > 4000 || gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED) { gl.deleteSync(f); ok(); } else setTimeout(look, 8); })(); });
    }
    function warm(s) { // the first picture is slow, because the chip prepares itself for it: draw it out of sight, then time a second one. Answers with the milliseconds one picture takes
      var k = Math.min(1, Math.sqrt(1e6 / (canvas.width * canvas.height))), w = Math.round(canvas.width * k), h = Math.round(canvas.height * k), n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(), f = gl.createFramebuffer(), t;
      gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); out = { f: f, w: w, h: h };
      draw(s); return done().then(function () { t = performance.now(); draw(s); return done(); }).then(function () { t = (performance.now() - t) / (k * k); out = null; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteRenderbuffer(c); gl.deleteRenderbuffer(d); return t; });
    }
    function draw(s) {
      if (dead || !W) return; var C = s.lights, open_ = 1 + .3 * (s.edge ? s.edge.k : 0), order = ["fill", "moon", "phone", "laptop", "strips", "tube", "sun", "sky"], uc = new Float32Array(24), ue = new Float32Array(24), sm = (s.shelves[0] + s.shelves[1] + s.shelves[2] + s.shelves[3]) / 4; order.forEach(function (n, i) { var c = C[n], k = scale.light[n] * open_, e = scale.pano[n] * open_; for (var j = 0; j < 3; j++) { uc[i * 3 + j] = c[j] * k; ue[i * 3 + j] = c[j] * e * (n === "strips" ? sm : n === "sun" || n === "sky" ? s.open : 1); } });
      s.wall = light(things.wall, uc); if (things.page) s.page = light(things.page, uc); ["phone", "laptop", "calendar"].forEach(function (k) { if (dyn[k]) dyn[k].set(s[k]); });
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, envT.f); gl.viewport(0, 0, 256, 128); gl.useProgram(P.mix.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pano); gl.uniform1i(P.mix.u.uAt, 0); gl.uniform3fv(P.mix.u.uC, ue); gl.bindVertexArray(P.none); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, envT); gl.generateMipmap(gl.TEXTURE_2D);
      // camera
      eye = s.eye; view = look(s.eye, s.at); proj = lens(s.fov, W / H, .08, 40, s.shift[0], s.shift[1]); VP = mul(proj, view); gl.enable(gl.DEPTH_TEST);
      if (mirror) { gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.f); gl.viewport(0, 0, mirror.w, mirror.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); room(s, uc, -1); bright(s, -1); gl.bindTexture(gl.TEXTURE_2D, mirror.t); gl.generateMipmap(gl.TEXTURE_2D); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null); gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); room(s, uc, 1); bright(s, 1); air(s); if (s.edge && s.edge.k > 0) { gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ZERO, gl.SRC_ALPHA); gl.useProgram(P.edge.p); gl.uniform4fv(P.edge.u.uF, s.edge.f); gl.uniform2f(P.edge.u.uK, s.edge.k, s.edge.slim ? 1 : 0); gl.bindVertexArray(P.none); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); }
    }
    function room(s, uc, mir) {
      var u = P.room.u; gl.useProgram(P.room.p); gl.uniformMatrix4fv(u.uV, false, VP); gl.uniformMatrix4fv(u.uM, false, ONE); gl.uniform1f(u.uMir, mir); gl.uniform3fv(u.uC, uc); gl.uniform4fv(u.uS, s.shelves); gl.uniform3fv(u.uEye, s.eye); gl.uniform3fv(u.uSun, meta.sun); gl.uniform1f(u.uGate, s.gate); gl.uniform1f(u.uTop, 9); gl.uniform1f(u.uRef, mirror ? 1 : 0); gl.uniform2f(u.uPx, 1 / canvas.width, 1 / canvas.height); gl.uniform1f(u.uMine, 0); gl.uniform4f(u.uMelt, meta.screens.clock[0], meta.screens.clock[2], .19, mir > 0 && s.melt ? 1 : 0);
      var bx = meta.box, mv = ONE; if (s.box) { var c0 = names[s.cloth], c1 = names.order; if (c0 != null && c1 != null) { mats.a.copyWithin(c1 * 4, c0 * 4, c0 * 4 + 4); mats.b.copyWithin(c1 * 4, c0 * 4, c0 * 4 + 4); } mv = place3(s.move); } gl.uniformMatrix4fv(u.uBox, false, s.box ? inside(mv) : ONE); gl.uniform4f(u.uHalf, bx.w / 2, bx.d / 2, bx.h, s.box ? 1 : 0); gl.uniform4fv(u.uA, mats.a); gl.uniform4fv(u.uB, mats.b);
      [[uTi, gl.TEXTURE_2D_ARRAY, tiles, "uT"], [1, gl.TEXTURE_2D, atlas, "uAt"], [2, gl.TEXTURE_2D, L[0], "uL0"], [3, gl.TEXTURE_2D, L[1], "uL1"], [4, gl.TEXTURE_2D, L[2], "uL2"], [5, gl.TEXTURE_2D, envT, "uE"], [6, gl.TEXTURE_2D, mir > 0 && mirror ? mirror.t : envT, "uR"]].forEach(function (q) { gl.activeTexture(gl.TEXTURE0 + q[0]); gl.bindTexture(q[1], q[2]); gl.uniform1i(u[q[3]], q[0]); });
      gl.bindVertexArray(rooms.a); var r = meta.ranges; function part(k) { gl.drawElements(gl.TRIANGLES, r[k][1], gl.UNSIGNED_SHORT, r[k][0] * 2); } part("always");
      if (s.open < 1) { gl.uniformMatrix4fv(u.uM, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, s.gate, 1])); gl.uniform1f(u.uTop, meta.room.door[2] + .02); part("shut"); gl.uniform1f(u.uTop, 9); gl.uniformMatrix4fv(u.uM, false, ONE); }
      if (s.box) { gl.uniform1f(u.uMine, 1); gl.uniformMatrix4fv(u.uM, false, mv); part("day"); }
      function loose(o, m) { gl.uniformMatrix4fv(u.uM, false, m || ONE); gl.bindVertexArray(o.a); gl.drawArrays(gl.TRIANGLES, 0, o.n); }
      var c = meta.screens.clock, o = [c[0], c[1], c[2]]; gl.uniform1f(u.uMine, 1); loose(things.hour, spin([0, 1, 0], s.minutes / 720 * 360, o)); loose(things.minute, spin([0, 1, 0], s.minutes / 60 * 360, o));
      if (s.label > 0) { if (things.labelK !== s.label) { things.labelK = s.label; gl.bindBuffer(gl.ARRAY_BUFFER, things.label.b); gl.bufferData(gl.ARRAY_BUFFER, things.labelAt(s.label), gl.DYNAMIC_DRAW); } loose(things.label); }
      if (s.box) { things.flaps.forEach(function (f, i) { var k = Math.max(0, Math.min(1, s.flaps * 2 - (i > 1 ? 1 : 0))), open = i > 1 ? 122 : 108; loose(f, mul(mv, spin(f.axis, f.s * (1 - k) * open, f.o))); }); if (s.tape > 0) { if (things.tapeK !== s.tape) { things.tapeK = s.tape; gl.bindBuffer(gl.ARRAY_BUFFER, things.tape.b); gl.bufferData(gl.ARRAY_BUFFER, things.tapeAt(s.tape), gl.DYNAMIC_DRAW); } loose(things.tape, mv); } if (s.stick > 0) loose(things.stick, mul(mv, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, (1 - s.stick) * .16, 1]))); }
      gl.bindVertexArray(null);
    }
    // The box can leave the table: moved by d, turned by rz, tipped by tip
    function place3(m) { if (!m) return ONE; var o = meta.box.o, a = spin([0, 0, 1], m.rz || 0, o), t = spin([1, 0, 0], m.tip || 0, o), r = mul(a, t); r[12] += m.d[0]; r[13] += m.d[1]; r[14] += m.d[2]; return r; }
    function inside(m) { var M = meta.box.M, o = meta.box.o, w = mul(m, new Float32Array([M[0][0], M[1][0], M[2][0], 0, M[0][1], M[1][1], M[2][1], 0, M[0][2], M[1][2], M[2][2], 0, o[0], o[1], o[2], 1])), r = new Float32Array(16), i, j; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) r[i * 4 + j] = w[j * 4 + i]; for (j = 0; j < 3; j++) r[12 + j] = -(r[j] * w[12] + r[4 + j] * w[13] + r[8 + j] * w[14]); r[15] = 1; return r; }
    // How much each lamp gives at one spot of the light picture, read once
    function reading(uv, list) { // how much of each lamp falls on one spot of the wall
      var c = document.createElement("canvas"), out = []; c.width = c.height = 1; var g = c.getContext("2d", { willReadFrequently: true }); function at(k, n) { return Math.min(n - 1, Math.floor(k * n)); }
      list.forEach(function (im, i) { g.drawImage(im, at(uv[0], im.width), at(uv[1], im.height), 1, 1, 0, 0, 1, 1); var p = [].slice.call(g.getImageData(0, 0, 1, 1).data, 0, 3).map(function (v) { return v * v / 65025; }); if (i < 7) out[i] = p[0]; else p.forEach(function (v, j) { out[8 + j] = v; }); }); return out;
    }
    function light(v, uc) { var g = .3 * v[8] + .55 * v[9] + .15 * v[10]; return [0, 1, 2].map(function (j) { var e = 0; for (var i = 0; i < 6; i++) e += v[i] * uc[i * 3 + j]; return e + (g * .8 + v[8 + j] * .2) * uc[21 + j]; }); }
    var uTi = 0;
    function flat(o, how, k, t) { var u = P.flat.u; gl.uniform1i(u.uHow, how); gl.uniform4f(u.uK, k[0], k[1], k[2], k[3] == null ? 1 : k[3]); if (t) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); } gl.bindVertexArray(o.a); gl.drawArrays(gl.TRIANGLES, 0, o.n); }
    function bright(s, mir) {
      var u = P.flat.u; gl.useProgram(P.flat.p); gl.uniformMatrix4fv(u.uV, false, VP); gl.uniformMatrix4fv(u.uM, false, ONE); gl.uniform1f(u.uMir, mir); gl.uniform1i(u.uAt, 0);
      if (mir > 0 && !s.melt) flat(things.cut, 0, s.cut); if (s.gate > 0) { gl.uniform3fv(u.uEye, s.eye); flat(things.out, 5, s.outside); } flat(things.phone, 1, [.035, .02, .035, s.phoneOn], dyn.phone.t); if (things.laptop) flat(things.laptop, 1, [.03, .018, .03, s.laptopOn], dyn.laptop.t); flat(things.calendar, 4, s.wall, dyn.calendar.t); if (things.register) flat(things.register, 4, s.page, paper);
      if (s.scan) { gl.uniformMatrix4fv(u.uM, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, s.scan[0], s.scan[1], s.scan[2], 1])); flat(things.scan, 0, [1, .08, .16]); gl.uniformMatrix4fv(u.uM, false, ONE); }
      var a = s.tube, off = s.hue.off; if (a > 0 || !s.melt) flat(things.tube, 0, off.map(function (v) { return v + (1 - v) * a; })); things.strips.forEach(function (o, i) { var k = s.shelves[i], c = s.hue.bar; if (k > 0) flat(o, 0, [c[0] * k, c[1] * k, c[2] * k]); });
    }
    function air(s) { // glow and beams are added on top, nothing hides behind them
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); var hu = s.hue; function halo(o, c, k) { if (k > 0) flat(o, 2, [c[0], c[1], c[2], k]); } halo(things.tubeGlow, hu.tube, .42 * s.tube); things.stripGlow.forEach(function (o, i) { halo(o, hu.strip, .16 * s.shelves[i]); }); halo(things.phoneGlow, hu.phone, .5 * s.phoneGlow); if (things.laptopGlow) halo(things.laptopGlow, hu.laptop, .2 * s.laptopGlow); if (s.scan) { gl.uniformMatrix4fv(P.flat.u.uM, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, s.scan[0], s.scan[1], s.scan[2], 1])); halo(things.scanGlow, [1, .06, .14], 1.1 * s.scan[3]); gl.uniformMatrix4fv(P.flat.u.uM, false, ONE); }
      if (s.beam > 0) { if (things.beamG !== s.gate) { things.beamG = s.gate; var b = things.beamBuf, d = meta.room.door[2], sn = meta.sun[2] * 3.6; for (var i = 0; i < b.length; i += 7) { var top = b[i + 3] > .5, far = b[i + 4] > .5; b[i + 2] = (top ? Math.min(d, s.gate) : 0) + (far ? sn : 0); } gl.bindBuffer(gl.ARRAY_BUFFER, things.beam.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b), gl.DYNAMIC_DRAW); } flat(things.beam, 3, [hu.beam[0], hu.beam[1], hu.beam[2], (small ? .06 : .036) * s.beam]);
        var u = P.dust.u; gl.useProgram(P.dust.p); gl.uniformMatrix4fv(u.uV, false, VP); gl.uniform1f(u.uTime, s.time); gl.uniform1f(u.uPt, canvas.height * .011); gl.uniform1f(u.uGate, s.gate); gl.uniform3fv(u.uSun, meta.sun); gl.uniform1f(u.uK, .55 * s.beam); gl.bindVertexArray(things.dust.a); gl.drawArrays(gl.POINTS, 0, things.dust.n); }
      gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
    }
    function size(w, h, dpr, shine) {
      W = w; H = h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); if (mirror) { gl.deleteTexture(mirror.t); gl.deleteFramebuffer(mirror.f); gl.deleteRenderbuffer(mirror.d); mirror = null; }
      if (shine) { var mw = Math.round(canvas.width / 2), mh = Math.round(canvas.height / 2), t = tex(mw, mh, true), f = target(t), d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, mw, mh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); mirror = { t: t, f: f, d: d, w: mw, h: mh }; }
    }
    // Where a point of the room lands on the page, in CSS pixels
    function spot(p) { var x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12], y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13], w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; return [(x / w * .5 + .5) * W, (.5 - y / w * .5) * H, w]; }

    P.room = program(ROOM_V, ROOM_F); P.flat = program(FLAT_V, FLAT_F); P.copy = program(COPY_V, COPY_F); P.mix = program(COPY_V, MIX_F); P.dust = program(DUST_V, DUST_F); P.edge = program(COPY_V, EDGE_F); P.none = gl.createVertexArray();
    var set = small ? "s/" : "", lampNames = ["fill", "moon", "phone", "laptop", "strips", "tube", "sun", "sky"];
    return Promise.all([bytes("room.bin"), image(set + "tiles.webp"), image("prints.webp"), image("around.webp"), fetch(base + "scale.json").then(function (r) { return r.json(); }), look_.paper ? image(look_.paper) : null].concat(lampNames.map(function (n) { return image(set + n + ".webp"); }))).then(function (r) {
      var lit = r.slice(6); scale = r[4];
      return steps([function () { var g = open(r[0]); rooms = solid(g.v, g.i); }].concat(["room", "flat", "copy", "mix", "dust", "edge"].map(function (n) { return function () { return ready(P[n]); }; }), [
        function () { return sheetTiles(r[1]); }, function () { atlas = picture(r[2], true, true); }, function () { pano = picture(r[3], false, false); },
        function () { return lamps(lit.slice(0, 4)); }, function () { return lamps(lit.slice(4, 7)); }, function () { return lamps(lit.slice(7)); }, furnish,
        function () { things.wall = reading(meta.spots.calendar, lit); if (r[5]) { paper = picture(r[5], false, true); things.page = reading(meta.spots.register, lit); } r.forEach(function (b) { if (b && b.close) b.close(); }); }
      ])).then(function () { return { draw: draw, warm: warm, size: size, spot: spot, meta: meta, gl: gl, stop: function () { dead = true; } }; });
    });
  }
  window.Night = { load: load };
})();
