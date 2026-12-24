"use client";
import { Fragment, useEffect, useRef } from "react";

/**
 * Headline motion: “Settle”. Each word sinks ~12 px into place while a soft fade moves
 * from its top to its bottom, like ink settling in water. Plays once, when the headline
 * comes into view. Crisp: no blur. A final full stop is set in the signal red.
 *
 * `start` continues the word cascade from an earlier Settle (e.g. the two lines of the hero H1).
 * Words are split into inline spans; screen readers still read the sentence normally.
 * Before this script runs the words wait in their start state (paused CSS animation), so there
 * is no flash. Without JavaScript or with reduced motion, the text is simply shown.
 * On a first visit, headlines wait for the intro logo animation to finish.
 */
export function Settle({ text, start = 0 }: { text: string; start?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const play = () => {
      const html = document.documentElement;
      if (html.classList.contains("intro")) {
        const mo = new MutationObserver(() => { if (!html.classList.contains("intro")) { mo.disconnect(); el.dataset.in = ""; } });
        mo.observe(html, { attributes: true, attributeFilter: ["class"] });
        return;
      }
      el.dataset.in = "";
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); play(); }
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.split(" ");
  return (
    <span ref={ref} className="settle">
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sw" style={{ ["--i" as string]: start + i }}>
            {i === words.length - 1 && w.endsWith(".") ? <>{w.slice(0, -1)}<span className="stop">.</span></> : w}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
