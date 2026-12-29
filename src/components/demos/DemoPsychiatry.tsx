"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { announce } from "@/lib/announce";
import "./demo-psychiatry.css";

/**
 * Psychiatry demo (v3.4) · “Two sites, one system”.
 * From the case study: one site per condition on one shared component set, safety information
 * that never disappears (sticky column on desktop, pull-up tray on mobile), and one clear
 * “What’s next?” on every page. Conditions, copy and offers are fictional.
 */
type Cond = "a" | "b";
type Device = "desktop" | "mobile";
type PageId = "home" | "about" | "take" | "save";
const ORDER: PageId[] = ["home", "about", "take", "save"];
const NAV: Record<PageId, string> = { home: "Home", about: "About", take: "How to take it", save: "Savings" };

const COND: Record<Cond, { name: string; hero: string; sub: string; about: string; take: string; hue: string }> = {
  a: {
    name: "Condition A",
    hero: "Steadier days start with the right plan.",
    sub: "Plain answers for people living with Condition A, and the people who support them.",
    about: "Condition A brings shifts in mood and energy that can last for days or weeks. Treatment aims to keep those shifts smaller and less frequent.",
    take: "One tablet, once a day, at about the same time. With or without food.",
    hue: "#2f7480",
  },
  b: {
    name: "Condition B",
    hero: "Clearer thinking, one day at a time.",
    sub: "Plain answers for people living with Condition B, and the people who support them.",
    about: "Condition B can change how a person thinks, feels and sees the world. Treatment aims to ease symptoms and help prevent relapse.",
    take: "One tablet, once a day, at about the same time. With or without food.",
    hue: "#6a4fae",
  },
};
const SAFETY = [
  "Fictional important safety information. This panel stays in view on every page, including pop-ups and error pages.",
  "Tell your doctor about all medicines you take. Do not stop treatment without talking to your doctor.",
  "Common side effects (fictional): drowsiness, weight change, dizziness.",
];
const PARTS = ["Header", "Hero", "Card", "Next step", "Safety", "Footer"] as const;

export function TwoSitesOneSystem() {
  const [cond, setCond] = useState<Cond>("a");
  const [device, setDevice] = useState<Device>("desktop");
  const [page, setPage] = useState<PageId>("home");
  const [parts, setParts] = useState(false);
  const [tray, setTray] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const mobile = device === "mobile";
  const c = COND[cond];
  const next = ORDER[(ORDER.indexOf(page) + 1) % ORDER.length];

  useEffect(() => { if (moved.current) heading.current?.focus(); }, [page, cond]);
  const go = (p: PageId) => { moved.current = true; setPage(p); setTray(false); play("press"); announce(`${c.name}: ${NAV[p]}`); };
  const switchCond = (k: Cond) => { if (k === cond) return; moved.current = true; setCond(k); play("press"); announce(`Switched to the ${COND[k].name} site. Same components, new message.`); };
  const tag = (label: (typeof PARTS)[number]) => (parts ? { "data-part": label } : {});

  const content = () => {
    if (page === "home") return (
      <>
        <section className="ps-hero" {...tag("Hero")}>
          <h3 ref={heading} tabIndex={-1}>{c.hero}</h3>
          <p>{c.sub}</p>
        </section>
        <div className="ps-cards">
          {(["about", "take", "save"] as PageId[]).map((p) => (
            <button key={p} type="button" className="ps-card" {...tag("Card")} onClick={() => go(p)}>
              <span className="ps-ico" aria-hidden="true" /><strong>{NAV[p]}</strong>
              <span>{p === "about" ? `What ${c.name} is` : p === "take" ? "Your daily routine" : "Pay as little as $0 (fictional)"}</span>
            </button>
          ))}
        </div>
      </>
    );
    if (page === "save") return (
      <section className="ps-page" {...tag("Hero")}>
        <h3 ref={heading} tabIndex={-1}>Pay as little as $0 for your prescription.</h3>
        <p className="muted">Fictional offer. Benefit first, then two simple ways to get the card.</p>
        <div className="ps-two">
          <button type="button" className="ps-card" {...tag("Card")} onClick={() => announce("Fictional: a text message would be sent.")}><strong>Text me the card</strong><span>Fastest on a phone</span></button>
          <button type="button" className="ps-card" {...tag("Card")} onClick={() => announce("Fictional: the card would download.")}><strong>Download the card</strong><span>Print it or save it</span></button>
        </div>
      </section>
    );
    return (
      <section className="ps-page" {...tag("Hero")}>
        <p className="eyebrow">{c.name}</p>
        <h3 ref={heading} tabIndex={-1}>{NAV[page]}</h3>
        <p>{page === "about" ? c.about : c.take}</p>
      </section>
    );
  };

  return (
    <>
      <div className="hm-controls">
        <fieldset className="hm-seg">
          <legend className="sr-only">Site</legend>
          {(["a", "b"] as Cond[]).map((k) => (
            <label key={k}><input type="radio" name="ps-cond" checked={cond === k} onChange={() => switchCond(k)} /><span>{COND[k].name}</span></label>
          ))}
        </fieldset>
        <fieldset className="hm-seg">
          <legend className="sr-only">Device</legend>
          {(["desktop", "mobile"] as Device[]).map((d) => (
            <label key={d}><input type="radio" name="ps-device" checked={device === d} onChange={() => { setDevice(d); setTray(false); play("press"); announce(`${d === "desktop" ? "Desktop" : "Mobile"} view`); }} /><span>{d === "desktop" ? "Desktop" : "Mobile"}</span></label>
          ))}
        </fieldset>
        <label className="pb-switch">
          <input type="checkbox" checked={parts} onChange={(e) => { setParts(e.target.checked); announce(e.target.checked ? `Shared components shown: ${PARTS.length} components, 2 themes` : "Shared components hidden"); }} />
          <span>Spec view: show shared components</span>
        </label>
      </div>
      {parts && <p className="ps-count"><strong>{PARTS.length} shared components · 2 themes</strong> Switch the site: only the colour and the words change.</p>}
      <div className="demo-frame hm-frame ps" data-device={device} data-parts={parts ? "" : undefined}
        style={{ ["--c" as string]: c.hue }} role="group" aria-label={`Fictional patient website, ${c.name}, ${device} view`}>
        <div className="demo-chrome" aria-hidden="true"><i /><i /><i /><span>Fictional patient website · {c.name}</span></div>
        <div className="demo-body ps-body">
          <header className="ps-head" {...tag("Header")}>
            <span className="ps-logo"><span className="ps-mark" aria-hidden="true" />{c.name}</span>
            {!mobile && (
              <nav aria-label="Site sections" className="ps-nav">
                {ORDER.map((p) => <button key={p} type="button" aria-current={page === p ? "page" : undefined} onClick={() => go(p)}>{NAV[p]}</button>)}
              </nav>
            )}
          </header>
          <div className="ps-layout">
            <div className="ps-main">
              {content()}
              <div className="ps-next" {...tag("Next step")}>
                <span>What’s next?</span>
                <button type="button" className="pb-ev-btn ps-btn" onClick={() => go(next)}>{NAV[next]} →</button>
              </div>
              <footer className="ps-foot" {...tag("Footer")}>Privacy · Terms · Leaving-site notice (fictional)</footer>
            </div>
            {!mobile && (
              <aside className="ps-isi" aria-label="Important safety information" {...tag("Safety")}>
                <strong>Important safety information</strong>
                {SAFETY.map((s) => <p key={s}>{s}</p>)}
              </aside>
            )}
          </div>
          {mobile && (
            <div className="ps-tray" data-open={tray ? "" : undefined} {...tag("Safety")}>
              <button type="button" aria-expanded={tray} aria-controls="ps-tray-body" onClick={() => { setTray((t) => !t); play("press"); }}>
                <strong>Important safety information</strong><span aria-hidden="true">{tray ? "▾" : "▴"}</span>
              </button>
              <div id="ps-tray-body" className="ps-tray-body">
                {(tray ? SAFETY : SAFETY.slice(0, 1)).map((s) => <p key={s}>{s}</p>)}
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="muted" style={{ marginTop: ".8rem", fontSize: ".9rem" }}>Switch between the two sites: the layout stays, the message changes. On mobile, the safety information becomes a tray you can pull up.</p>
    </>
  );
}
