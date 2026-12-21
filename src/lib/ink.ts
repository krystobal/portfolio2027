// @ts-nocheck — WebGL plumbing; kept untyped on purpose for size. Public API is typed in InkField.tsx.
/**
 * Ink-in-water engine (v0.5), from preview “A3 · Sumi cloud”.
 * Stable-fluids simulation (WebGL2): ink is denser than water, so it sinks and billows.
 *
 * Rhythm: every [data-ink] section sets how much ink may show behind it:
 *   clear → max 8 %   cloud → max 26 %   deep → a strong mid-tone (20–28 %) that pours in as the section arrives.
 * These caps are per pixel, so text contrast is guaranteed whatever the simulation does
 * (see globals.css for the matching text tokens per level).
 */
export const LEVELS = { clear: 0.08, cloud: 0.26, deep: 0.28 } as const;
const DEFAULT_CAP = 0.08;
const CFG = { time: 0.5, gravity: 60, vort: 5, velDis: 0.9, dyeDis: 0.03, sharp: 0.35, dropPush: 80, dropInk: 2.4, dropRad: 0.0042, cursor: 2.5, cursorInk: 0.02, every: 10, stir: 2.2 };

export function createInk(cv) {
  const gl = cv.getContext("webgl2", { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;
  const lin = !!gl.getExtension("OES_texture_float_linear");
  const small = innerWidth < 820 || matchMedia("(pointer: coarse)").matches;
  const SIM = small ? 96 : 128, DYE = small ? 512 : 768;

  const VS = `#version 300 es
in vec2 p;out vec2 v,vL,vR,vT,vB;uniform vec2 tx;void main(){v=p*.5+.5;vL=v-vec2(tx.x,0);vR=v+vec2(tx.x,0);vT=v+vec2(0,tx.y);vB=v-vec2(0,tx.y);gl_Position=vec4(p,0,1);}`;
  const H = `#version 300 es
precision highp float;in vec2 v,vL,vR,vT,vB;out vec4 o;`;
  const F = {
    splat: H + `uniform sampler2D u;uniform vec3 c;uniform vec2 pt;uniform float r,asp;void main(){vec2 d=v-pt;d.x*=asp;o=vec4(texture(u,v).xyz+c*exp(-dot(d,d)/r),1);}`,
    adv: H + `uniform sampler2D vel,src;uniform vec2 tx;uniform float dt,dis;void main(){vec2 c=v-dt*texture(vel,v).xy*tx;o=texture(src,c)/(1.+dis*dt);}`,
    div: H + `uniform sampler2D u;void main(){float L=texture(u,vL).x,R=texture(u,vR).x,T=texture(u,vT).y,B=texture(u,vB).y;o=vec4(.5*(R-L+T-B),0,0,1);}`,
    curl: H + `uniform sampler2D u;void main(){float L=texture(u,vL).y,R=texture(u,vR).y,T=texture(u,vT).x,B=texture(u,vB).x;o=vec4(.5*(R-L-T+B),0,0,1);}`,
    vort: H + `uniform sampler2D u,cu;uniform float k,dt;void main(){float L=texture(cu,vL).x,R=texture(cu,vR).x,T=texture(cu,vT).x,B=texture(cu,vB).x,C=texture(cu,v).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=k*C;f.y*=-1.;o=vec4(texture(u,v).xy+f*dt,0,1);}`,
    pres: H + `uniform sampler2D p,d;void main(){o=vec4((texture(p,vL).x+texture(p,vR).x+texture(p,vT).x+texture(p,vB).x-texture(d,v).x)*.25,0,0,1);}`,
    grad: H + `uniform sampler2D p,u;void main(){float L=texture(p,vL).x,R=texture(p,vR).x,T=texture(p,vT).x,B=texture(p,vB).x;o=vec4(texture(u,v).xy-vec2(R-L,T-B),0,1);}`,
    sink: H + `uniform sampler2D u,dy;uniform float g,dt;void main(){float d=texture(dy,v).x;o=vec4(texture(u,v).xy+vec2(0.,-g*d*dt),0,1);}`,
    clr: H + `uniform sampler2D u;uniform float k;void main(){o=k*texture(u,v);}`,
    show: H + `uniform sampler2D u;uniform vec3 bg,ink;uniform float tr,sh,T,cap0;uniform vec4 S[8];uniform int N;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
 float d=texture(u,v).x;d=1.-exp(-d*2.2);d=mix(d,smoothstep(.04,.55,d),sh);
 float cap=cap0,deep=0.;
 for(int i=0;i<8;i++){if(i>=N)break;vec4 s=S[i];
  float e=.012+.035*n(vec2(v.x*4.+s.x*7.,T*.12))+d*.05;           // billowy, ink-driven edge
  float m=(1.-smoothstep(s.x-e,s.x+e,v.y))*smoothstep(s.y-e,s.y+e,v.y);
  cap=mix(cap,s.z,m);deep=max(deep,m*s.w);}
 float a=min(d*.6,cap);
 float da=clamp(.20+d*.08+.02*n(v*6.+T*.05),0.,.28);               // deep: strong mid-tone, never darker than its cap
 a=mix(a,da,deep);
 a=mix(a,1.,tr*smoothstep(0.,.3,d+tr*1.3-.25));                    // page transition: ink fills the screen
 o=vec4(mix(bg,ink,clamp(a,0.,1.)),1);}`,
  };
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const vsh = sh(gl.VERTEX_SHADER, VS), P = {};
  try {
    for (const k in F) { const p = gl.createProgram(); gl.attachShader(p, vsh); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F[k])); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm.replace(/\[0\]$/, "")] = gl.getUniformLocation(p, nm); } P[k] = { p, u }; }
  } catch (e) { console.warn("Ink disabled:", e); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function fbo(w, h) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = lin ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, b, w, h }; }
  const dbl = (w, h) => { let a = fbo(w, h), b = fbo(w, h); return { get r() { return a; }, get w() { return b; }, swap() { [a, b] = [b, a]; }, W: w, H: h }; };
  let vel, dye, prs, dv, cu;
  function init() { const asp = innerWidth / innerHeight; const sw = Math.round(SIM * Math.max(asp, 1)), shh = Math.round(SIM / Math.min(asp, 1)), dw = Math.round(DYE * Math.max(asp, 1)), dh = Math.round(DYE / Math.min(asp, 1)); vel = dbl(sw, shh); prs = dbl(sw, shh); dv = fbo(sw, shh); cu = fbo(sw, shh); dye = dbl(dw, dh); }
  const ratio = Math.min(devicePixelRatio || 1, 1.25);
  function size() { cv.width = Math.round(innerWidth * ratio); cv.height = Math.round(innerHeight * ratio); }
  size(); init();

  function run(k, target, set) {
    const { p, u } = P[k]; gl.useProgram(p); let unit = 0;
    for (const n in set) { const v = set[n]; if (!(n in u)) continue;
      if (v && v.t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.uniform1i(u[n], unit++); }
      else if (n === "N") gl.uniform1i(u[n], v);
      else if (typeof v === "number") gl.uniform1f(u[n], v);
      else if (v.length === 2) gl.uniform2fv(u[n], v);
      else if (v.length === 3) gl.uniform3fv(u[n], v);
      else gl.uniform4fv(u[n], v); }
    if (target) { gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.b); }
    else { gl.viewport(0, 0, cv.width, cv.height); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }
  function splat(x, y, dx, dy, amt, rad) {
    const asp = innerWidth / innerHeight, pt = [x / innerWidth, 1 - y / innerHeight];
    run("splat", vel.w, { u: vel.r, c: [dx, -dy, 0], pt, r: rad, asp }); vel.swap();
    if (amt > 0) { run("splat", dye.w, { u: dye.r, c: [amt, amt, amt], pt, r: rad * 0.8, asp }); dye.swap(); }
  }
  function drop(x, y, big = true) {
    // An irregular cluster, not a disc: a heavy core plus off-centre lobes with sideways shear,
    // so the vorticity has asymmetry to grab and the ink curls into tendrils as it sinks.
    const k = big ? 1 : 0.45, R = Math.random;
    splat(x, y - 14 * k, (R() - 0.5) * 30 * k, CFG.dropPush * k, CFG.dropInk * 0.55 * k, CFG.dropRad * 0.55 * k);
    const lobes = 3 + Math.floor(R() * 3);
    for (let i = 0; i < lobes; i++) {
      const a = R() * Math.PI * 2, d = (8 + R() * 22) * k;
      splat(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, Math.cos(a) * CFG.dropPush * (0.2 + R() * 0.3) * k,
        CFG.dropPush * (0.3 + R() * 0.5) * k, CFG.dropInk * (0.15 + R() * 0.25) * k, CFG.dropRad * (0.2 + R() * 0.35) * k);
    }
    for (const sd of [-1, 1]) splat(x + sd * (10 + R() * 8) * k, y, sd * CFG.dropPush * (0.1 + R() * 0.2) * k, CFG.dropPush * 0.25 * k, 0, CFG.dropRad * 0.8 * k);
  }
  let tr = 0, trDir = 0, timeBoost = 1, trDone = null;
  function step(dt) {
    const tx = [1 / vel.W, 1 / vel.H];
    run("sink", vel.w, { u: vel.r, dy: dye.r, g: CFG.gravity, dt }); vel.swap();
    run("curl", cu, { u: vel.r, tx }); run("vort", vel.w, { u: vel.r, cu, k: CFG.vort, dt, tx }); vel.swap();
    run("div", dv, { u: vel.r, tx }); run("clr", prs.w, { u: prs.r, k: 0.8 }); prs.swap();
    for (let i = 0; i < 20; i++) { run("pres", prs.w, { p: prs.r, d: dv, tx }); prs.swap(); }
    run("grad", vel.w, { p: prs.r, u: vel.r, tx }); vel.swap();
    run("adv", vel.w, { vel: vel.r, src: vel.r, tx, dt, dis: CFG.velDis }); vel.swap();
    run("adv", dye.w, { vel: vel.r, src: dye.r, tx, dt, dis: trDir < 0 ? 1.4 : tr > 0 ? 0 : CFG.dyeDis }); dye.swap();
  }

  // ---- sections → per-pixel caps ----
  const S = new Float32Array(32); let N = 0, centreLevel = "clear";
  const poured = new WeakSet();
  function readSections() {
    N = 0; const vh = innerHeight; centreLevel = "clear";
    for (const el of document.querySelectorAll("[data-ink]")) {
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
      const lvl = el.getAttribute("data-ink"); const cap = LEVELS[lvl] ?? DEFAULT_CAP;
      if (r.top <= vh / 2 && r.bottom >= vh / 2) centreLevel = lvl;
      let deep = 0;
      if (lvl === "deep") {
        deep = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.55)));     // pours in as the section arrives
        if (deep > 0.15 && !poured.has(el)) { poured.add(el); const n = 3 + Math.floor(Math.random() * 2), top = Math.max(8, r.top + 10); for (let i = 0; i < n; i++) setTimeout(() => drop(innerWidth * (0.08 + (i + Math.random() * 0.8) / n * 0.84), top + Math.random() * 40, Math.random() > 0.35), i * (280 + Math.random() * 500)); }
      }
      if (N < 8) { S.set([1 - r.top / vh, 1 - r.bottom / vh, cap, deep], N * 4); N++; }
    }
  }

  // ---- colours ----
  let bg = [0, 0, 0], ink = [1, 1, 1];
  function colours() {
    const cs = getComputedStyle(document.documentElement);
    const hex = cs.getPropertyValue("--bg").trim().replace("#", "");
    bg = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    ink = cs.getPropertyValue("--ink-rgb").split(",").map((v) => +v / 255);
  }
  colours();

  // ---- input ----
  let mx = null, my = 0, lastY = scrollY, amb = 0;
  const onMove = (e) => { if (e.pointerType === "touch") return; if (mx !== null) { const dx = e.clientX - mx, dy = e.clientY - my; if (Math.hypot(dx, dy) > 1) splat(e.clientX, e.clientY, dx * CFG.cursor, dy * CFG.cursor, CFG.cursorInk, 0.0004); } mx = e.clientX; my = e.clientY; };
  const onDown = (e) => { if (e.target.closest?.("a,button,input,textarea,select,label,dialog,.pg-canvas")) return; drop(e.clientX, e.clientY, false); };
  const onScroll = () => { const d = Math.max(-60, Math.min(60, scrollY - lastY)); lastY = scrollY; if (Math.abs(d) < 1) return; for (let i = 0; i < 2; i++) splat(innerWidth * Math.random(), innerHeight * (0.2 + Math.random() * 0.6), 0, -d * CFG.stir, 0, 0.003); };
  const onResize = () => { size(); init(); };
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onResize);
  addEventListener("cn:theme", colours);

  // ---- loop ----
  let raf = 0, last = performance.now(), T = 0, running = true;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.max(1e-4, Math.min(1 / 30, (now - last) / 1000)); last = now;
    T += dt;
    readSections();
    if ((amb += dt) > CFG.every && centreLevel !== "clear") { amb = 0; drop(innerWidth * (0.3 + Math.random() * 0.6), innerHeight * (0.12 + Math.random() * 0.4), false); }
    step(dt * CFG.time * timeBoost);
    if (trDir) {
      tr += trDir * dt * 1.4;
      if (tr >= 1 && trDir > 0) { tr = 1; trDir = 0; trDone?.(); trDone = null; }
      if (tr <= 0 && trDir < 0) { tr = 0; trDir = 0; timeBoost = 1; cv.style.zIndex = ""; }
    }
    run("show", null, { u: dye.r, bg, ink, tr, sh: CFG.sharp, T, cap0: DEFAULT_CAP, S, N });
  }
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); running = false; } else if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } };
  document.addEventListener("visibilitychange", onVis);
  drop(innerWidth * 0.66, innerHeight * 0.26, true); // the opening drop, into the hero
  raf = requestAnimationFrame(frame);

  return {
    level: () => centreLevel,
    drop,
    /** Page transition, part 1: ink fills the screen. Resolves when covered. */
    cover() {
      cv.style.zIndex = "260"; timeBoost = 3; trDir = 1;
      for (let i = 0; i < 6; i++) drop(innerWidth * (0.08 + i * 0.17), innerHeight * 0.12, true);
      return new Promise((res) => { trDone = res; setTimeout(res, 1200); });
    },
    /** Page transition, part 2: the ink clears from the new page. */
    reveal() { trDir = -1; },
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove); removeEventListener("pointerdown", onDown); removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize); removeEventListener("cn:theme", colours); document.removeEventListener("visibilitychange", onVis);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
