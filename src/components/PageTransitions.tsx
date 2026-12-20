"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { play } from "@/lib/sound";

/**
 * Column-wipe page transition (PRD §7.5): three columns rise, the route changes, they leave.
 * Same-origin, unmodified clicks only. Off with reduced motion. Focus moves to <main> after
 * navigation so keyboard and screen-reader users land at the new content.
 */
export function PageTransitions() {
  const router = useRouter();
  const path = usePathname();
  const cols = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // hash links on the same page
      if (/\.(pdf|png|jpe?g|svg|zip)$/i.test(url.pathname)) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      pending.current = true;
      play("wipe");
      const el = cols.current!;
      el.dataset.run = "";
      const spans = Array.from(el.children) as HTMLElement[];
      Promise.all(spans.map((s, i) => s.animate([{ transform: "translateY(102%)" }, { transform: "translateY(0)" }], { duration: 380, delay: i * 50, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" }).finished))
        .then(() => router.push(url.pathname + url.search + url.hash))
        .catch(() => router.push(url.pathname + url.search + url.hash));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [router]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const main = document.getElementById("main");
    if (!location.hash) { scrollTo(0, 0); main?.focus({ preventScroll: true }); }
    if (!pending.current) return;
    pending.current = false;
    const el = cols.current!;
    const spans = Array.from(el.children) as HTMLElement[];
    Promise.all(spans.map((s, i) => s.animate([{ transform: "translateY(0)" }, { transform: "translateY(-102%)" }], { duration: 420, delay: 80 + i * 50, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" }).finished))
      .finally(() => { delete el.dataset.run; spans.forEach((s) => s.getAnimations().forEach((a) => a.cancel())); });
  }, [path]);

  return <div className="pt-cols" ref={cols} aria-hidden="true"><span /><span /><span /></div>;
}
