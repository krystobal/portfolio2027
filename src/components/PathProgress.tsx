"use client";
import { useEffect } from "react";

/**
 * “Path so far” progress line (About page).
 * The red line runs exactly from the first bullet to the last one, and fills as you scroll:
 * it starts when the first bullet passes 70 % of the screen height and reaches the last bullet
 * just before the section pins and “Let’s connect” slides over it, at any screen size.
 * Works in every browser (no CSS scroll-timeline needed). Reduced motion: shown full.
 */
export function PathProgress() {
  useEffect(() => {
    const line = document.querySelector<HTMLElement>("#timeline .tl-line");
    const list = document.querySelector<HTMLElement>("#timeline .timeline");
    const section = document.getElementById("timeline");
    if (!line || !list || !section) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const centre = (el: Element) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    const update = () => {
      raf = 0;
      const dots = list.querySelectorAll(".dot");
      if (dots.length < 2) return;
      const host = line.offsetParent as HTMLElement | null;
      const scale = section.getBoundingClientRect().height / section.offsetHeight || 1; // the pinned section may be scaled
      const hostTop = (host ?? list).getBoundingClientRect().top;
      const first = centre(dots[0]), last = centre(dots[dots.length - 1]);
      const height = (last - first) / scale;
      line.style.top = `${(first - hostTop) / scale}px`;
      line.style.height = `${height}px`;
      if (still.matches) { line.style.setProperty("--p", "1"); return; }
      const vh = innerHeight;
      const start = vh * 0.7;                                          // fill begins when the first bullet passes here
      const pinnedAt = vh - (section.getBoundingClientRect().bottom - last) + 16; // last bullet 16 px before the section pins
      const end = Math.max(start, pinnedAt);                           // completes at 70 % or before the pin, whichever comes first
      const travel = start - end + height;                             // scroll distance over which the fill runs
      const p = travel > 0 ? (start - first) / travel : 1;
      line.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    const ro = new ResizeObserver(schedule);
    ro.observe(list);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    still.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      removeEventListener("scroll", schedule); removeEventListener("resize", schedule); still.removeEventListener("change", schedule);
    };
  }, []);
  return null;
}
