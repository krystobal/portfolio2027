"use client";

import { useEffect, useRef } from "react";
import { PREFS_EVENT } from "@/lib/prefs";

/**
 * “Soft matter” background (PRD §7.5). A static CSS gradient renders first and stays the
 * fallback; the WebGL field fades in after the page is idle. Raw WebGL (no library),
 * half resolution (the field is blurry by design), DPR capped at 1.5, 30 fps.
 * Not started with reduced motion, Save-Data, no WebGL, or software-only WebGL (no GPU).
 * A watchdog falls back to the CSS gradient if the first frames run slow.
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 bg;uniform vec3 c1;uniform vec3 c2;uniform float k;
float blob(vec2 p,vec2 c,float s){return exp(-pow(length(p-c)/s,2.)*1.7);}
void main(){
  vec2 uv=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 p=vec2(uv.x*a,uv.y);
  float b=sin(t*1.5707963)*.5+.5;
  vec2 p1=vec2(.10*a+.07*sin(t*.37),.36+.06*cos(t*.29));
  vec2 p2=vec2(.94*a+.06*cos(t*.31),.95+.05*sin(t*.41));
  vec2 p3=vec2(m.x*a,m.y);
  vec3 col=bg;
  col=mix(col,c1,blob(p,p1,.55+.04*b)*.42*k);
  col=mix(col,c2,blob(p,p2,.5+.03*b)*.34*k);
  col=mix(col,c1,blob(p,p3,.28+.03*b)*.20*k);
  gl_FragColor=vec4(col,1.);
}`;

const hex = (h: string): [number, number, number] => {
  const m = h.trim().replace("#", "");
  const n = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function BackgroundField() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = wrap.current!, canvas = cv.current!;
    const html = document.documentElement;
    const saveData = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || saveData) return;

    let gl: WebGLRenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let raf = 0, disposed = false;
    const t0 = performance.now();
    const mouse = { x: 0.6, y: 0.5, tx: 0.6, ty: 0.5 };
    let U: Record<string, WebGLUniformLocation | null> = {};

    const paused = () => html.hasAttribute("data-pause-motion") || document.hidden;
    let last = 0;
    const probe = { n: 0, sum: 0 };
    const stop = () => { disposed = true; cancelAnimationFrame(raf); root.removeAttribute("data-live"); gl?.getExtension("WEBGL_lose_context")?.loseContext(); gl = null; };

    function colors() {
      if (!gl || !prog) return;
      const cs = getComputedStyle(html);
      gl.uniform3fv(U.bg, hex(cs.getPropertyValue("--bg") || "#141210"));
      gl.uniform3fv(U.c1, hex("#f4250e"));
      gl.uniform3fv(U.c2, hex(cs.getPropertyValue("--sand") || "#c9b8a3"));
      gl.uniform1f(U.k, html.dataset.theme === "light" ? 0.55 : 1.0);
    }
    function size() {
      if (!gl) return;
      const dpr = Math.min(devicePixelRatio || 1, 1.5) * 0.5;
      canvas.width = Math.max(1, Math.round(innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(innerHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.r, canvas.width, canvas.height);
    }
    function draw(now: number) {
      raf = 0;
      if (!gl || disposed) return;
      if (now - last < 32) { if (!paused()) raf = requestAnimationFrame(draw); return; }
      if (probe.n < 45 && last) { probe.sum += now - last; probe.n++; if (probe.n === 45 && probe.sum / 45 > 45) { stop(); return; } }
      last = now;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      gl.uniform1f(U.t, (now - t0) / 1000);
      gl.uniform2f(U.m, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!paused()) raf = requestAnimationFrame(draw);
    }
    const play = () => { if (!raf && !paused() && gl && !disposed) raf = requestAnimationFrame(draw); };

    function init() {
      if (disposed) return;
      gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: true });
      if (!gl) return;
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) { gl = null; return; }
      const sh = (type: number, src: string) => { const s = gl!.createShader(type)!; gl!.shaderSource(s, src); gl!.compileShader(s); return s; };
      prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      U = Object.fromEntries(["r", "t", "m", "bg", "c1", "c2", "k"].map((n) => [n, gl!.getUniformLocation(prog!, n)]));
      size(); colors();
      gl.uniform1f(U.t, 0); gl.uniform2f(U.m, mouse.x, mouse.y); gl.drawArrays(gl.TRIANGLES, 0, 3);
      root.setAttribute("data-live", "");
      play();
    }

    const onMove = (e: PointerEvent) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; play(); };
    const onResize = () => { size(); play(); };
    const onTheme = () => { setTimeout(() => { colors(); if (gl && !raf) { gl.drawArrays(gl.TRIANGLES, 0, 3); play(); } }, 30); };
    const onLost = (e: Event) => { e.preventDefault(); root.removeAttribute("data-live"); gl = null; };

    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const handle = idle ? idle(init, { timeout: 2500 }) : window.setTimeout(init, 1200);

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("resize", onResize, { passive: true });
    addEventListener("cn:theme", onTheme);
    addEventListener(PREFS_EVENT, play);
    document.addEventListener("visibilitychange", play);
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (idle) (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback?.(handle as number); else clearTimeout(handle);
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", onResize);
      removeEventListener("cn:theme", onTheme);
      removeEventListener(PREFS_EVENT, play);
      document.removeEventListener("visibilitychange", play);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <>
      <div ref={wrap} className="bg-field" aria-hidden="true"><canvas ref={cv} /></div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
