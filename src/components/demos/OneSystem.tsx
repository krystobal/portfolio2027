"use client";

import { useState } from "react";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { play } from "@/lib/sound";

/** One component set, two fictional condition themes. Only tokens change; the structure never does. */
const THEMES = {
  a: {
    name: "Condition A",
    tokens: { "--accent": "#3f6fd8", "--accent-soft": "#dfe8fb", "--radius": "20px", "--shape": "Circle", "--tone": "Calm, steady" },
    hero: "Feeling more like yourself, one day at a time",
    intro: "A clear guide to treatment for people living with Condition A, and for the people who support them.",
    step: ["Take it once a day", "At the same time each day", "Keep your follow-up visit"],
  },
  b: {
    name: "Condition B",
    tokens: { "--accent": "#b8582a", "--accent-soft": "#f7e4d8", "--radius": "8px", "--shape": "Wave", "--tone": "Warm, encouraging" },
    hero: "Small steps that add up",
    intro: "A clear guide to treatment for people living with Condition B, and for the people who support them.",
    step: ["Start with the first dose", "Adjust with your doctor", "Keep your follow-up visit"],
  },
} as const;
type K = keyof typeof THEMES;

export function OneSystem() {
  const [k, setK] = useState<K>("a");
  const t = THEMES[k];
  const style = Object.fromEntries(Object.entries(t.tokens).filter(([n]) => n !== "--shape" && n !== "--tone")) as React.CSSProperties;
  const change = (n: K) => {
    setK(n);
    play("wipe");
    announce(`${THEMES[n].name} theme. Same components, new tokens.`);
    track("demo_completed", { demo: "one-system-two-conditions" });
  };
  return (
    <div className="demo demo-sys">
      <div className="sys-bar">
        <fieldset className="seg">
          <legend className="sr-only">Condition theme</legend>
          {(Object.keys(THEMES) as K[]).map((n) => (
            <label key={n}>
              <input type="radio" name="sys-theme" checked={k === n} onChange={() => change(n)} />
              <span>{THEMES[n].name}</span>
            </label>
          ))}
        </fieldset>
        <p className="mono muted">Same 4 components · {Object.keys(t.tokens).length} tokens change</p>
      </div>

      <div className="sys-grid">
        <div className="sys-preview" style={style}>
          <div className="sys-hero">
            <div>
              <p className="sys-kicker">{t.name} · fictional</p>
              <h3>{t.hero}</h3>
              <p>{t.intro}</p>
              <span className="sys-btn">Learn about treatment</span>
            </div>
            <svg viewBox="0 0 120 120" aria-hidden="true" className="sys-ill">
              {k === "a" ? (
                <><circle cx="60" cy="60" r="44" fill="var(--accent-soft)" /><circle cx="60" cy="60" r="24" fill="var(--accent)" /></>
              ) : (
                <><path d="M0 70 Q30 40 60 70 T120 70 V120 H0Z" fill="var(--accent-soft)" /><path d="M0 88 Q30 62 60 88 T120 88 V120 H0Z" fill="var(--accent)" /></>
              )}
            </svg>
          </div>
          <ol className="sys-steps">
            {t.step.map((s, i) => <li key={i}><span>{i + 1}</span>{s}</li>)}
          </ol>
          <p className="sys-callout">Talk to your doctor before changing anything about your treatment.</p>
        </div>

        <dl className="sys-tokens" aria-label="Design tokens for this theme">
          {Object.entries(t.tokens).map(([n, v]) => (
            <div key={n}>
              <dt className="mono">{n}</dt>
              <dd className="mono">
                {n.startsWith("--accent") && <i style={{ background: v }} aria-hidden="true" />}
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
