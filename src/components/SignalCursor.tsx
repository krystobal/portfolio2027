"use client";

import { useEffect } from "react";
import { play } from "@/lib/sound";

/**
 * Signal cursor (PRD §7.3).
 * - Follows the pointer exactly: no spring, no easing, no idle movement. It only moves when the mouse moves.
 * - Hover labels come from data-cursor.
 * - Buttons and header icons lean toward the cursor (max 6 px across, 4 px down/up). Off with reduced motion.
 * - v0.5: lights the edge of nearby frosted-glass panels where the cursor is (--gx / --gy / --gh).
 * - Built imperatively so it can move into an open modal <dialog> (top layer).
 * - Off automatically on touch screens and in Windows high-contrast mode (system cursor returns).
 */
const INTERACTIVE = "a[href], button, [role='button'], label, summary, select, [data-cursor]";
const TEXT = "input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='submit']):not([type='button']), textarea, [contenteditable='true']";
const LEAN = ".btn, .site-header .icon-btn";
const LEAN_X = 6, LEAN_Y = 4, GLOW_REACH = 140;

export function SignalCursor() {
  useEffect(() => {
    const fine = matchMedia("(pointer: fine)");
    const forced = matchMedia("(forced-colors: active)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || forced.matches) return;

    const html = document.documentElement;
    const el = document.createElement("div");
    el.className = "signal";
    el.setAttribute("aria-hidden", "true");
    el.hidden = true;
    el.innerHTML = '<svg class="tri" viewBox="0 0 12 26"><path d="M11 1 L1 13 L11 25 Z" fill="#F4250E" stroke="#F4250E" stroke-width="2" stroke-linejoin="round"/></svg><span class="lab"></span>';
    const lab = el.querySelector(".lab") as HTMLSpanElement;
    document.body.appendChild(el);
    html.classList.add("has-signal");

    let x = -100, y = -100, ox = 0, oy = 0, raf = 0;
    let target: Element | null = null;
    let label = "";
    let host: HTMLElement = document.body;
    let leanEl: HTMLElement | null = null;
    let leanRect: DOMRect | null = null;
    const lit = new Set<HTMLElement>();

    const setLabel = (t: string) => {
      if (t === label) return;
      label = t;
      lab.innerHTML = "";
      if (!t) { delete el.dataset.hasLabel; return; }
      el.dataset.hasLabel = "";
      let i = 0;
      for (const word of t.split(" ")) {
        const w = document.createElement("span");
        w.className = "w";
        for (const c of word) {
          const ch = document.createElement("span");
          ch.className = "ch";
          ch.style.setProperty("--i", String(i++));
          ch.textContent = c;
          w.appendChild(ch);
        }
        lab.appendChild(w);
        lab.appendChild(document.createTextNode(" "));
      }
    };

    const releaseLean = () => {
      if (leanEl) leanEl.style.translate = "";
      leanEl = null; leanRect = null;
    };
    const lean = () => {
      if (!leanEl || !leanRect) return;
      const r = leanRect;
      const dx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / (r.width / 2)));
      const dy = Math.max(-1, Math.min(1, (y - (r.top + r.height / 2)) / (r.height / 2)));
      leanEl.style.translate = `${(dx * LEAN_X).toFixed(2)}px ${(dy * LEAN_Y).toFixed(2)}px`;
    };
    // Glass edge highlight: only panels within reach of the pointer are updated.
    const glow = () => {
      document.querySelectorAll<HTMLElement>(".glass").forEach((g) => {
        const r = g.getBoundingClientRect();
        const near = x > r.left - GLOW_REACH && x < r.right + GLOW_REACH && y > r.top - GLOW_REACH && y < r.bottom + GLOW_REACH && r.width > 0;
        if (near) {
          g.style.setProperty("--gx", `${(x - r.left).toFixed(0)}px`);
          g.style.setProperty("--gy", `${(y - r.top).toFixed(0)}px`);
          if (!lit.has(g)) { g.style.setProperty("--gh", "1"); lit.add(g); }
        } else if (lit.has(g)) { g.style.setProperty("--gh", "0"); lit.delete(g); }
      });
    };
    const unglow = () => { lit.forEach((g) => g.style.setProperty("--gh", "0")); lit.clear(); };

    // Write the position once per frame, exactly where the pointer is.
    const render = () => {
      raf = 0;
      el.style.transform = `translate3d(${x - ox}px, ${y - oy - 13}px, 0)`;
      if (host !== document.body) {
        const r = el.getBoundingClientRect();
        const dx = r.left - x, dy = r.top + 13 - y;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) { ox += dx; oy += dy; el.style.transform = `translate3d(${x - ox}px, ${y - oy - 13}px, 0)`; }
      }
      lean();
      glow();
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(render); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      x = e.clientX; y = e.clientY;
      el.hidden = false;
      delete el.dataset.away;
      if (x > innerWidth - 180) el.dataset.flip = ""; else delete el.dataset.flip;
      updateTarget(e.target as Element | null);
      schedule();
    };

    const updateTarget = (t: Element | null) => {
      const textEl = t?.closest?.(TEXT);
      if (textEl) el.dataset.text = ""; else delete el.dataset.text;
      const hit = textEl ? null : t?.closest?.(INTERACTIVE) ?? null;
      if (hit === target) return;
      target = hit;
      releaseLean();
      if (hit && !(hit as HTMLButtonElement).disabled) {
        el.dataset.on = "";
        setLabel(hit.getAttribute("data-cursor") ?? "");
        play("hover");
        if (!still.matches && hit.matches(LEAN)) { leanEl = hit as HTMLElement; leanRect = hit.getBoundingClientRect(); }
      } else {
        delete el.dataset.on;
        setLabel("");
      }
    };

    const onDown = () => { el.dataset.press = ""; };
    const onUp = () => { delete el.dataset.press; };
    const onLeave = (e: MouseEvent) => { if (!e.relatedTarget) { el.dataset.away = ""; releaseLean(); unglow(); target = null; } };
    const onBlur = () => { el.dataset.away = ""; releaseLean(); unglow(); target = null; };

    const rehost = () => {
      const open = Array.from(document.querySelectorAll<HTMLDialogElement>("dialog[open]")).filter((d) => d.matches(":modal"));
      const next = open.length ? open[open.length - 1] : document.body;
      if (next === host) return;
      host = next;
      ox = 0; oy = 0;
      host.appendChild(el);
      target = null;
      releaseLean();
      updateTarget(document.elementFromPoint(x, y));
      schedule();
    };
    const mo = new MutationObserver(rehost);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    const onAnim = () => { if (host !== document.body) schedule(); };
    const onScroll = () => {
      if (x < 0) return;
      target = null;
      updateTarget(document.elementFromPoint(x, y));
      schedule();
    };

    const onFine = () => { if (!fine.matches) { el.hidden = true; html.classList.remove("has-signal"); } else html.classList.add("has-signal"); };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    addEventListener("blur", onBlur);
    addEventListener("animationend", onAnim, true);
    addEventListener("scroll", onScroll, { passive: true });
    fine.addEventListener("change", onFine);
    forced.addEventListener("change", onFine);

    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      removeEventListener("blur", onBlur);
      removeEventListener("animationend", onAnim, true);
      removeEventListener("scroll", onScroll);
      fine.removeEventListener("change", onFine);
      forced.removeEventListener("change", onFine);
      mo.disconnect();
      cancelAnimationFrame(raf);
      releaseLean();
      unglow();
      el.remove();
      html.classList.remove("has-signal");
    };
  }, []);
  return null;
}
