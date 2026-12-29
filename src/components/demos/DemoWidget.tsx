"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { announce } from "@/lib/announce";
import "./demo-profile-builder.css";
import "./demo-team-pledge.css";

/** Decision demos (PRD §6.2). All content is fictional: “Condition A”, “Study 1”, etc. */
export function DemoWidget({ slug }: { slug: string }) {
  if (slug === "two-click-map") return <TwoClickMap />;
  if (slug === "profile-builder") return <ProfileBuilder />;
  if (slug === "any-order-sales-aid") return <AnyOrder />;
  if (slug === "one-system-two-conditions") return <OneSystem />;
  if (slug === "team-pledge") return <TeamPledge />;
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
/* v3.0 · Rebuilt from the case study “The prototype that became the spec”. All copy is fictional:
   real parameter names, rewritten insights, no study figures, fictional slide numbers. */
type PbKey = "eos" | "feno" | "exa" | "bio" | "acq";
type PbVals = { eos: number; feno: number; exa: number; bio: "" | "yes" | "no"; acq: number };
const PB_DEFAULT: PbVals = { eos: 100, feno: 20, exa: 0, bio: "", acq: 1.0 };
type PbRule = { id: string; key: PbKey; tier?: number; section: string; title: string; text: string; when: (v: PbVals) => boolean; spec: string; slide: string };
const PB_RULES: PbRule[] = [
  { id: "eos150", key: "eos", tier: 1, section: "Biomarkers", title: "Eosinophils 150–299", text: "A moderate eosinophil count is worth tracking over time. One reading rarely tells the whole story.", when: (v) => v.eos >= 150 && v.eos < 300, spec: "eosinophils ≥ 150 and < 300", slide: "Slide 08 · Eosinophils over time" },
  { id: "eos300", key: "eos", tier: 2, section: "Biomarkers", title: "Eosinophils ≥ 300", text: "A higher count points to eosinophilic inflammation as a likely driver of this patient’s symptoms.", when: (v) => v.eos >= 300 && v.eos < 1500, spec: "eosinophils ≥ 300 (replaces the lower tier)", slide: "Slide 12 · Inflammation and flare-ups" },
  { id: "eos1500", key: "eos", tier: 3, section: "Biomarkers", title: "Eosinophils ≥ 1,500", text: "A very high count can signal another eosinophil-driven disease. Worth looking beyond asthma.", when: (v) => v.eos >= 1500, spec: "eosinophils ≥ 1,500 (replaces lower tiers)", slide: "Slide 24 · Other eosinophil-driven diseases" },
  { id: "feno", key: "feno", section: "Biomarkers", title: "FeNO ≥ 25 ppb", text: "Raised FeNO adds a second inflammation marker to the picture.", when: (v) => v.feno >= 25, spec: "FeNO ≥ 25", slide: "Slide 14 · Two markers, one picture" },
  { id: "exa", key: "exa", section: "Exacerbations", title: "2 or more flare-ups this year", text: "Repeated flare-ups despite treatment are a signal to reassess the plan.", when: (v) => v.exa >= 2, spec: "flare-ups ≥ 2", slide: "Slide 17 · The cost of flare-ups" },
  { id: "bioNo", key: "bio", section: "Biologic experience", title: "Never on a biologic", text: "Guidelines describe when a targeted add-on therapy may be considered.", when: (v) => v.bio === "no", spec: "biologic = No", slide: "Slide 30 · When to consider an add-on" },
  { id: "bioYes", key: "bio", section: "Biologic experience", title: "Already on a biologic", text: "Guidelines describe how to judge the response, and when to switch.", when: (v) => v.bio === "yes", spec: "biologic = Yes", slide: "Slide 31 · Judging the response" },
  { id: "acq", key: "acq", section: "Quality of life", title: "Control score ≥ 1.5", text: "This score suggests the asthma is not well controlled day to day.", when: (v) => v.acq >= 1.5, spec: "control score ≥ 1.5", slide: "Slide 20 · Living with poor control" },
];
const pbActive = (v: PbVals, touched: Partial<Record<PbKey, number>>) => {
  const hits = PB_RULES.filter((r) => touched[r.key] !== undefined && r.when(v));
  return hits.sort((a, b) => (touched[b.key] ?? 0) - (touched[a.key] ?? 0) || PB_RULES.indexOf(a) - PB_RULES.indexOf(b));
};

function ProfileBuilder() {
  const [v, setV] = useState<PbVals>(PB_DEFAULT);
  const [touched, setTouched] = useState<Partial<Record<PbKey, number>>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [slide, setSlide] = useState<PbRule | null>(null);
  const [spec, setSpec] = useState(false);
  const [undo, setUndo] = useState<{ v: PbVals; touched: Partial<Record<PbKey, number>> } | null>(null);
  const tick = useRef(0);
  const back = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<string | null>(null);
  const active = pbActive(v, touched);
  const expanded = active.find((r) => r.id === open) ?? active[0];

  const change = <K extends PbKey>(key: K, val: PbVals[K]) => {
    const nv = { ...v, [key]: val };
    const nt = { ...touched, [key]: ++tick.current };
    const before = pbActive(v, touched).map((r) => r.id);
    const now = pbActive(nv, nt);
    setV(nv); setTouched(nt); setOpen(null); setUndo(null);
    const fresh = now.find((r) => r.key === key && !before.includes(r.id));
    if (fresh) { announce(`New talking point: ${fresh.title}`); play("press"); }
  };
  const reset = () => {
    setUndo({ v, touched }); setV(PB_DEFAULT); setTouched({}); setOpen(null);
    announce("Profile cleared. Undo is available.");
  };
  const restore = () => { if (!undo) return; setV(undo.v); setTouched(undo.touched); setUndo(null); announce("Profile restored"); };
  const openSlide = (r: PbRule) => { returnTo.current = r.id; setSlide(r); play("press"); };
  const closeSlide = () => { setSlide(null); play("press"); };

  useEffect(() => { if (slide) back.current?.focus(); }, [slide]);
  useEffect(() => {
    if (slide || !returnTo.current) return;
    document.getElementById(`pb-ev-${returnTo.current}`)?.focus();
    returnTo.current = null;
  }, [slide]);

  const fmt = (n: number) => n.toLocaleString("en-CA");
  return (
    <>
      <label className="pb-switch">
        <input type="checkbox" checked={spec} onChange={(e) => { setSpec(e.target.checked); announce(e.target.checked ? "Spec view on: each talking point shows its rule" : "Spec view off"); }} />
        <span>Spec view: show the rule behind each talking point</span>
      </label>
      <Frame label="Fictional iPad sales aid · patient profile builder">
        {slide ? (
          <div className="demo-page pb-slide">
            <button ref={back} type="button" className="pb-back" onClick={closeSlide} data-cursor="Back">← Back to the profile</button>
            <p className="eyebrow">{slide.slide}</p>
            <h3>{slide.title}: the evidence</h3>
            <p className="muted">A fictional evidence slide. In the real tool, this is the approved slide behind the talking point, with its references.</p>
            <div className="demo-bars" aria-hidden="true"><i style={{ width: "72%" }} /><i style={{ width: "44%" }} /><i style={{ width: "58%" }} /></div>
            <p className="muted pb-keep">Your patient is kept: {Object.keys(touched).length} of 5 values set. Go back and nothing is lost.</p>
          </div>
        ) : (
          <div className="demo-split">
            <form className="demo-form pb-form" onSubmit={(e) => e.preventDefault()}>
              <div className="pb-field">
                <label htmlFor="pb-eos">Blood eosinophils <output htmlFor="pb-eos">{fmt(v.eos)}{v.eos >= 1500 ? "+" : ""} cells/µL</output></label>
                <input id="pb-eos" type="range" min={0} max={1500} step={10} value={v.eos} onChange={(e) => change("eos", Number(e.target.value))} />
              </div>
              <div className="pb-field">
                <label htmlFor="pb-feno">FeNO <output htmlFor="pb-feno">{v.feno}{v.feno >= 150 ? "+" : ""} ppb</output></label>
                <input id="pb-feno" type="range" min={0} max={150} step={1} value={v.feno} onChange={(e) => change("feno", Number(e.target.value))} />
              </div>
              <div className="pb-field">
                <span className="pb-lab" id="pb-exa-l">Flare-ups in the past year</span>
                <div className="pb-step" role="group" aria-labelledby="pb-exa-l">
                  <button type="button" aria-label="One fewer flare-up" disabled={v.exa <= 0} onClick={() => change("exa", Math.max(0, v.exa - 1))}>−</button>
                  <output aria-live="polite">{v.exa}{v.exa >= 6 ? "+" : ""}</output>
                  <button type="button" aria-label="One more flare-up" disabled={v.exa >= 6} onClick={() => change("exa", Math.min(6, v.exa + 1))}>+</button>
                </div>
              </div>
              <fieldset>
                <legend>Ever treated with a biologic?</legend>
                <div className="chips-row">
                  {(["yes", "no"] as const).map((b) => (
                    <label key={b} className="chip-radio"><input type="radio" name="pb-bio" checked={v.bio === b} onChange={() => change("bio", b)} /><span>{b === "yes" ? "Yes" : "No"}</span></label>
                  ))}
                </div>
              </fieldset>
              <div className="pb-field">
                <label htmlFor="pb-acq">Asthma control score <output htmlFor="pb-acq">{v.acq.toFixed(1)}</output></label>
                <input id="pb-acq" type="range" min={0} max={6} step={0.1} value={v.acq} onChange={(e) => change("acq", Math.round(Number(e.target.value) * 10) / 10)} />
              </div>
              <div className="pb-tools">
                <button type="button" className="link" onClick={reset} disabled={!Object.keys(touched).length}>Reset profile</button>
                {undo && <button type="button" className="link" onClick={restore}>Undo</button>}
              </div>
            </form>
            <div className="demo-result pb-result">
              <p className="eyebrow">Talking points <span className="pb-n">{active.length}</span></p>
              {!active.length ? (
                <p className="muted">Change a value to describe the patient. Talking points only appear once something changes.</p>
              ) : (
                <ol className="pb-tps" role="list">
                  {active.map((r) => {
                    const isOpen = r === expanded;
                    return (
                      <li key={r.id} className="pb-tp" data-open={isOpen ? "" : undefined}>
                        <button type="button" className="pb-tp-head" aria-expanded={isOpen} aria-controls={`pb-tp-${r.id}`} onClick={() => setOpen(r.id)}>
                          <span className="pb-sec">{r.section}</span><strong>{r.title}</strong>
                        </button>
                        <div id={`pb-tp-${r.id}`} className="pb-tp-body" hidden={!isOpen}>
                          <p>{r.text}</p>
                          <button id={`pb-ev-${r.id}`} type="button" className="pb-ev-btn" onClick={() => openSlide(r)} data-cursor="Evidence">View the evidence</button>
                        </div>
                        {spec && <code className="pb-spec">IF {r.spec} → {r.slide}</code>}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>
        )}
      </Frame>
      <p className="muted" style={{ marginTop: ".8rem", fontSize: ".9rem" }}>Push eosinophils past 300: the lower tier gives way. Open the evidence, then come back: the patient is still there.</p>
    </>
  );
}

/* 5. Team pledge -------------------------------------------------------------- */
/* v3.1 · From the oncology campaign case study. Everything is fictional: invented teams, colours
   and totals. Only the scoring rules are real campaign mechanics: pledge +25, share +50. */
const TP_TEAMS = [
  { id: "harbour", name: "Harbour Gulls", color: "#3f6fd8", pts: 4325 },
  { id: "summit", name: "Summit Lynx", color: "#23775a", pts: 4150 },
  { id: "prairie", name: "Prairie Bison", color: "#b4682a", pts: 3975 },
  { id: "river", name: "River Otters", color: "#6c4fb8", pts: 3800 },
  { id: "iron", name: "Ironwood Elk", color: "#5b6573", pts: 3550 },
];
const TP_PLEDGE = 25, TP_SHARE = 50;
type TpStep = "pick" | "pledged" | "shared" | "duplicate" | "leaving";
const TP_SPEC: Record<TpStep, string> = {
  pick: "Hero: live standings · health message in the headline · pledge = +25 for your team",
  pledged: "Thank-you state → share prompt (+50, twice the pledge)",
  shared: "Share card: what fans post is the game, not a health claim",
  duplicate: "Edge state: duplicate entry → no dead end, offer the share instead",
  leaving: "Edge state: leaving-site notice → clear way back, or continue",
};

function TeamPledge() {
  const [pts, setPts] = useState<Record<string, number>>(() => Object.fromEntries(TP_TEAMS.map((t) => [t.id, t.pts])));
  const [team, setTeam] = useState<string>("");
  const [step, setStep] = useState<TpStep>("pick");
  const [prev, setPrev] = useState<TpStep>("pick");
  const [pledged, setPledged] = useState(false);
  const [shared, setShared] = useState(false);
  const [bump, setBump] = useState<{ id: string; n: number } | null>(null);
  const [spec, setSpec] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } heading.current?.focus(); }, [step]);

  const board = [...TP_TEAMS].sort((a, b) => pts[b.id] - pts[a.id]);
  const rank = (id: string) => board.findIndex((t) => t.id === id) + 1;
  const name = (id: string) => TP_TEAMS.find((t) => t.id === id)?.name ?? "";
  const add = (n: number) => {
    const before = rank(team);
    const next = { ...pts, [team]: pts[team] + n };
    setPts(next); setBump({ id: team, n }); play("press");
    const after = [...TP_TEAMS].sort((a, b) => next[b.id] - next[a.id]).findIndex((t) => t.id === team) + 1;
    announce(`+${n} points for the ${name(team)}${after < before ? `. They move up to number ${after}` : ""}.`);
  };
  const pledge = () => {
    if (!team) return;
    if (pledged) { setStep("duplicate"); announce("You already pledged."); return; }
    setPledged(true); add(TP_PLEDGE); setStep("pledged");
  };
  const share = () => { if (shared) return; setShared(true); add(TP_SHARE); setStep("shared"); };
  const leave = () => { setPrev(step); setStep("leaving"); };
  const reset = () => {
    setPts(Object.fromEntries(TP_TEAMS.map((t) => [t.id, t.pts]))); setTeam(""); setPledged(false); setShared(false);
    setBump(null); setStep("pick"); announce("Demo reset");
  };
  const fmt = (n: number) => n.toLocaleString("en-CA");

  return (
    <>
      <label className="pb-switch">
        <input type="checkbox" checked={spec} onChange={(e) => { setSpec(e.target.checked); announce(e.target.checked ? "Spec view on: each state shows its role" : "Spec view off"); }} />
        <span>Spec view: label each state</span>
      </label>
      <Frame label="Fictional league partner site · team pledge">
        <div className="demo-split tp">
          <div className="tp-board">
            <p className="eyebrow">Live standings</p>
            <ol className="tp-list" role="list">
              {board.map((t, i) => (
                <li key={t.id} className="tp-row" data-mine={t.id === team ? "" : undefined} style={{ ["--t" as string]: t.color }}>
                  <span className="tp-rank" aria-hidden="true">{i + 1}</span>
                  <span className="tp-dot" aria-hidden="true" />
                  <span className="tp-name">{t.name}</span>
                  <span className="tp-pts"><span className="sr-only">{`number ${i + 1}, `}</span>{fmt(pts[t.id])}<span className="sr-only"> points</span></span>
                  {bump?.id === t.id && <span key={`${bump.n}-${pts[t.id]}`} className="tp-bump" aria-hidden="true">+{bump.n}</span>}
                </li>
              ))}
            </ol>
            <p className="muted tp-prize">Top team’s fans win prizes, and a donation goes to a cancer charity in their city (fictional).</p>
          </div>

          <div className="tp-panel" aria-live="polite">
            {step === "pick" && (
              <>
                <h3 ref={heading} tabIndex={-1}>Your team needs you to talk about cancer screening.</h3>
                <p className="muted">Pledge to talk to your doctor about screening, and score {TP_PLEDGE} points for your team.</p>
                <label className="tp-lab" htmlFor="tp-team">Your team</label>
                <select id="tp-team" className="tp-select" value={team} onChange={(e) => setTeam(e.target.value)}>
                  <option value="">Choose a team</option>
                  {TP_TEAMS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <button type="button" className="pb-ev-btn tp-cta" disabled={!team} onClick={pledge} data-cursor="Pledge">I pledge · +{TP_PLEDGE}</button>
                <p className="tp-fine">This is health information, not medical advice. <button type="button" className="link" onClick={leave}>Screening guidelines ↗</button></p>
              </>
            )}
            {step === "pledged" && (
              <>
                <h3 ref={heading} tabIndex={-1}>+{TP_PLEDGE} for the {name(team)}.</h3>
                <p>Now double it. Share your pledge and score <strong>+{TP_SHARE}</strong> more.</p>
                <button type="button" className="pb-ev-btn tp-cta" onClick={share} data-cursor="Share">Share for +{TP_SHARE}</button>
                <div className="tp-tools"><button type="button" className="link" onClick={pledge}>Pledge again</button></div>
              </>
            )}
            {step === "shared" && (
              <>
                <h3 ref={heading} tabIndex={-1}>Shared. +{TP_SHARE} for the {name(team)}.</h3>
                <div className="tp-card" style={{ ["--t" as string]: TP_TEAMS.find((t) => t.id === team)?.color }}>
                  <span className="eyebrow">Share card (fictional)</span>
                  <strong>I just scored {TP_PLEDGE} for the {name(team)}.</strong>
                  <span>Your move. Who are you playing for?</span>
                </div>
                <p className="muted">One pledge plus one share: {TP_PLEDGE + TP_SHARE} points. The share is worth twice the pledge.</p>
                <div className="tp-tools"><button type="button" className="link" onClick={pledge}>Pledge again</button></div>
              </>
            )}
            {step === "duplicate" && (
              <>
                <h3 ref={heading} tabIndex={-1}>You’ve already pledged for the {name(team)}.</h3>
                <p>{shared ? "You’ve shared too. Thanks for playing: check the standings to see where your team sits." : `One pledge per fan. But your share still counts: +${TP_SHARE} for your team.`}</p>
                {!shared && <button type="button" className="pb-ev-btn tp-cta" onClick={share}>Share for +{TP_SHARE}</button>}
                <div className="tp-tools"><button type="button" className="link" onClick={() => setStep(shared ? "shared" : "pledged")}>Back</button></div>
              </>
            )}
            {step === "leaving" && (
              <div className="tp-notice" role="region" aria-labelledby="tp-leave-h" aria-describedby="tp-leave-p">
                <h3 id="tp-leave-h" ref={heading} tabIndex={-1}>You’re about to leave this site.</h3>
                <p id="tp-leave-p">The page you’re going to isn’t run by this campaign (fictional notice). Your pledge and points are saved.</p>
                <div className="tp-tools">
                  <button type="button" className="pb-ev-btn" onClick={() => setStep(prev)}>Stay here</button>
                  <button type="button" className="link" onClick={() => { announce("In the real site, the external page would open now."); setStep(prev); }}>Continue</button>
                </div>
              </div>
            )}
            {spec && <code className="pb-spec">{TP_SPEC[step]}</code>}
            {pledged && step !== "leaving" && <div className="tp-tools tp-reset"><button type="button" className="link" onClick={reset}>Reset demo</button></div>}
          </div>
        </div>
      </Frame>
      <p className="muted" style={{ marginTop: ".8rem", fontSize: ".9rem" }}>Pledge, then share: watch your team climb. Then try to pledge twice, or tap the external link: no state is a dead end.</p>
    </>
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
  b: { name: "Condition B", accent: "#23775a", soft: "#e2f3ec", shape: "14px" },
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
