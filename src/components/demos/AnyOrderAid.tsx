"use client";

import { useState } from "react";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { play } from "@/lib/sound";

/** Fictional modular sales aid. Questions, modules and references are invented. */
const MODULES = [
  { id: "who", q: "Who is it for?", title: "The right patients", body: "Adults whose digestion needs support after a fictional diagnosis. One screen, one idea, written for a two-minute conversation.", ref: 1 },
  { id: "works", q: "Does it work?", title: "What changed for patients", body: "In a fictional 12-week study, most patients reported better digestion than at the start.", ref: 2 },
  { id: "dose", q: "How do I dose it?", title: "Dosing, step by step", body: "Start low, adjust with meals, review at the next visit. Three steps, shown as three steps.", ref: 3 },
  { id: "side", q: "What about side effects?", title: "Tolerability", body: "The most common effects in the fictional study were mild. The full safety information stays docked below.", ref: 2 },
  { id: "switch", q: "Can patients switch?", title: "Switching from another option", body: "A simple switch path with what to tell the patient on day one.", ref: 4 },
  { id: "support", q: "What support is there?", title: "Patient support", body: "Resources the doctor can hand over at the end of the visit.", ref: 4 },
];
const REFS: Record<number, string> = {
  1: "Fictional prescribing information, 2026.",
  2: "Fictional Study A. Data on file, 2026.",
  3: "Fictional dosing guide, section 2.",
  4: "Fictional patient programme description.",
};

export function AnyOrderAid() {
  const [trail, setTrail] = useState<string[]>([]);
  const current = MODULES.find((m) => m.id === trail[trail.length - 1]);
  const open = (id: string) => {
    const m = MODULES.find((x) => x.id === id)!;
    if (!trail.length) track("demo_started", { demo: "any-order-sales-aid" });
    const next = [...trail.filter((x) => x !== id), id];
    setTrail(next);
    if (next.length === MODULES.length) track("demo_completed", { demo: "any-order-sales-aid" });
    play("press");
    announce(`${m.title}. ${next.length} of ${MODULES.length} modules visited.`);
  };
  return (
    <div className="demo demo-aid">
      <div className="aid-q" role="group" aria-label="The doctor asks">
        <p className="mono muted map-h">The doctor asks, in any order</p>
        {MODULES.map((m) => (
          <button key={m.id} type="button" className="chip" aria-pressed={current?.id === m.id} data-seen={trail.includes(m.id) || undefined} onClick={() => open(m.id)} data-cursor="Open">
            {m.q}
          </button>
        ))}
      </div>

      <div className="ipad" aria-label="Sales aid screen (fictional)" role="region">
        <div className="ipad-screen">
          <div className="ipad-trail mono" aria-hidden="true">
            {trail.length ? trail.map((id, i) => <span key={id + i}>{MODULES.findIndex((m) => m.id === id) + 1}</span>) : <span className="trail-empty">No module yet</span>}
            <em>{trail.length}/{MODULES.length} visited</em>
          </div>
          <div className="ipad-stage">
            {current ? (
              <article key={current.id} className="module">
                <p className="mono ipad-muted">Module {MODULES.findIndex((m) => m.id === current.id) + 1}</p>
                <h3>{current.title}</h3>
                <p>
                  {current.body}
                  <button type="button" className="ref" popoverTarget={`ref-${current.id}`} aria-label={`Reference ${current.ref}`} style={{ ["anchorName" as string]: "--ref" }}>{current.ref}</button>
                </p>
                <div id={`ref-${current.id}`} popover="auto" className="ref-pop">
                  <p className="mono" style={{ fontSize: ".8rem" }}>{current.ref}. {REFS[current.ref]}</p>
                </div>
              </article>
            ) : (
              <p className="ipad-muted module-empty">Tap any question. The aid opens the right module, wherever you are.</p>
            )}
          </div>
          <details className="isi">
            <summary><span className="mono">Important safety information</span> <span className="ipad-muted">(fictional) · always in view</span></summary>
            <p>This bar is docked on every module, so the conversation can move freely without ever leaving safety information behind. Text here is fictional.</p>
          </details>
        </div>
      </div>
    </div>
  );
}
