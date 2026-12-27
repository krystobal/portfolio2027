"use client";
import { useEffect, useRef } from "react";

/**
 * The red pen: an art director’s mark on a proof. Used sparingly, at most one per section,
 * always on something that was chosen. Drawn once, when it comes into view.
 */
export function RedPen({ children, mark = "circle" }: { children: React.ReactNode; mark?: "circle" | "underline" }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); el.dataset.in = ""; } }, { rootMargin: "0px 0px -20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={`redpen redpen-${mark}`}>
      {children}
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {mark === "circle"
          ? <path pathLength={1} d="M58 4 C 26 2, 3 10, 4 21 C 5 33, 34 38, 60 36 C 85 34, 98 26, 96 16 C 94 6, 70 2, 46 5" />
          : <path pathLength={1} d="M2 30 C 25 26, 60 25, 98 29" />}
      </svg>
    </span>
  );
}
