"use client";

import { useEffect, useRef } from "react";

/**
 * Metric count-up (PRD §6.1). The final value is in the server HTML; numbers tween from 0
 * the first time the metric scrolls into view. Screen readers always get the final value.
 * Width is locked during the tween, so nothing shifts (CLS).
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parts = value.split(/(\d+)/);
    if (parts.length < 2) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const w = el.getBoundingClientRect().width;
      el.style.display = "inline-block";
      el.style.width = `${w}px`;
      const t0 = performance.now(), dur = 1100;
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - p, 3);
        el.textContent = parts.map((s) => (/^\d+$/.test(s) ? String(Math.round(parseInt(s, 10) * k)) : s)).join("");
        if (p < 1) raf = requestAnimationFrame(tick);
        else { el.textContent = value; el.style.width = ""; }
      };
      el.textContent = parts.map((s) => (/^\d+$/.test(s) ? "0" : s)).join("");
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = value; el.style.width = ""; };
  }, [value]);
  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true">{value}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
