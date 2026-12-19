"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { play } from "@/lib/sound";

/**
 * Designer’s view (PRD §7.7). Toggle with the header button or the D key.
 * Overlays the 12-column grid and labels [data-spec] elements. data-spec="auto" labels are
 * measured from live computed styles, so the specs can never drift from what is built.
 */
function measure() {
  document.querySelectorAll<HTMLElement>('[data-spec="auto"], [data-spec-auto]').forEach((el) => {
    el.setAttribute("data-spec-auto", "");
    const cs = getComputedStyle(el);
    const fam = cs.fontFamily.split(",")[0].replace(/["']/g, "");
    const name = /mono/i.test(fam) ? "Geist Mono" : "Geist";
    const size = parseFloat(cs.fontSize);
    const lh = cs.lineHeight === "normal" ? "normal" : (parseFloat(cs.lineHeight) / size).toFixed(2);
    const ls = cs.letterSpacing === "normal" ? "0" : `${((parseFloat(cs.letterSpacing) / size) * 100).toFixed(1)}%`;
    el.setAttribute("data-spec", `${name} ${cs.fontWeight} · ${Math.round(size)}px / ${lh} · ${ls}`);
  });
}

export function DesignerView() {
  const path = usePathname();
  useEffect(() => {
    const html = document.documentElement;
    const toggle = () => {
      const on = !html.hasAttribute("data-dv");
      if (on) measure();
      html.toggleAttribute("data-dv", on);
      window.dispatchEvent(new CustomEvent("cn:dv"));
      play(on ? "on" : "off");
      announce(on ? "Designer’s view on. Grid, spacing and type specifications are shown." : "Designer’s view off");
      if (on) track("designer_view_on");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "d" && e.key !== "D") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable], dialog[open]")) return;
      toggle();
    };
    const onResize = () => { if (html.hasAttribute("data-dv")) measure(); };
    addEventListener("cn:dv-toggle", toggle);
    addEventListener("keydown", onKey);
    addEventListener("resize", onResize);
    return () => { removeEventListener("cn:dv-toggle", toggle); removeEventListener("keydown", onKey); removeEventListener("resize", onResize); };
  }, []);
  useEffect(() => { if (document.documentElement.hasAttribute("data-dv")) requestAnimationFrame(measure); }, [path]);

  return (
    <div className="dv-grid" aria-hidden="true">
      <div className="wrap"><div className="grid12">{Array.from({ length: 12 }, (_, i) => <span key={i} />)}</div></div>
    </div>
  );
}
