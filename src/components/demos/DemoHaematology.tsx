"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { announce } from "@/lib/announce";
import "./demo-haematology.css";

/**
 * Haematology demo (v3.3) · “Pick the patient, not the trial”.
 * Rebuilt from the case study’s decisions: patient type before trial name, three outcome cards
 * as entry points, one chart grammar, results always visible / methods on demand, and charts
 * re-composed (not shrunk) for mobile. All names, studies and figures are fictional.
 */
type PathId = "new" | "prev";
type Device = "desktop" | "mobile";
type Ep = { id: string; name: string; badge: string; tx: number; cmp: number; call: string; plain: string };
type Page = { kind: "home" } | { kind: "path"; path: PathId; ep?: string } | { kind: "safety" };

const PATHS: Record<PathId, { patient: string; study: string; cmpName: string; eps: Ep[]; methods: string[] }> = {
  new: {
    patient: "Newly treated patients",
    study: "Study A",
    cmpName: "Standard therapy",
    eps: [
      { id: "resp", name: "Response rate", badge: "Primary endpoint", tx: 34, cmp: 31, call: "Comparable to standard therapy", plain: "About 1 in 3 patients responded on either treatment." },
      { id: "tf", name: "Transfusion-free", badge: "Secondary endpoint", tx: 62, cmp: 44, call: "~1.4× more patients", plain: "More patients went 12 weeks without a transfusion." },
    ],
    methods: ["Randomized, double-blind, 24 weeks", "400 adults, two treatment arms", "Response measured at week 24"],
  },
  prev: {
    patient: "Previously treated patients",
    study: "Study B",
    cmpName: "Comparator",
    eps: [
      { id: "sym", name: "Symptom relief", badge: "Co-primary endpoint", tx: 40, cmp: 15, call: "~2.7× greater", plain: "Far more patients reported their symptoms easing." },
      { id: "tf", name: "Transfusion-free", badge: "Co-primary endpoint", tx: 35, cmp: 22, call: "~1 in 3 patients", plain: "About 1 in 3 patients went without a transfusion." },
      { id: "resp", name: "Response rate", badge: "Secondary endpoint", tx: 18, cmp: 3, call: "~6× greater", plain: "Responses were rare on the comparator." },
    ],
    methods: ["Randomized, double-blind, 24 weeks", "190 adults already treated once", "Two co-primary endpoints at week 24"],
  },
};
const OUTCOMES: { label: string; path: PathId; ep: string; line: string }[] = [
  { label: "Symptom relief", path: "prev", ep: "sym", line: "Previously treated patients" },
  { label: "Transfusion-free", path: "prev", ep: "tf", line: "Previously treated patients" },
  { label: "Response rate", path: "new", ep: "resp", line: "Newly treated patients" },
];
const RULES = {
  nav: "Rule 1 · Patient type comes before the trial name",
  cards: "Home: three outcomes, each one click from its chart",
  chart: "Rule 2 · Treatment always in the accent colour, comparator always muted",
  badge: "Endpoint type on the chart, not in a footnote",
  methods: "Rule 3 · Results never hidden. Methods can be.",
  clicks: "Any page ≤ 2 clicks on desktop, ≤ 3 taps on mobile",
  mobile: "Rule 5 · Same evidence on mobile, re-composed, never cut",
};

export function PatientFirst() {
  const [device, setDevice] = useState<Device>("desktop");
  const [spec, setSpec] = useState(false);
  const [page, setPage] = useState<Page>({ kind: "home" });
  const [clicks, setClicks] = useState(0);
  const [menu, setMenu] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const target = useRef<HTMLElement | null>(null);
  const moved = useRef(false);
  const mobile = device === "mobile";

  useEffect(() => {
    if (!moved.current) return;
    (target.current ?? heading.current)?.focus({ preventScroll: false });
    target.current = null;
  }, [page]);

  const go = (p: Page, label: string) => {
    moved.current = true;
    const n = p.kind === "home" ? 0 : clicks + 1;
    setClicks(n); setPage(p); setMenu(false); play("press");
    announce(p.kind === "home" ? "Home" : `${label}. Reached in ${n} ${mobile ? (n === 1 ? "tap" : "taps") : n === 1 ? "click" : "clicks"}.`);
  };
  const openMenu = () => { setMenu((m) => !m); setClicks((c) => c + 1); play("press"); };
  const S = (k: keyof typeof RULES) => (spec ? <code className="pb-spec hm-spec">{RULES[k]}</code> : null);
  const unit = mobile ? "tap" : "click";

  const Nav = () => (
    <nav className="hm-nav" aria-label="Fictional site">
      <span className="hm-logo" aria-hidden="true">◆ Product</span>
      {mobile ? (
        <button type="button" className="hm-navbtn" aria-expanded={menu} aria-controls="hm-menu" onClick={openMenu}>☰ Menu</button>
      ) : (
        <div className="hm-links">
          <button type="button" className="hm-navbtn" onClick={() => go({ kind: "home" }, "Home")}>Home</button>
          <button type="button" className="hm-navbtn" aria-expanded={menu} aria-controls="hm-menu" onClick={openMenu}>Efficacy ▾</button>
          <button type="button" className="hm-navbtn" onClick={() => go({ kind: "safety" }, "Safety")}>Safety</button>
        </div>
      )}
      {menu && (
        <ul id="hm-menu" className="hm-menu" role="list">
          {mobile && <li><button type="button" onClick={() => go({ kind: "home" }, "Home")}>Home</button></li>}
          {mobile && <li className="hm-menu-h" aria-hidden="true">Efficacy</li>}
          {(Object.keys(PATHS) as PathId[]).map((id) => (
            <li key={id}>
              <button type="button" onClick={() => go({ kind: "path", path: id }, PATHS[id].patient)}>
                <strong>{PATHS[id].patient}</strong><span>{PATHS[id].study}</span>
              </button>
            </li>
          ))}
          {mobile && <li><button type="button" onClick={() => go({ kind: "safety" }, "Safety")}>Safety</button></li>}
        </ul>
      )}
    </nav>
  );

  const Chart = ({ ep, cmpName, hit }: { ep: Ep; cmpName: string; hit: boolean }) => (
    <figure key={ep.id} className="hm-chart" data-hit={hit ? "" : undefined} tabIndex={-1} id={`hm-ep-${ep.id}`}
      ref={hit ? (el) => { target.current = el; } : undefined} aria-labelledby={`hm-ep-${ep.id}-t`}>
      <div className="hm-chart-head">
        <figcaption id={`hm-ep-${ep.id}-t`}>{ep.name}</figcaption>
        <span className="hm-badge">{ep.badge}</span>
      </div>
      {mobile ? (
        <div className="hm-tiles">
          <div className="hm-tile tx"><b>{ep.tx}%</b><span>Treatment</span></div>
          <div className="hm-tile cmp"><b>{ep.cmp}%</b><span>{cmpName}</span></div>
        </div>
      ) : (
        <div className="hm-bars" aria-hidden="true">
          <div className="hm-bar tx" style={{ ["--v" as string]: ep.tx }}><b>{ep.tx}%</b><span>Treatment</span></div>
          <div className="hm-bar cmp" style={{ ["--v" as string]: ep.cmp }}><b>{ep.cmp}%</b><span>{cmpName}</span></div>
        </div>
      )}
      <p className="sr-only">{`Treatment ${ep.tx}%, ${cmpName} ${ep.cmp}%.`}</p>
      <p className="hm-call"><strong>{ep.call}</strong> {ep.plain}</p>
    </figure>
  );

  let body: React.ReactNode;
  if (page.kind === "home") {
    body = (
      <>
        <section className="hm-hero">
          <h3 ref={heading} tabIndex={-1}>For adults with a rare blood disorder, and the anaemia that comes with it.</h3>
          <p className="muted">Fictional homepage. Start from the outcome you care about.</p>
        </section>
        <div className="hm-cards">
          {OUTCOMES.map((o) => (
            <button key={o.label} type="button" className="hm-card" onClick={() => go({ kind: "path", path: o.path, ep: o.ep }, `${o.label}, ${PATHS[o.path].patient}`)}>
              <strong>{o.label}</strong><span>{o.line}</span><span className="hm-go" aria-hidden="true">See the data →</span>
            </button>
          ))}
        </div>
        {S("cards")}
      </>
    );
  } else if (page.kind === "safety") {
    body = (
      <section>
        <h3 ref={heading} tabIndex={-1}>Safety</h3>
        <p className="muted">One table, grouped by body system, so any reaction can be found in one scan (fictional).</p>
        <table className="hm-table">
          <thead><tr><th scope="col">Body system</th><th scope="col">Reaction</th><th scope="col">Patients</th></tr></thead>
          <tbody>
            <tr><th scope="row" rowSpan={2}>Digestive</th><td>Nausea</td><td>14%</td></tr>
            <tr><td>Diarrhoea</td><td>11%</td></tr>
            <tr><th scope="row">Blood</th><td>Low platelets</td><td>9%</td></tr>
            <tr><th scope="row">General</th><td>Tiredness</td><td>8%</td></tr>
          </tbody>
        </table>
      </section>
    );
  } else {
    const p = PATHS[page.path];
    body = (
      <section>
        <p className="eyebrow">Efficacy · {p.study}</p>
        <h3 ref={heading} tabIndex={-1}>{p.patient}</h3>
        {S("nav")}
        <div className="hm-chips" role="group" aria-label="Jump to a result">
          {p.eps.map((e) => (
            <button key={e.id} type="button" className="hm-chip" aria-current={page.ep === e.id ? "true" : undefined}
              onClick={() => { moved.current = true; setPage({ ...page, ep: e.id }); announce(e.name); }}>{e.name}</button>
          ))}
        </div>
        <div className="hm-charts">
          {p.eps.map((e) => Chart({ ep: e, cmpName: p.cmpName, hit: page.ep === e.id }))}
        </div>
        {S("chart")}{S("badge")}
        <details className="hm-methods">
          <summary>Study design</summary>
          <ul>{p.methods.map((m) => <li key={m}>{m}</li>)}</ul>
        </details>
        {S("methods")}
      </section>
    );
  }

  return (
    <>
      <div className="hm-controls">
        <fieldset className="hm-seg">
          <legend className="sr-only">Device</legend>
          {(["desktop", "mobile"] as Device[]).map((d) => (
            <label key={d}>
              <input type="radio" name="hm-device" checked={device === d}
                onChange={() => { setDevice(d); setMenu(false); play("press"); announce(`${d === "desktop" ? "Desktop" : "Mobile"} view`); }} />
              <span>{d === "desktop" ? "Desktop" : "Mobile"}</span>
            </label>
          ))}
        </fieldset>
        <label className="pb-switch">
          <input type="checkbox" checked={spec} onChange={(e) => { setSpec(e.target.checked); announce(e.target.checked ? "Spec view on: each element shows its rule" : "Spec view off"); }} />
          <span>Spec view: show the rules</span>
        </label>
      </div>
      <div className="demo-frame hm-frame" data-device={device} role="group" aria-label={`Fictional website for healthcare professionals, ${device} view`}>
        <div className="demo-chrome" aria-hidden="true"><i /><i /><i /><span>Fictional HCP website · {mobile ? "360 px" : "1,440 px"}</span></div>
        <div className="demo-body hm-body">
          {Nav()}
          <div className="hm-meta">
            <span className="hm-clicks" data-ok={clicks <= (mobile ? 3 : 2) ? "" : undefined}>
              {page.kind === "home" ? "Start here" : `Reached in ${clicks} ${clicks === 1 ? unit : unit + "s"}`}
            </span>
            {page.kind !== "home" && <button type="button" className="link" onClick={() => go({ kind: "home" }, "Home")}>Back to home</button>}
          </div>
          {S("clicks")}
          {mobile && S("mobile")}
          {body}
          <footer className="hm-band"><strong>Indication · References · Report a side effect</strong><span>Same place on every page (fictional).</span></footer>
        </div>
      </div>
      <p className="muted" style={{ marginTop: ".8rem", fontSize: ".9rem" }}>Pick an outcome, or open Efficacy and choose a patient type. Then switch to Mobile: the same charts, re-composed for a phone.</p>
    </>
  );
}
