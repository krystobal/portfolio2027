"use client";

import { useEffect, useRef } from "react";
import { createInk } from "@/lib/ink";

export type InkApi = { level: () => string; drop: (x: number, y: number, big?: boolean) => void; cover: () => Promise<void>; reveal: () => void; destroy: () => void };
declare global { interface Window { __ink?: InkApi } }

/**
 * Ink in water (v0.5): one fluid simulation behind the whole site (see src/lib/ink.ts).
 * Off with reduced motion, in Windows high contrast and without WebGL2: the sections then show
 * still ink with the same clear / cloud / deep rhythm (CSS fallback in globals.css).
 */
export function InkField() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(forced-colors: active)").matches) return;
    let api: InkApi | null = null;
    try { api = createInk(cv.current!) as InkApi | null; } catch (e) { console.warn("Ink disabled:", e); }
    if (!api) return;
    window.__ink = api;
    document.documentElement.classList.add("ink-live");
    return () => { api?.destroy(); delete window.__ink; document.documentElement.classList.remove("ink-live"); };
  }, []);
  return (
    <>
      <canvas ref={cv} className="ink-canvas" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
