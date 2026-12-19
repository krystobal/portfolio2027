"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

/**
 * Loads the walkthrough form only when a visitor first asks for it, so the form never
 * costs anything on page load. Any [data-walkthrough] element opens it.
 */
const Dialog = dynamic(() => import("./WalkthroughDialog").then((m) => m.WalkthroughDialog), { ssr: false });

export function WalkthroughHost() {
  const [first, setFirst] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (first !== undefined) return;
    const on = (e: MouseEvent) => {
      const t = (e.target as Element).closest?.("[data-walkthrough]") as HTMLElement | null;
      if (!t) return;
      e.preventDefault();
      setFirst(t.dataset.walkthrough || null);
    };
    const warm = (e: Event) => { if ((e.target as Element).closest?.("[data-walkthrough]")) import("./WalkthroughDialog"); };
    document.addEventListener("click", on);
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("focusin", warm);
    return () => { document.removeEventListener("click", on); document.removeEventListener("pointerover", warm); document.removeEventListener("focusin", warm); };
  }, [first]);
  return first === undefined ? null : <Dialog initial={first} />;
}
