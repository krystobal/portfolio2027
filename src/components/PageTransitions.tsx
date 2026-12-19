"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { play } from "@/lib/sound";

/**
 * Page transitions (PRD §7.6).
 * - Links with [data-morph] use the View Transitions API (shared element: the metric).
 * - Other internal navigations use the three logo columns (cover → navigate → reveal).
 * - Reduced motion: a 150 ms cross-fade where supported, otherwise instant.
 * Total animation ≈ 880 ms (under the 900 ms cap). Focus moves to <main> after navigation.
 */
const COVER = 320, REVEAL = 360, STAGGER = 50;
const EASE = "cubic-bezier(.65,0,.35,1)";

type VT = { startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> } };

export function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const cols = useRef<HTMLDivElement>(null);
  const pending = useRef<(() => void) | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    // resolve on the next task, not rAF: rendering is paused during a View Transition update
    if (pending.current) { const r = pending.current; pending.current = null; setTimeout(r, 0); }
  }, [pathname]);

  useEffect(() => {
    const waitForRoute = () => new Promise<void>((res) => {
      pending.current = res;
      setTimeout(() => { if (pending.current === res) { pending.current = null; res(); } }, 2500);
    });
    const focusMain = () => {
      if (location.hash) return;
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      document.getElementById("main")?.focus({ preventScroll: true });
    };

    async function columns(href: string) {
      const spans = [...(cols.current?.children ?? [])] as HTMLElement[];
      if (!spans.length || !spans[0].animate) { router.push(href); return; }
      busy.current = true;
      cols.current?.setAttribute("data-run", "");
      play("wipe");
      await Promise.all(spans.map((s, i) => s.animate([{ transform: "translateY(102%)" }, { transform: "translateY(0)" }], { duration: COVER, delay: i * STAGGER, easing: EASE, fill: "forwards" }).finished));
      const done = waitForRoute();
      router.push(href, { scroll: false });
      await done;
      focusMain();
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      await Promise.all(spans.map((s, i) => s.animate([{ transform: "translateY(0)" }, { transform: "translateY(-102%)" }], { duration: REVEAL, delay: i * STAGGER, easing: EASE, fill: "forwards" }).finished));
      spans.forEach((s) => s.getAnimations().forEach((a) => a.cancel()));
      cols.current?.removeAttribute("data-run");
      busy.current = false;
    }

    async function morph(href: string) {
      busy.current = true;
      const vt = (document as unknown as VT).startViewTransition!(async () => {
        const done = waitForRoute();
        router.push(href, { scroll: false });
        await done;
        focusMain();
      });
      try { await vt.finished; } catch {}
      busy.current = false;
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api") || /\.\w{2,4}$/.test(url.pathname)) return;
      if (url.pathname === location.pathname) return;
      e.preventDefault();
      if (busy.current) return;
      const href = url.pathname + url.search + url.hash;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const canVT = typeof (document as unknown as VT).startViewTransition === "function";
      if (reduced) { if (canVT) morph(href); else router.push(href); }
      else if (a.hasAttribute("data-morph") && canVT) morph(href);
      else columns(href);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div ref={cols} className="pt-cols" aria-hidden="true">
      <span /><span /><span />
    </div>
  );
}
