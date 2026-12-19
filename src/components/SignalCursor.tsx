"use client";

import { useEffect, useRef } from "react";
import { PREFS_EVENT } from "@/lib/prefs";
import { play } from "@/lib/sound";

/**
 * The Signal (PRD §7.3–7.4). The red triangle replaces the pointer on fine-pointer devices,
 * opens an action label over [data-cursor] elements, follows keyboard focus, and rests beside
 * the nearest [data-signal-rest] element when the pointer is away.
 *
 * Not rendered: touch-only devices, reduced motion, forced colours, or “Use system cursor”.
 * The native focus ring always stays visible — the triangle never replaces it.
 * The animation loop stops once the triangle settles (no idle CPU cost).
 */
const INTERACTIVE = "a[href], button, [role='button'], summary, label[for], select, [data-cursor]";
const TEXT_FIELD = "input:not([type='checkbox']):not([type='radio']):not([type='range']), textarea, select, [contenteditable]";
const STIFF = 0.2, DAMP = 0.66, MAGNET_PULL = 0.3, MAGNET_LEAN = 0.12;

export function SignalCursor() {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const lab = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!, W = word.current!, L = lab.current!;
    const html = document.documentElement;
    const fine = matchMedia("(pointer: fine)");
    const forced = matchMedia("(forced-colors: active)");
    const rmq = matchMedia("(prefers-reduced-motion: reduce)");

    let active = false, raf = 0;
    let cx = -100, cy = -100, vx = 0, vy = 0, px = 0, py = 0;
    let inside = false, lastMove = 0;
    let hov: HTMLElement | null = null, foc: HTMLElement | null = null, leaned: HTMLElement | null = null;
    let cur = "", labW = 0, idleTimer = 0;

    const enabled = () => fine.matches && !forced.matches && !rmq.matches && !html.hasAttribute("data-system-cursor");

    function setLabel(t: string) {
      if (t === cur) return;
      cur = t;
      W.textContent = "";
      [...t].forEach((ch, k) => {
        const s = document.createElement("span");
        s.className = "ch";
        s.style.setProperty("--i", String(k));
        s.textContent = ch === " " ? "\u00a0" : ch;
        W.appendChild(s);
      });
      el.toggleAttribute("data-has-label", !!t);
      el.removeAttribute("data-on"); void el.offsetWidth; if (hov || foc) el.setAttribute("data-on", "");
      labW = L.offsetWidth;
    }
    const show = (target: HTMLElement) => {
      setLabel(target.dataset.cursor ?? "");
      if (!el.hasAttribute("data-on")) play("hover");
      el.setAttribute("data-on", "");
      el.removeAttribute("data-idle");
    };
    const hide = () => { el.removeAttribute("data-on"); };
    const unlean = () => { if (leaned) { leaned.style.translate = ""; leaned = null; } };

    /** Rest beside the end of the visible text of the [data-signal-rest] element nearest mid-screen. */
    function restPoint(): [number, number] | null {
      const vh = innerHeight;
      let best: Element | null = null, bestD = Infinity;
      for (const n of document.querySelectorAll("[data-signal-rest]")) {
        const r = n.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh || r.width === 0) continue;
        const d = Math.abs(r.top + r.height / 2 - vh * 0.45);
        if (d < bestD) { bestD = d; best = n; }
      }
      if (!best) return null;
      const target: Element = best;
      let last: DOMRect = target.getBoundingClientRect();
      const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement?.closest(".sr-only") || !n.textContent?.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      let lastText: Node | null = null;
      while (walker.nextNode()) lastText = walker.currentNode;
      if (lastText) {
        const range = document.createRange();
        range.selectNodeContents(lastText);
        const rects = range.getClientRects();
        if (rects.length) last = rects[rects.length - 1];
      }
      return [Math.min(last.right + 14, innerWidth - 24), last.top + last.height / 2];
    }

    function frame() {
      raf = 0;
      if (!active) return;
      let gx: number, gy: number;
      const pointerFresh = inside && performance.now() - lastMove < 6000;
      if (pointerFresh) {
        gx = px; gy = py;
        el.removeAttribute("data-away");
        if (hov && hov.isConnected) {
          const r = hov.getBoundingClientRect(), ex = r.left + r.width / 2, ey = r.top + r.height / 2;
          gx = px + (ex - px) * MAGNET_PULL; gy = py + (ey - py) * MAGNET_PULL;
          if (hov.hasAttribute("data-magnet")) {
            leaned = hov;
            hov.style.translate = `${((px - ex) * MAGNET_LEAN).toFixed(1)}px ${((py - ey) * MAGNET_LEAN).toFixed(1)}px`;
          }
          if ((hov.dataset.cursor ?? "") !== cur) setLabel(hov.dataset.cursor ?? "");
        }
        el.removeAttribute("data-idle");
      } else if (foc && foc.isConnected) {
        const r = foc.getBoundingClientRect();
        gx = r.right + 10; gy = r.top + r.height / 2;
        el.removeAttribute("data-away");
        if ((foc.dataset.cursor ?? "") !== cur) setLabel(foc.dataset.cursor ?? "");
      } else {
        const rp = restPoint();
        if (rp) { [gx, gy] = rp; el.setAttribute("data-idle", ""); el.removeAttribute("data-away"); }
        else { gx = cx; gy = cy; el.setAttribute("data-away", ""); el.removeAttribute("data-idle"); }
        if (!el.hasAttribute("data-idle") && hov == null) hide();
      }
      vx = (vx + (gx - cx) * STIFF) * DAMP;
      vy = (vy + (gy - cy) * STIFF) * DAMP;
      cx += vx; cy += vy;
      el.toggleAttribute("data-flip", cx + 24 + labW > innerWidth - 8);
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${(cy - 13).toFixed(2)}px, 0)`;
      if (Math.abs(vx) + Math.abs(vy) < 0.02 && Math.abs(gx - cx) + Math.abs(gy - cy) < 0.4 && !leaned) return;
      raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (active && !raf && !document.hidden) raf = requestAnimationFrame(frame); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      px = e.clientX; py = e.clientY; inside = true; lastMove = performance.now();
      if (cx < -50) { cx = px; cy = py; }
      clearTimeout(idleTimer); idleTimer = window.setTimeout(kick, 6100);
      kick();
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const t = e.target as Element;
      const field = t.closest?.(TEXT_FIELD);
      el.toggleAttribute("data-text", !!field);
      const h = (t.closest?.(INTERACTIVE) as HTMLElement | null) ?? null;
      if (h === hov) return;
      unlean();
      hov = h;
      if (h && !field) show(h); else { setLabel(""); if (!foc) hide(); }
    };
    const onLeaveDoc = (e: PointerEvent) => { if (!e.relatedTarget) { inside = false; unlean(); hov = null; hide(); kick(); } };
    const onDown = () => el.setAttribute("data-press", "");
    const onUp = () => { el.removeAttribute("data-press"); if (hov) play("press"); };
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (!t.matches?.(":focus-visible")) return;
      foc = (t.closest(INTERACTIVE) as HTMLElement) ?? null;
      if (foc) { inside = false; show(foc); kick(); }
    };
    const onFocusOut = (e: FocusEvent) => { if (e.target === foc) { foc = null; if (!hov) hide(); } };
    const onVis = () => { if (!document.hidden) kick(); };
    const onScroll = () => kick();

    function apply() {
      const want = enabled();
      if (want === active) return;
      active = want;
      el.hidden = !want;
      html.classList.toggle("has-signal", want);
      if (want) kick(); else { cancelAnimationFrame(raf); raf = 0; unlean(); }
    }

    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onLeaveDoc, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onVis);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener(PREFS_EVENT, apply);
    fine.addEventListener("change", apply);
    forced.addEventListener("change", apply);
    rmq.addEventListener("change", apply);
    apply();

    return () => {
      active = false; cancelAnimationFrame(raf); clearTimeout(idleTimer); unlean();
      html.classList.remove("has-signal");
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onLeaveDoc);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", onVis);
      removeEventListener("scroll", onScroll);
      removeEventListener(PREFS_EVENT, apply);
      fine.removeEventListener("change", apply);
      forced.removeEventListener("change", apply);
      rmq.removeEventListener("change", apply);
    };
  }, []);

  return (
    <div ref={root} className="signal" aria-hidden="true" hidden>
      <span className="glow" />
      <svg className="tri" viewBox="0 0 60 130">
        <path d="M54 8 L6 65 L54 122 Z" fill="#F4250E" stroke="#F4250E" strokeWidth="10" strokeLinejoin="round" />
      </svg>
      <span ref={lab} className="lab"><span ref={word} className="w" /></span>
    </div>
  );
}
