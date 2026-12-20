"use client";

import { useEffect, useRef } from "react";

/**
 * Warm background field (PRD §7.4): two slow light blooms (signal red, sand) drifting on a canvas.
 * v0.3: no on/off setting. It stays still with reduced motion (CSS gradient fallback), pauses
 * when the tab is hidden and runs at ~30 fps to stay light.
 */
export function BackgroundField() {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const rm = matchMedia("(prefers-reduced-motion: reduce)");
    if (rm.matches) return;
    const canvas = cv.current!, ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, raf = 0, last = 0;
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const size = () => { w = innerWidth; h = innerHeight; canvas.width = Math.round(w * dpr / 2); canvas.height = Math.round(h * dpr / 2); };
    size();
    const css = () => { const s = getComputedStyle(document.documentElement); return { a: s.getPropertyValue("--signal").trim() || "#f4250e", b: s.getPropertyValue("--sand").trim() || "#c9b8a3", light: document.documentElement.dataset.theme === "light" }; };
    let col = css();
    const onTheme = () => { col = css(); };
    const t0 = performance.now();
    const blob = (cx: number, cy: number, r: number, c: string, a: number) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, hexA(c, a)); g.addColorStop(1, hexA(c, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return;
      last = now;
      const t = (now - t0) / 1000, W = canvas.width, H = canvas.height, m = Math.max(W, H);
      ctx.clearRect(0, 0, W, H);
      blob(W * (0.1 + 0.07 * Math.sin(t * 0.07)), H * (0.62 + 0.08 * Math.cos(t * 0.05)), m * 0.42, col.a, col.light ? 0.16 : 0.26);
      blob(W * (0.94 + 0.05 * Math.cos(t * 0.06)), H * (0.06 + 0.07 * Math.sin(t * 0.08)), m * 0.38, col.b, col.light ? 0.3 : 0.22);
    };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
    box.current!.dataset.live = "";
    addEventListener("resize", size);
    addEventListener("cn:theme", onTheme);
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("cn:theme", onTheme); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (
    <>
      <div className="bg-field" ref={box} aria-hidden="true"><canvas ref={cv} /></div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}

function hexA(hex: string, a: number) {
  const m = hex.replace("#", "");
  const n = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
