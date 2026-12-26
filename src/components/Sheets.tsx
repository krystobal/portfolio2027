"use client";
import { useEffect } from "react";

/**
 * Overlapping sections (“sheets”). A section marked data-sheet slides up over the section
 * just before it, which stays pinned, recedes slightly (3 %) and fades toward the background.
 * The pinned section is cut off exactly at the sheet’s top edge, so the sheet shows its own ink.
 * A section can be both: a sheet over the previous one, then pinned under the next (About page).
 *
 * Homepage: Work over the hero, About over Services, Let’s connect over Brands.
 * About page: story over the intro, Path so far over the story, Let’s connect over Path so far.
 * Off with reduced motion (normal scrolling). Cost per frame: a few rect reads and one
 * clip-path per pair, only while a pair is on screen.
 *
 * v0.9 fix: the fade and recede now start only when the sheet actually overlaps the section.
 * Before, they started as soon as the sheet’s edge entered the screen, so a short section
 * (e.g. the About page intro) looked dimmed and grey before anything covered it.
 */
export function Sheets() {
  useEffect(() => {
    const html = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let pairs: { sheet: HTMLElement; under: HTMLElement }[] = [];
    let raf = 0;

    const clear = (under: HTMLElement) => {
      under.style.clipPath = ""; under.style.transform = ""; under.style.setProperty("--cov", "0"); delete under.dataset.hidden;
    };
    const reset = () => {
      pairs.forEach(({ under }) => {
        under.style.removeProperty("--stick"); under.style.removeProperty("--cov");
        under.style.clipPath = ""; under.style.transform = ""; delete under.dataset.covered; delete under.dataset.hidden;
      });
      pairs = [];
      html.classList.remove("sheets-on");
    };
    const measure = () => {
      const vh = innerHeight;
      pairs.forEach(({ under }) => under.style.setProperty("--stick", `${Math.min(0, vh - under.offsetHeight)}px`));
    };
    const update = () => {
      raf = 0;
      const vh = innerHeight;
      for (const { sheet, under } of pairs) {
        const top = sheet.getBoundingClientRect().top;
        const before = under.getBoundingClientRect();
        const overlap = before.bottom - top;                       // px of the section already under the sheet
        if (overlap <= 0.5) { clear(under); continue; }            // not covered yet: untouched, full colour
        const cov = Math.max(0, Math.min(1, overlap / Math.min(vh, under.offsetHeight)));
        const s = 1 - 0.03 * cov;
        under.style.transform = `scale(${s})`;
        under.style.setProperty("--cov", cov.toFixed(3));
        const r = under.getBoundingClientRect();
        const cut = Math.max(0, (r.bottom - top) / s);            // local px hidden under the sheet
        const full = cut >= under.offsetHeight - 1;
        under.style.clipPath = full ? "inset(0 0 100% 0)" : `inset(0 0 ${cut.toFixed(1)}px 0)`;
        if (full) under.dataset.hidden = ""; else delete under.dataset.hidden;
      }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    const setup = () => {
      reset();
      if (still.matches) return;
      document.querySelectorAll<HTMLElement>("[data-sheet]").forEach((sheet) => {
        const under = sheet.previousElementSibling as HTMLElement | null;
        if (under && under.tagName !== "SCRIPT") { under.dataset.covered = ""; pairs.push({ sheet, under }); }
      });
      if (!pairs.length) return;
      html.classList.add("sheets-on");
      measure(); update();
    };

    setup();
    const ro = new ResizeObserver(() => { measure(); schedule(); });
    pairs.forEach(({ under }) => ro.observe(under));
    const onResize = () => { measure(); schedule(); };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", onResize);
    still.addEventListener("change", setup);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      removeEventListener("scroll", schedule); removeEventListener("resize", onResize);
      still.removeEventListener("change", setup); reset();
    };
  }, []);
  return null;
}
