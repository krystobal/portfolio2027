"use client";
import { Fragment, useEffect, useRef } from "react";

/**
 * v0.6 headline motion: “Settle”. Each word sinks ~12 px into place while a soft fade moves
 * from its top to its bottom, like ink settling in water. Plays once, when the headline
 * comes into view. Crisp: no blur.
 *
 * Words are split into inline spans; screen readers still read the sentence normally.
 * Before this script runs the words wait in their start state (paused CSS animation), so there
 * is no flash. Without JavaScript or with reduced motion, the text is simply shown.
 *
 * A final full stop is set in the signal red.
 *
 * variant="ink": the hero H1 line. The letters start as a fine outline and fill with ink
 * from the top. It waits for the intro logo animation (first visit) to finish.
 */
export function Settle({ text, variant = "settle" }: { text: string; variant?: "settle" | "ink" }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const play = () => {
      const html = document.documentElement;
      if (variant === "ink" && html.classList.contains("intro")) {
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
  }, [variant]);

  if (variant === "ink") return <span ref={ref} className="ink-fill">{text}</span>;
  const words = text.split(" ");
  return (
    <span ref={ref} className="settle">
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sw" style={{ ["--i" as string]: i }}>
            {i === words.length - 1 && w.endsWith(".") ? <>{w.slice(0, -1)}<span className="stop">.</span></> : w}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
