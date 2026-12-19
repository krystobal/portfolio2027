"use client";

import { useId, useState } from "react";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { play } from "@/lib/sound";

/** Fictional respiratory sales-aid tool. Panels, questions, rules and numbers are all invented. */
const PANELS = [
  { id: "overall", title: "Overall results", bars: [38, 62] },
  { id: "flare", title: "Fewer flare-ups", bars: [30, 71] },
  { id: "lung", title: "Breathing tests", bars: [44, 58] },
  { id: "marker", title: "Blood-marker subgroup", bars: [26, 77] },
  { id: "tablets", title: "Less need for tablets", bars: [35, 66] },
  { id: "safety", title: "Safety overview", bars: [50, 52] },
];

const QUESTIONS = [
  { id: "flares", q: "How often does this patient have flare-ups?", options: [["rare", "Rarely"], ["one", "Once a year"], ["many", "Twice a year or more"]] },
  { id: "marker", q: "What did their blood test show?", options: [["low", "Low marker level"], ["high", "High marker level"], ["none", "Not tested yet"]] },
  { id: "meds", q: "What are they using today?", options: [["inhaler", "Inhaler only"], ["tablets", "Inhaler and tablets"]] },
] as const;

type Answers = Partial<Record<(typeof QUESTIONS)[number]["id"], string>>;

/** The approved-content rule set: every combination resolves to exactly one panel. */
function pick(a: Answers): string {
  if (a.meds === "tablets") return "tablets";
  if (a.marker === "high") return "marker";
  if (a.flares === "many") return "flare";
  if (a.flares === "rare" && a.marker === "low") return "safety";
  if (a.marker === "none") return "lung";
  return "overall";
}

export function ProfileBuilder() {
  const [a, setA] = useState<Answers>({});
  const uid = useId();
  const done = QUESTIONS.every((q) => a[q.id]);
  const answeredCount = QUESTIONS.filter((q) => a[q.id]).length;
  const chosen = answeredCount ? pick(a) : null;
  const panel = PANELS.find((p) => p.id === chosen);

  const answer = (qid: string, v: string) => {
    const next = { ...a, [qid]: v };
    setA(next);
    play("press");
    const p = PANELS.find((x) => x.id === pick(next))!;
    if (!answeredCount) track("demo_started", { demo: "profile-builder" });
    if (QUESTIONS.every((q) => next[q.id as keyof Answers])) track("demo_completed", { demo: "profile-builder" });
    announce(`Most relevant evidence: ${p.title}.`);
  };

  return (
    <div className="demo demo-pb">
      <div className="pb-before" aria-label="Before: six static panels" role="group">
        <p className="mono muted map-h">Before · 6 panels in a fixed order</p>
        <ol className="pb-panels">
          {PANELS.map((p, i) => (
            <li key={p.id} data-on={p.id === chosen || undefined} data-off={(chosen && p.id !== chosen) || undefined}>
              <span className="mono">{i + 1}</span> {p.title}
            </li>
          ))}
        </ol>
      </div>

      <div className="pb-convo">
        <p className="mono muted map-h">After · 1 conversation</p>
        <form onSubmit={(e) => e.preventDefault()} className="pb-qs">
          {QUESTIONS.map((q, qi) => (
            <fieldset key={q.id} className="pb-q" data-dim={qi > answeredCount || undefined}>
              <legend><span className="mono muted">{qi + 1}/{QUESTIONS.length}</span> {q.q}</legend>
              <div className="pb-opts">
                {q.options.map(([v, label]) => (
                  <label key={v} className="pb-opt">
                    <input type="radio" name={`${uid}-${q.id}`} value={v} checked={a[q.id] === v} onChange={() => answer(q.id, v)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </form>

        <div className="pb-card" data-ready={!!panel || undefined}>
          {panel ? (
            <>
              <p className="mono muted">Evidence for this patient {done ? "" : "(so far)"}</p>
              <h3>{panel.title}</h3>
              <div className="pb-bars" role="img" aria-label={`Fictional chart: comparison ${panel.bars[0]} versus ${panel.bars[1]}`}>
                <div style={{ ["--v" as string]: panel.bars[0] }}><span>Comparison</span><i /><b>{panel.bars[0]}</b></div>
                <div data-hi style={{ ["--v" as string]: panel.bars[1] }}><span>Treatment</span><i /><b>{panel.bars[1]}</b></div>
              </div>
              <p className="mono muted" style={{ fontSize: ".75rem" }}>Fictional data for demonstration only.</p>
            </>
          ) : (
            <p className="muted">Answer the first question. The most relevant evidence appears here, and only that.</p>
          )}
        </div>
        {answeredCount > 0 && (
          <button type="button" className="btn btn-sm" onClick={() => { setA({}); announce("Profile cleared"); }}>Start a new patient</button>
        )}
      </div>
    </div>
  );
}
