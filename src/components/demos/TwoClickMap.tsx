"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { play } from "@/lib/sound";

/** Fictional evidence site: 2 patient-type paths × 7 topics. All names and counts are invented. */
const PATHS = [
  { id: "new", label: "Newly diagnosed patients" },
  { id: "relapsed", label: "Patients who relapsed" },
];
const TOPICS = [
  { id: "results", label: "Headline results", screens: 3, shared: false },
  { id: "efficacy", label: "Efficacy in detail", screens: 9, shared: false },
  { id: "subgroups", label: "Subgroups", screens: 7, shared: false },
  { id: "safety", label: "Safety profile", screens: 6, shared: true },
  { id: "dosing", label: "Dosing and administration", screens: 5, shared: true },
  { id: "design", label: "Study design", screens: 4, shared: false },
  { id: "resources", label: "Resources", screens: 3, shared: true },
];
const TOTAL = 1 + PATHS.length + PATHS.length * TOPICS.reduce((n, t) => n + t.screens, 0);

type Sel = { path: string; topic: string | null };

export function TwoClickMap() {
  const [sel, setSel] = useState<Sel | null>(null);
  const [lines, setLines] = useState<{ d: string; on: boolean; k: string }[]>([]);
  const box = useRef<HTMLDivElement>(null);

  const layout = useCallback(() => {
    const root = box.current; if (!root) return;
    const R = root.getBoundingClientRect();
    const pt = (id: string, side: "l" | "r") => {
      const el = root.querySelector<HTMLElement>(`[data-node="${id}"]`); if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: (side === "r" ? r.right : r.left) - R.left, y: r.top + r.height / 2 - R.top };
    };
    const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      const mx = (a.x + b.x) / 2;
      return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`;
    };
    const out: { d: string; on: boolean; k: string }[] = [];
    const home = pt("home", "r");
    PATHS.forEach((p) => {
      const pl = pt(`p-${p.id}`, "l"), pr = pt(`p-${p.id}`, "r");
      if (home && pl) out.push({ k: `h-${p.id}`, d: curve(home, pl), on: sel?.path === p.id });
      if (sel?.path === p.id && pr) {
        TOPICS.forEach((t) => {
          const tl = pt(`t-${t.id}`, "l");
          if (tl) out.push({ k: `${p.id}-${t.id}`, d: curve(pr, tl), on: sel.topic === t.id });
        });
      }
    });
    setLines(out);
  }, [sel]);

  useLayoutEffect(() => { layout(); }, [layout]);
  useEffect(() => {
    const ro = new ResizeObserver(layout);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [layout]);

  const pathLabel = (id: string) => PATHS.find((p) => p.id === id)!.label;
  const choosePath = (id: string) => {
    setSel({ path: id, topic: null });
    play("press");
    announce(`${pathLabel(id)}: 1 click from home. Now choose a topic.`);
    track("demo_started", { demo: "two-click-map" });
  };
  const chooseTopic = (id: string) => {
    if (!sel) return;
    const t = TOPICS.find((x) => x.id === id)!;
    setSel({ ...sel, topic: id });
    play("press");
    announce(`Home, then ${pathLabel(sel.path)}, then ${t.label}. Reached in 2 clicks. ${t.screens} screens in this topic.`);
    track("demo_completed", { demo: "two-click-map" });
  };

  const clicks = sel ? (sel.topic ? 2 : 1) : 0;
  return (
    <div className="demo demo-map">
      <div className="demo-stats" aria-hidden="true">
        <div><span className="mono muted">Fictional screens</span><strong>{TOTAL}</strong></div>
        <div><span className="mono muted">Deepest page</span><strong>2 clicks</strong></div>
        <div><span className="mono muted">Your path</span><strong>{clicks} {clicks === 1 ? "click" : "clicks"}</strong></div>
      </div>

      <div className="map" ref={box}>
        <svg className="map-lines" aria-hidden="true">
          {lines.map((l) => <path key={l.k} d={l.d} data-on={l.on || undefined} />)}
        </svg>
        <div className="map-col">
          <p className="mono muted map-h">Start</p>
          <div className="node node-home" data-node="home" data-on={!!sel || undefined}>Home</div>
        </div>
        <div className="map-col" role="group" aria-labelledby="map-h1">
          <p className="mono muted map-h" id="map-h1">Click 1 · Who is your patient?</p>
          {PATHS.map((p) => (
            <button key={p.id} type="button" className="node" data-node={`p-${p.id}`} aria-pressed={sel?.path === p.id} onClick={() => choosePath(p.id)} data-cursor="Choose">
              {p.label}
            </button>
          ))}
        </div>
        <div className="map-col" role="group" aria-labelledby="map-h2">
          <p className="mono muted map-h" id="map-h2">Click 2 · What do you need?</p>
          {TOPICS.map((t) => (
            <button key={t.id} type="button" className="node node-topic" data-node={`t-${t.id}`} disabled={!sel} aria-pressed={sel?.topic === t.id} onClick={() => chooseTopic(t.id)} data-cursor="Open">
              <span>{t.label}</span>
              <span className="dots" aria-hidden="true">{Array.from({ length: t.screens }, (_, i) => <i key={i} />)}</span>
              <span className="sr-only">, {t.screens} screens</span>
              {t.shared && <span className="shared mono">shared</span>}
            </button>
          ))}
        </div>
      </div>

      <p className="demo-status" aria-hidden="true">
        {!sel && "Choose a patient type to start."}
        {sel && !sel.topic && <>Home → <b>{pathLabel(sel.path)}</b> → choose a topic</>}
        {sel?.topic && <>Home → {pathLabel(sel.path)} → <b>{TOPICS.find((t) => t.id === sel.topic)!.label}</b> · reached in 2 clicks</>}
      </p>
      <p className="mono muted demo-note">Topics marked “shared” appear in both paths but live in one component, so they’re updated once.</p>
    </div>
  );
}
