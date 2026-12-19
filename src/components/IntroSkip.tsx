"use client";

import { useEffect } from "react";

/** The intro (PRD §6.1) is pure CSS, started by the boot script. This only makes it skippable. */
export function IntroSkip() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("intro")) return;
    const opts = { capture: true } as const;
    const cleanup = () => { removeEventListener("keydown", end, opts); removeEventListener("pointerdown", end, opts); removeEventListener("wheel", end, opts); };
    function end() { html.classList.remove("intro"); cleanup(); }
    addEventListener("keydown", end, opts);
    addEventListener("pointerdown", end, opts);
    addEventListener("wheel", end, opts);
    document.querySelector(".intro-ov")?.addEventListener("animationend", (e) => { if ((e as AnimationEvent).animationName === "introOut") end(); });
    return cleanup;
  }, []);
  return null;
}
