"use client";

import { useEffect } from "react";

/**
 * Light smooth scrolling (PRD §7.8). Loaded after the page is idle; never with reduced motion
 * or on touch. Anchor links keep working; dialogs and the Playground canvas opt out.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!matchMedia("(pointer: fine)").matches) return;
    let lenis: { destroy: () => void; stop: () => void; start: () => void } | null = null;
    let cancelled = false;
    const start = async () => {
      const { default: Lenis } = await import("lenis");
      if (cancelled) return;
      lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, anchors: { offset: -80 }, autoRaf: true, prevent: (n: HTMLElement) => !!n.closest?.("dialog, [data-lenis-prevent]") });
    };
    const id = window.setTimeout(start, 900);
    const onDialog = () => { if (document.querySelector("dialog[open]")) lenis?.stop(); else lenis?.start(); };
    const mo = new MutationObserver(onDialog);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    return () => { cancelled = true; clearTimeout(id); mo.disconnect(); lenis?.destroy(); };
  }, []);
  return null;
}
