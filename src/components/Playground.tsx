"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PlaygroundItem } from "@/content/playground";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { play } from "@/lib/sound";
import { IconClose } from "./Icons";

/**
 * Playground (PRD §6.4). Desktop: draggable canvas (drag, wheel, arrow keys, inertia).
 * Mobile / coarse pointers: grid. “List view” is the accessible alternative (WCAG 2.5.7)
 * and is always available. Items open in a native <dialog> viewer with prev/next.
 */
const COLS = 5, COL_W = 420, ROW_GAP = 48, UNIT = 88;
const WIDTHS = [300, 360, 260, 340, 320];

/** Staggered masonry, wider than the frame so the canvas reads as bigger than the screen. Deterministic for SSR. */
function layout(items: PlaygroundItem[]) {
  const heights: number[] = Array.from({ length: COLS }, (_, c) => (c % 2 ? 90 : 30));
  return items.map((it, i) => {
    let col = 0;
    for (let c = 1; c < COLS; c++) if (heights[c] < heights[col]) col = c;
    const w = WIDTHS[i % WIDTHS.length];
    const h = it.h * UNIT;
    const x = 60 + col * COL_W + ((i * 37) % (COL_W - w - 20));
    const y = heights[col];
    heights[col] = y + h + ROW_GAP + ((i * 23) % 40);
    return { x, y, w, h };
  });
}

function Tile({ it, n }: { it: PlaygroundItem; n: number }) {
  return (
    <>
      {it.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={it.src} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <div className="ph" style={{ ["--hue" as string]: it.hue }}>{it.placeholder ? "Placeholder" : ""}</div>
      )}
      <span className="cap"><span>{String(n).padStart(2, "0")} · {it.kind}</span></span>
    </>
  );
}

export function Playground({ items }: { items: PlaygroundItem[] }) {
  const [view, setView] = useState<"canvas" | "list">("canvas");
  const [desktop, setDesktop] = useState(false);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const pos = useMemo(() => layout(items), [items]);
  const extent = useMemo(() => ({ w: Math.max(...pos.map((p) => p.x + p.w)) + 60, h: Math.max(...pos.map((p) => p.y + p.h)) + 60 }), [pos]);
  const canvas = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const state = useRef({ x: 0, y: 0, vx: 0, vy: 0, drag: false, moved: 0, lx: 0, ly: 0, raf: 0 });

  useEffect(() => {
    const mq = matchMedia("(pointer: fine) and (min-width: 900px)");
    const on = () => setDesktop(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (!desktop || view !== "canvas") return;
    const c = canvas.current!, p = plane.current!, s = state.current;
    const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = () => {
      const minX = Math.min(0, c.clientWidth - extent.w), minY = Math.min(0, c.clientHeight - extent.h);
      s.x = Math.max(minX - 60, Math.min(60, s.x)); s.y = Math.max(minY - 60, Math.min(60, s.y));
    };
    const apply = () => { p.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`; };
    const glide = () => {
      s.raf = 0;
      if (s.drag) return;
      s.vx *= 0.92; s.vy *= 0.92; s.x += s.vx; s.y += s.vy; clamp(); apply();
      if (Math.abs(s.vx) + Math.abs(s.vy) > 0.2) s.raf = requestAnimationFrame(glide);
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      s.drag = true; s.moved = 0; s.lx = e.clientX; s.ly = e.clientY; s.vx = s.vy = 0;
      c.setPointerCapture(e.pointerId); c.setAttribute("data-dragging", "");
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const dx = e.clientX - s.lx, dy = e.clientY - s.ly;
      s.lx = e.clientX; s.ly = e.clientY; s.moved += Math.abs(dx) + Math.abs(dy);
      s.x += dx; s.y += dy; s.vx = dx; s.vy = dy; clamp(); apply();
    };
    const up = (e: PointerEvent) => {
      if (!s.drag) return;
      s.drag = false; c.removeAttribute("data-dragging");
      try { c.releasePointerCapture(e.pointerId); } catch {}
      if (!rm && !s.raf) s.raf = requestAnimationFrame(glide);
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); s.x -= e.deltaX; s.y -= e.deltaY; clamp(); apply(); };
    const key = (e: KeyboardEvent) => {
      if (e.target !== c) return;
      const d = e.shiftKey ? 240 : 80;
      const k: Record<string, [number, number]> = { ArrowLeft: [d, 0], ArrowRight: [-d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] };
      if (!k[e.key]) return;
      e.preventDefault(); s.x += k[e.key][0]; s.y += k[e.key][1]; clamp(); apply();
    };
    const click = (e: MouseEvent) => { if (s.moved > 6) { e.stopPropagation(); e.preventDefault(); } };
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    c.addEventListener("wheel", wheel, { passive: false });
    c.addEventListener("keydown", key);
    c.addEventListener("click", click, true);
    s.x = Math.round((c.clientWidth - extent.w) / 2); s.y = -10; clamp(); apply();
    return () => {
      cancelAnimationFrame(s.raf);
      c.removeEventListener("pointerdown", down); c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up);
      c.removeEventListener("wheel", wheel); c.removeEventListener("keydown", key);
      c.removeEventListener("click", click, true);
    };
  }, [desktop, view, extent]);

  const open = (i: number) => {
    setOpenIdx(i);
    dlg.current?.showModal();
    play("press");
    track("playground_item_open", { item: items[i].id });
  };
  const step = (d: number) => {
    if (openIdx == null) return;
    const n = (openIdx + d + items.length) % items.length;
    setOpenIdx(n);
    announce(`${items[n].title}, ${n + 1} of ${items.length}`);
  };
  const cur = openIdx != null ? items[openIdx] : null;

  return (
    <>
      <div className="pg-bar">
        <p className="pg-hint" id="pg-hint">
          {view === "list" ? "All pieces as a list." : desktop ? "Drag, scroll or use the arrow keys to explore. Select a piece to open it." : "Select a piece to open it."}
        </p>
        <button type="button" className="btn btn-sm" aria-pressed={view === "list"} onClick={() => { setView(view === "list" ? "canvas" : "list"); announce(view === "list" ? "Canvas view" : "List view"); }} data-cursor={view === "list" ? "Canvas" : "List"}>
          List view
        </button>
      </div>

      {view === "list" ? (
        <ul className="pg-list" role="list">
          {items.map((it, i) => (
            <li key={it.id}>
              <button type="button" onClick={() => open(i)} data-cursor="View">
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="t">{it.title}</span>
                <span className="k">{it.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : desktop ? (
        <div ref={canvas} className="pg-canvas" tabIndex={0} role="region" aria-label="Playground canvas" aria-describedby="pg-hint" data-lenis-prevent data-cursor="Drag">
          <div ref={plane} className="pg-plane" style={{ width: extent.w, height: extent.h }}>
            {items.map((it, i) => (
              <button key={it.id} type="button" className="pg-tile" onClick={() => open(i)} data-cursor="View"
                style={{ ["--x" as string]: `${pos[i].x}px`, ["--y" as string]: `${pos[i].y}px`, ["--w" as string]: `${pos[i].w}px`, ["--h" as string]: `${pos[i].h}px` }}>
                <span className="sr-only">{it.title}, {it.kind}</span>
                <Tile it={it} n={i + 1} />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="pg-grid">
          {items.map((it, i) => (
            <button key={it.id} type="button" className="pg-tile" onClick={() => open(i)}>
              <span className="sr-only">{it.title}, {it.kind}</span>
              <Tile it={it} n={i + 1} />
            </button>
          ))}
        </div>
      )}

      <dialog ref={dlg} className="viewer" aria-labelledby="viewer-title" data-lenis-prevent onClose={() => setOpenIdx(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        {cur && (
          <div className="viewer-in">
            <div className="viewer-bar">
              <h2 id="viewer-title" style={{ fontSize: "var(--step-1)" }}>{cur.title}</h2>
              <button type="button" className="icon-btn" aria-label="Close" onClick={() => dlg.current?.close()}><IconClose /></button>
            </div>
            <div className="viewer-media">
              {cur.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cur.src} alt={cur.alt ?? ""} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              ) : (
                <div className="ph" style={{ ["--hue" as string]: cur.hue }} role="img" aria-label="Placeholder image">Placeholder · {cur.kind}</div>
              )}
            </div>
            <div className="viewer-bar">
              <p className="muted">{cur.caption}</p>
              <div className="btn-row">
                <button type="button" className="btn btn-sm" onClick={() => step(-1)}>Previous</button>
                <button type="button" className="btn btn-sm" onClick={() => step(1)}>Next</button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
