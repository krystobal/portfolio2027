"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { announce } from "@/lib/announce";
import "./demo-digestive.css";

/**
 * Digestive health demo (v3.5) · “One iPad, any question”.
 * From the case study: one shell with an audience toggle (shared modules approved once),
 * sections that open in any order from the doctor’s question, one modal grammar with
 * Back ≠ Close for nested evidence, and a safety band that changes with what is on screen.
 * Audiences, content, codes and doses are fictional.
 */
type Aud = "a" | "b";
type Sec = "about" | "diagnose" | "how" | "evidence" | "dosing" | "support";
type Modal = null | "details" | "codes";

const SECS: { id: Sec; label: string; shared: boolean }[] = [
  { id: "about", label: "About", shared: true },
  { id: "diagnose", label: "Diagnosis", shared: true },
  { id: "how", label: "How it works", shared: true },
  { id: "evidence", label: "Evidence", shared: false },
  { id: "dosing", label: "Dosing", shared: false },
  { id: "support", label: "Support", shared: false },
];
const QUESTIONS: { q: string; sec: Sec }[] = [
  { q: "How do I know it’s this condition?", sec: "diagnose" },
  { q: "Show me the proof.", sec: "evidence" },
  { q: "What’s the dose for my patient?", sec: "dosing" },
  { q: "Will their insurance cover it?", sec: "support" },
  { q: "How does it actually work?", sec: "how" },
];
const AUD: Record<Aud, { name: string; evidence: string; dose: string; doseRows: [string, string][]; support: string }> = {
  a: {
    name: "Audience A", evidence: "Digestion improved within 1 week in the pivotal study (fictional).",
    dose: "Dosed by body weight", doseRows: [["Under 50 kg", "1 capsule per meal"], ["50–80 kg", "2 capsules per meal"], ["Over 80 kg", "3 capsules per meal"]],
    support: "Program One: co-pay help and a nurse line (fictional).",
  },
  b: {
    name: "Audience B", evidence: "Long-term study in younger patients, up to 2 years (fictional).",
    dose: "Dosed by age", doseRows: [["Under 4 years", "½ capsule per meal"], ["4–12 years", "1 capsule per meal"], ["Over 12 years", "2 capsules per meal"]],
    support: "Program Two: coverage help and home delivery (fictional).",
  },
};
const STEPS = [
  { t: "The capsule is swallowed with a meal.", s: "Take with food. Swallow whole (fictional)." },
  { t: "Its coating protects it through the stomach.", s: "Do not crush or chew the capsule (fictional)." },
  { t: "It releases where digestion happens.", s: "Do not exceed the recommended dose (fictional)." },
];
const SAFETY: Record<Sec, string> = {
  about: "Fictional safety summary · always one tap from full prescribing information.",
  diagnose: "Fictional safety summary · always one tap from full prescribing information.",
  how: "",
  evidence: "Fictional: the most common side effects were mild stomach discomfort and headache.",
  dosing: "Fictional: do not exceed the recommended maximum dose per meal.",
  support: "Fictional: program terms and eligibility apply.",
};
const CODES: [string, string][] = [["Bloating", "X10.1"], ["Fatty stools", "X10.2"], ["Weight loss", "X10.3"], ["Nutrient deficiency", "X10.4"]];

export function AnyQuestion() {
  const [aud, setAud] = useState<Aud>("a");
  const [sec, setSec] = useState<Sec | null>(null);
  const [asked, setAsked] = useState<Sec[]>([]);
  const [step, setStep] = useState(0);
  const [modal, setModal] = useState<Modal>(null);
  const [menu, setMenu] = useState(false);
  const [spec, setSpec] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const modalH = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const moved = useRef(false);
  const a = AUD[aud];
  const cur = SECS.find((s) => s.id === sec);

  useEffect(() => { if (moved.current) heading.current?.focus(); }, [sec, aud]);
  useEffect(() => { if (modal) modalH.current?.focus(); else if (moved.current) opener.current?.focus(); }, [modal]);

  const open = (s: Sec, from?: string) => {
    moved.current = true; setSec(s); setModal(null); setMenu(false); setStep(0); play("press");
    if (from) setAsked((x) => (x.includes(s) ? x : [...x, s]));
    announce(`${SECS.find((x) => x.id === s)!.label}${from ? `, answering: ${from}` : ""}`);
  };
  const switchAud = (k: Aud) => {
    moved.current = true; setAud(k); setMenu(false); play("press");
    announce(`Audience switched to ${AUD[k].name}. Shared modules stay the same; Evidence, Dosing and Support change.`);
  };
  const showModal = (m: Modal, el?: HTMLButtonElement | null) => { if (el) opener.current = el; setModal(m); play("press"); };
  const tagSpec = (t: string) => (spec ? <code className="pb-spec dg-spec">{t}</code> : null);
  const safety = sec === "how" ? STEPS[step].s : sec ? SAFETY[sec] : "Fictional safety summary · Prescribing information on every screen.";

  const page = () => {
    if (!sec) return (
      <div className="dg-home">
        <h3 ref={heading} tabIndex={-1}>Help your patients digest again.</h3>
        <p className="muted">Fictional home screen. The doctor leads; the rep follows.</p>
      </div>
    );
    const H = <><p className="eyebrow">{cur!.shared ? "Shared module" : a.name}</p><h3 ref={heading} tabIndex={-1}>{cur!.label}</h3></>;
    if (sec === "how") return (
      <div>{H}
        <div className="dg-stepper" role="group" aria-label="Steps">
          {STEPS.map((_, i) => <button key={i} type="button" aria-pressed={step === i} onClick={() => { setStep(i); play("press"); announce(`Step ${i + 1}: ${STEPS[i].t} Safety: ${STEPS[i].s}`); }}>{i + 1}</button>)}
        </div>
        <div className="dg-stage"><span className="dg-pill" style={{ ["--p" as string]: step }} aria-hidden="true" /><p><strong>Step {step + 1}.</strong> {STEPS[step].t}</p></div>
        {tagSpec("The safety band changes with each step")}
      </div>
    );
    if (sec === "diagnose") return (
      <div>{H}
        <ol className="dg-list"><li>Discuss symptoms</li><li>Explore history</li><li>Test</li></ol>
        <button type="button" className="dg-more" onClick={(e) => showModal("details", e.currentTarget)}>Details and codes +</button>
        {tagSpec("Shared module · approved once for both audiences")}
      </div>
    );
    if (sec === "evidence") return (
      <div>{H}
        <p className="dg-claim">{a.evidence}</p>
        <div className="demo-bars" aria-hidden="true"><i style={{ width: aud === "a" ? "78%" : "64%" }} /><i style={{ width: aud === "a" ? "41%" : "38%" }} /></div>
        <button type="button" className="dg-more" onClick={(e) => showModal("details", e.currentTarget)}>Study details +</button>
        {tagSpec("One message per page · proof one tap away")}
      </div>
    );
    if (sec === "dosing") return (
      <div>{H}
        <p className="muted">{a.dose}</p>
        <table className="hm-table"><tbody>{a.doseRows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
        {tagSpec("Audience-specific: built like the doctor’s own lookup table")}
      </div>
    );
    if (sec === "support") return (<div>{H}<p>{a.support}</p>{tagSpec("Same template, two programs: only logo, offer and copy change")}</div>);
    return (<div>{H}<p>A condition where the body can’t break down food properly, so nutrients aren’t absorbed (fictional overview).</p>{tagSpec("Shared module · approved once for both audiences")}</div>);
  };

  return (
    <>
      <div className="hm-controls">
        <label className="pb-switch">
          <input type="checkbox" checked={spec} onChange={(e) => { setSpec(e.target.checked); announce(e.target.checked ? "Spec view on" : "Spec view off"); }} />
          <span>Spec view: show the system</span>
        </label>
      </div>
      <div className="dg-layout">
        <div className="dg-asks">
          <p className="eyebrow">The doctor asks…</p>
          <ul role="list">
            {QUESTIONS.map((x) => (
              <li key={x.q}>
                <button type="button" className="dg-q" data-done={asked.includes(x.sec) ? "" : undefined} onClick={() => open(x.sec, x.q)}>
                  <span>{x.q}</span><span className="dg-tick" aria-hidden="true">{asked.includes(x.sec) ? "✓" : "→"}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="muted dg-n" aria-live="polite">{asked.length ? `${asked.length} of ${QUESTIONS.length} answered, in the doctor’s order.` : "Ask in any order."}</p>
        </div>

        <div className="dg-ipad" role="group" aria-label={`Fictional iPad sales aid, ${a.name}`}>
          <div className="dg-screen" data-spec={spec ? "" : undefined}>
            <div className="dg-top">
              <button type="button" className="dg-menu-btn" aria-expanded={menu} aria-controls="dg-drawer" onClick={() => setMenu((m) => !m)}>☰</button>
              <span className="dg-aud">{a.name}</span>
              <span className="dg-pi">Prescribing information</span>
            </div>
            {menu && (
              <div id="dg-drawer" className="dg-drawer">
                <p className="eyebrow">Audience</p>
                {(["a", "b"] as Aud[]).map((k) => (
                  <label key={k} className="chip-radio"><input type="radio" name="dg-aud" checked={aud === k} onChange={() => switchAud(k)} /><span>{AUD[k].name}</span></label>
                ))}
                {tagSpec("One shell, one toggle: two audiences without two products")}
              </div>
            )}
            <div className="dg-page">{page()}</div>
            <div className="dg-safety" aria-live="polite"><strong>Safety</strong> {safety}</div>
            <nav className="dg-bar" aria-label="Sections">
              <button type="button" aria-current={sec === null ? "page" : undefined} onClick={() => { moved.current = true; setSec(null); setModal(null); }} aria-label="Home">⌂</button>
              {SECS.map((s) => (
                <button key={s.id} type="button" aria-current={sec === s.id ? "page" : undefined} data-shared={s.shared ? "" : undefined} onClick={() => open(s.id)}>{s.label}</button>
              ))}
            </nav>

            {modal && (
              <div className="dg-scrim" onKeyDown={(e) => { if (e.key === "Escape") setModal(null); }}>
                <div className="dg-modal" role="dialog" aria-modal="true" aria-labelledby="dg-m-h">
                  <div className="dg-m-top">
                    {modal === "codes" ? <button type="button" className="dg-back" onClick={() => setModal("details")}>‹ Back</button> : <span />}
                    <button type="button" className="dg-x" aria-label="Close" onClick={() => setModal(null)}>✕</button>
                  </div>
                  {modal === "details" ? (
                    <>
                      <h4 id="dg-m-h" ref={modalH} tabIndex={-1}>{sec === "evidence" ? "Study details" : "How the diagnosis works"}</h4>
                      <p>{sec === "evidence" ? "Randomized, 1-week study; 120 adults (fictional). Limitations shown beside the data." : "Symptoms overlap with other conditions, so a short checklist and one test confirm it (fictional)."}</p>
                      <button type="button" className="dg-more" onClick={() => setModal("codes")}>Diagnosis codes +</button>
                    </>
                  ) : (
                    <>
                      <h4 id="dg-m-h" ref={modalH} tabIndex={-1}>Diagnosis codes (fictional)</h4>
                      <table className="hm-table"><tbody>{CODES.map(([k, v]) => <tr key={v}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
                    </>
                  )}
                  {tagSpec(modal === "codes" ? "Back returns one level · ✕ closes the stack" : "Same modal grammar on every evidence pop-up")}
                  <div className="dg-safety dg-m-safety"><strong>Safety</strong> {safety}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="muted" style={{ marginTop: ".8rem", fontSize: ".9rem" }}>Ask the questions in any order. Open the study details, then the codes: Back returns one level, ✕ closes everything. Switch the audience from the ☰ menu.</p>
    </>
  );
}
