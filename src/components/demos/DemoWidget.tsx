"use client";

import { useState } from "react";
import { play } from "@/lib/sound";
import { announce } from "@/lib/announce";

/** Decision demos (PRD §6.2). All content is fictional: “Condition A”, “Study 1”, etc. */
export function DemoWidget({ slug }: { slug: string }) {
  if (slug === "two-click-map") return <TwoClickMap />;
  if (slug === "profile-builder") return <ProfileBuilder />;
  if (slug === "any-order-sales-aid") return <AnyOrder />;
  if (slug === "one-system-two-conditions") return <OneSystem />;
  return null;
}

const Frame = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="demo-frame" role="group" aria-label={label}>
    <div className="demo-chrome" aria-hidden="true"><i /><i /><i /><span>{label}</span></div>
    <div className="demo-body">{children}</div>
  </div>
);

/* 1. Two clicks to anything ------------------------------------------------ */
const PATHS = { "Newly diagnosed": ["Key results", "Study design", "Safety", "Dosing", "Patient support"], "Previously treated": ["Key results", "Study design", "Safety", "Switching", "Patient support"] };
type PathName = keyof typeof PATHS;
function TwoClickMap() {
  const [path, setPath] = useState<PathName | null>(null);
  const [page, setPage] = useState<string | null>(null);
  const clicks = (path ? 1 : 0) + (page ? 1 : 0);
  return (
    <Frame label="Fictional HCP website">
      <nav aria-label="Demo breadcrumb" className="demo-crumbs">
        <button type="button" className="link" onClick={() => { setPath(null); setPage(null); }}>Home</button>
        {path && <><span aria-hidden="true">/</span><button type="button" className="link" onClick={() => setPage(null)}>{path}</button></>}
        {page && <><span aria-hidden="true">/</span><span aria-current="page">{page}</span></>}
        <span className="demo-count" aria-live="polite">{clicks} of 2 clicks</span>
      </nav>
      {!path && (
        <div className="demo-cards">
          <p className="demo-q">Which patient are you treating?</p>
          {(Object.keys(PATHS) as PathName[]).map((p) => (
            <button key={p} type="button" className="demo-card" data-cursor="Click 1" onClick={() => { setPath(p); play("press"); }}>
              <strong>{p}</strong><span>Headline result: 64% response at week 24 (fictional)</span>
            </button>
          ))}
        </div>
      )}
      {path && !page && (
        <div className="demo-cards">
          <p className="demo-q">{path}: every topic is one level down.</p>
          {PATHS[path].map((t) => <button key={t} type="button" className="demo-card sm" data-cursor="Click 2" onClick={() => { setPage(t); play("press"); announce(`${t}. Reached in 2 clicks.`); }}><strong>{t}</strong></button>)}
        </div>
      )}
      {path && page && (
        <div className="demo-page">
          <h3>{page}</h3>
          <p className="muted">You are 2 clicks from the home page. Every page on this site is.</p>
          <div className="demo-bars" aria-hidden="true"><i style={{ width: "64%" }} /><i style={{ width: "38%" }} /><i style={{ width: "82%" }} /></div>
        </div>
      )}
    </Frame>
  );
}

/* 2. Profile builder ------------------------------------------------------- */
const QS = [
  { id: "age", q: "Age group", a: ["18–40", "41–65", "65+"] },
  { id: "flare", q: "Flare-ups in the last year", a: ["0–1", "2–3", "4 or more"] },
  { id: "tx", q: "Current treatment", a: ["Inhaler only", "Inhaler + tablets", "Biologic"] },
];
const CARDS = ["Flare-up reduction", "Lung function", "Steroid reduction", "Quality of life", "Safety profile", "Dosing at home"];
function ProfileBuilder() {
  const [ans, setAns] = useState<Record<string, number>>({});
  const done = QS.every((q) => ans[q.id] !== undefined);
  const card = done ? CARDS[(ans.age + ans.flare * 2 + ans.tx) % CARDS.length] : null;
  return (
    <Frame label="Fictional sales aid · patient profile">
      <div className="demo-split">
        <form className="demo-form" onSubmit={(e) => e.preventDefault()}>
          {QS.map((q) => (
            <fieldset key={q.id}>
              <legend>{q.q}</legend>
              <div className="chips-row">
                {q.a.map((a, i) => (
                  <label key={a} className="chip-radio">
                    <input type="radio" name={q.id} checked={ans[q.id] === i} onChange={() => { setAns((s) => ({ ...s, [q.id]: i })); play("press"); }} />
                    <span>{a}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </form>
        <div className="demo-result" aria-live="polite">
          {card ? (<><p className="eyebrow">Most relevant evidence</p><h3>{card}</h3><p className="muted">1 of 6 panels, chosen for the patient you described. The other 5 stay one tap away.</p></>)
            : (<><p className="eyebrow">Build the patient</p><p className="muted">Answer {QS.length - Object.keys(ans).length} more question{QS.length - Object.keys(ans).length === 1 ? "" : "s"} to bring up the evidence that fits.</p></>)}
        </div>
      </div>
    </Frame>
  );
}

/* 3. Any-order sales aid --------------------------------------------------- */
const MODS = [
  { q: "How fast does it work?", a: "Symptom relief from week 2 in Study 1 (fictional).", ref: "Study 1. Fictional Journal of Medicine. 2025;1:1–10." },
  { q: "What about side effects?", a: "Most common: mild nausea in 6% of patients (fictional).", ref: "Study 2. Fictional Clinical Review. 2025;2:11–20." },
  { q: "Who is it for?", a: "Adults with Condition A who need more than diet changes (fictional).", ref: "Product information, fictional." },
  { q: "How is it taken?", a: "One capsule with each meal (fictional).", ref: "Product information, fictional." },
];
function AnyOrder() {
  const [cur, setCur] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  return (
    <Frame label="Fictional iPad sales aid">
      <p className="demo-q">The doctor asks. Tap their question, in any order.</p>
      <div className="demo-cards four">
        {MODS.map((m, i) => (
          <button key={m.q} type="button" className="demo-card sm" aria-pressed={cur === i} data-cursor="Open" onClick={() => { setCur(i); setSeen((s) => (s.includes(i) ? s : [...s, i])); play("press"); }}>
            <strong>{m.q}</strong>{seen.includes(i) && <span>Opened {seen.indexOf(i) + 1}{["st", "nd", "rd", "th"][Math.min(seen.indexOf(i), 3)]}</span>}
          </button>
        ))}
      </div>
      {cur !== null && (
        <div className="demo-page" aria-live="polite">
          <h3>{MODS[cur].q}</h3>
          <p>{MODS[cur].a}<sup>1</sup></p>
          <details><summary>Reference</summary><p className="muted">1. {MODS[cur].ref}</p></details>
        </div>
      )}
      <p className="demo-isi"><strong>Safety information</strong> stays docked on every module. Fictional: do not use in patients with Condition B.</p>
    </Frame>
  );
}

/* 4. One system, two conditions -------------------------------------------- */
const THEMES = {
  a: { name: "Condition A", accent: "#3f6fd8", soft: "#e6edfb", shape: "50%" },
  b: { name: "Condition B", accent: "#2f8f6b", soft: "#e2f3ec", shape: "14px" },
};
function OneSystem() {
  const [t, setT] = useState<"a" | "b">("a");
  const th = THEMES[t];
  return (
    <>
      <fieldset className="seg" style={{ marginBottom: "1rem" }}>
        <legend className="sr-only">Condition</legend>
        {(["a", "b"] as const).map((k) => (
          <label key={k}><input type="radio" name="demo-cond" checked={t === k} onChange={() => { setT(k); play("press"); announce(`${THEMES[k].name} theme`); }} /><span>{THEMES[k].name}</span></label>
        ))}
      </fieldset>
      <Frame label={`Fictional patient website · ${th.name}`}>
        <div className="demo-theme" style={{ ["--d-accent" as string]: th.accent, ["--d-soft" as string]: th.soft, ["--d-shape" as string]: th.shape }}>
          <div className="dt-hero"><span className="dt-ill" aria-hidden="true" /><div><h3>Living with {th.name}</h3><p>Plain-language answers for patients and caregivers.</p><span className="dt-btn">How to take it</span></div></div>
          <div className="dt-row">{["What it is", "How to take it", "Safety"].map((x) => <div key={x} className="dt-card"><strong>{x}</strong><span>Same component, {th.name} tokens</span></div>)}</div>
        </div>
      </Frame>
      <p className="muted" style={{ marginTop: ".8rem", fontSize: ".9rem" }}>Switch the condition: colour, illustration shape and tone change. The structure never does.</p>
    </>
  );
}
