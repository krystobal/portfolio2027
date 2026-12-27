"use client";
import { useEffect, useRef } from "react";

/**
 * Belgium → Canada (About page). One ink line, drawn as you scroll, ending on the red triangle
 * pointing forward. Reduced motion or no JavaScript: shown complete.
 */
const PATH = "M40 150 C 130 150, 150 70, 250 82 S 380 170, 470 104 S 556 52, 578 57";

export function Journey() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    svg.dataset.live = "";
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = svg.getBoundingClientRect(), vh = innerHeight;
      // starts as the line enters the lower part of the screen; complete when it reaches 35 % from the top
      const p = Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.6)));
      svg.style.setProperty("--p", p.toFixed(4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  return (
    <figure className="journey">
      <svg ref={ref} viewBox="0 0 640 200" role="img" aria-label="From Belgium to Canada">
        <defs>
          <filter id="journey-ink" x="-5%" y="-30%" width="110%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="2.2" />
          </filter>
        </defs>
        <path className="journey-ghost" d={PATH} pathLength={1} />
        <path className="journey-line" d={PATH} pathLength={1} filter="url(#journey-ink)" />
        <circle className="journey-start" cx="40" cy="150" r="6" />
        <path className="journey-end" d="M604 58 L586 47.5 L586 68.5 Z" />
        <text className="journey-label" x="40" y="186">Belgium</text>
        <text className="journey-label" x="600" y="28" textAnchor="end">Canada</text>
      </svg>
    </figure>
  );
}
