"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PlaygroundItem } from "@/content/playground";
import { IconArrow, IconClose } from "./Icons";
import { play } from "@/lib/sound";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";

type Mode = "canvas" | "grid" | "list";
const MODES: { id: Mode; label: string }[] = [
  { id: "canvas", label: "Canvas" },
  { id: "grid", label: "Grid" },
  { id: "list", label: "List" },
];
const UNIT = 92, GAP = 28, COL_W = 4 * UNIT, COLS = 6, PAD = 120, DRAG_THRESHOLD = 6;

/**
 * Playground (PRD §6.4).
 * - Segmented view control: the selected view is always visible.
 * - Canvas: pointer capture only starts after a 6 px drag, so a plain click opens the piece.
 * - Viewer is a native modal dialog; the Signal cursor moves into it (see SignalCursor).
 */
export function Playground({ items }: { items: PlaygroundItem[] }) {
  const [mode, setMode] = useState<Mode>("canvas");
  const [open, setOpen] = useState<number | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Touch screens start in Grid: a full-height drag surface would trap page scrolling.
  useEffect(() => { if (!matchMedia("(pointer: fine)").matches) setMode("grid"); }, []);

  const show = useCallback((i: number, from?: HTMLElement | null) => {
    if (from) opener.current = from;
    setOpen(i);
    if (!viewer.current?.open) viewer.current?.showModal();
    play("press");
    track("playground_open", { id: items[i].id });
  }, [items]);

  useEffect(() => {
    const d = viewer.current!;
    const onClose = () => { setOpen(null); opener.current?.focus({ preventScroll: true }); };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const step = (dir: 1 | -1) => setOpen((i) => {
    if (i === null) return i;
    const n = (i + dir + items.length) % items.length;
    announce(`${items[n].title}, ${n + 1} of ${items.length}`);
    play("hover");
    return n;
  });

  const item = open !== null ? items[open] : null;

  return (
    <div className="pg">
      <div className="pg-bar">
        <fieldset className="seg">
          <legend className="sr-only">View</legend>
          {MODES.map((m) => (
            <label key={m.id} data-cursor={m.label}>
              <input type="radio" name="pg-view" value={m.id} checked={mode === m.id}
                onChange={() => { setMode(m.id); play("press"); announce(`${m.label} view`); track("playground_view", { view: m.id }); }} />
              <span>{m.label}</span>
            </label>
          ))}
        </fieldset>
        <p className="pg-hint" aria-live="polite">
          {mode === "canvas" ? "Drag, scroll or use the arrow keys to explore. Click a piece to open it." : mode === "grid" ? "Every piece at a glance. Select one to open it." : "Titles and types only, quickest to scan."}
        </p>
      </div>

      {mode === "canvas" && <Canvas items={items} onOpen={show} />}

      {mode === "grid" && (
        <ul role="list" className="pg-grid">
          {items.map((it, i) => (
            <li key={it.id}>
              <button type="button" className="pg-tile" style={{ ["--hue" as string]: it.hue }} onClick={(e) => show(i, e.currentTarget)} data-cursor="View">
                <Media it={it} sizes="(max-width: 640px) 100vw, 25vw" />
                <span className="cap"><span>{it.title}</span><span><span className="sr-only">, </span>{it.kind}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {mode === "list" && (
        <ol role="list" className="pg-list">
          {items.map((it, i) => (
            <li key={it.id}>
              <button type="button" onClick={(e) => show(i, e.currentTarget)} data-cursor="View">
                <span className="n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span className="t">{it.title}</span>
                <span className="k">{it.kind}</span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <dialog ref={viewer} className="viewer" aria-labelledby="pg-v-title"
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } }}
        onClick={(e) => { if (e.target === e.currentTarget) viewer.current?.close(); }}>
        {item && (
          <div className="viewer-in">
            <div className="viewer-media" style={{ ["--hue" as string]: item.hue }}>
              <Media it={item} sizes="(max-width: 1280px) 100vw, 80rem" big />
            </div>
            <div className="viewer-bar">
              <div>
                <h2 id="pg-v-title" style={{ fontSize: "var(--step-2)" }}>{item.title}</h2>
                <p className="muted">{item.kind} · {item.caption}</p>
              </div>
              <div className="btn-row">
                <button type="button" className="icon-btn" aria-label="Previous piece" data-cursor="Previous" onClick={() => step(-1)}><span style={{ display: "grid", transform: "scaleX(-1)" }}><IconArrow /></span></button>
                <button type="button" className="icon-btn" aria-label="Next piece" data-cursor="Next" onClick={() => step(1)}><IconArrow /></button>
                <button type="button" className="icon-btn" aria-label="Close" data-cursor="Close" onClick={() => viewer.current?.close()}><IconClose /></button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

function Media({ it, sizes, big = false }: { it: PlaygroundItem; sizes: string; big?: boolean }) {
  if (it.src && !it.placeholder) return <Image src={it.src} alt={it.alt ?? ""} fill sizes={sizes} style={{ objectFit: big ? "contain" : "cover" }} />;
  return <span className="ph" style={{ ["--hue" as string]: it.hue }} role={big ? "img" : undefined} aria-label={big ? `${it.title} (placeholder)` : undefined}>{big ? "Placeholder · replace with the real piece" : ""}</span>;
}

/* ------------------------------------------------------------- canvas -- */
function Canvas({ items, onOpen }: { items: PlaygroundItem[]; onOpen: (i: number, from: HTMLElement) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });

  // Masonry layout on a large plane, offset per column so it reads as a scattered wall.
  const layout = useMemo(() => {
    const heights = Array.from({ length: COLS }, (_, c) => PAD + [0, 140, 60, 200, 30, 120][c]);
    const tiles = items.map((it) => {
      const c = heights.indexOf(Math.min(...heights));
      const w = it.w * UNIT, h = it.h * UNIT;
      const x = PAD + c * (COL_W + GAP) + (COL_W - w) / 2;
      const y = heights[c];
      heights[c] += h + GAP + 24;
      return { x, y, w, h };
    });
    return { tiles, W: PAD * 2 + COLS * COL_W + (COLS - 1) * GAP, H: Math.max(...heights) + PAD };
  }, [items]);

  const apply = useCallback(() => {
    const b = box.current, p = plane.current;
    if (!b || !p) return;
    // On screens wider than the plane, centre it instead of pinning it left.
    const minX = Math.min(0, b.clientWidth - layout.W), maxX = Math.max(0, (b.clientWidth - layout.W) / 2);
    const minY = Math.min(0, b.clientHeight - layout.H), maxY = Math.max(0, (b.clientHeight - layout.H) / 2);
    pos.current.x = minX === 0 ? maxX : Math.max(minX, Math.min(0, pos.current.x));
    pos.current.y = minY === 0 ? maxY : Math.max(minY, Math.min(0, pos.current.y));
    p.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
  }, [layout]);

  useEffect(() => {
    const b = box.current!;
    pos.current = { x: (b.clientWidth - layout.W) / 2, y: -60 };
    apply();
    let sx = 0, sy = 0, px0 = 0, py0 = 0, down = false, dragging = false, id = -1;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      down = true; dragging = false; id = e.pointerId;
      sx = e.clientX; sy = e.clientY; px0 = pos.current.x; py0 = pos.current.y;
    };
    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!dragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return; // still a click
        dragging = true;
        b.setPointerCapture(id);
        b.dataset.dragging = "";
      }
      pos.current.x = px0 + dx; pos.current.y = py0 + dy;
      apply();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      down = false;
      if (dragging) {
        if (b.hasPointerCapture(id)) b.releasePointerCapture(id);
        const stop = (ev: MouseEvent) => { ev.stopPropagation(); ev.preventDefault(); };
        b.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => b.removeEventListener("click", stop, { capture: true }), 0);
        delete b.dataset.dragging;
        dragging = false;
      }
    };
    const onWheel = (e: WheelEvent) => {
      const before = { ...pos.current };
      pos.current.x -= e.deltaX + (e.shiftKey ? e.deltaY : 0);
      if (!e.shiftKey) pos.current.y -= e.deltaY;
      apply();
      // At the edge of the canvas, let the page scroll on.
      if (pos.current.x !== before.x || pos.current.y !== before.y) e.preventDefault();
    };
    const onResize = () => apply();
    b.addEventListener("pointerdown", onDown);
    b.addEventListener("pointermove", onMove);
    b.addEventListener("pointerup", onUp);
    b.addEventListener("pointercancel", onUp);
    b.addEventListener("wheel", onWheel, { passive: false });
    addEventListener("resize", onResize);
    return () => {
      b.removeEventListener("pointerdown", onDown);
      b.removeEventListener("pointermove", onMove);
      b.removeEventListener("pointerup", onUp);
      b.removeEventListener("pointercancel", onUp);
      b.removeEventListener("wheel", onWheel);
      removeEventListener("resize", onResize);
    };
  }, [apply, layout]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== box.current) return;
    const k = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[e.key];
    if (!k) return;
    e.preventDefault();
    pos.current.x += k[0]; pos.current.y += k[1];
    apply();
  };

  // Keep a keyboard-focused tile in view.
  const onFocus = (e: React.FocusEvent) => {
    const t = e.target as HTMLElement;
    // Keyboard only: panning on a mouse click would move the tile out from under the pointer
    // between mousedown and mouseup, and the click would never reach it.
    if (!t.classList.contains("pg-tile") || !box.current || !t.matches(":focus-visible")) return;
    const i = Number(t.dataset.i), r = layout.tiles[i], b = box.current;
    pos.current.x = -(r.x + r.w / 2 - b.clientWidth / 2);
    pos.current.y = -(r.y + r.h / 2 - b.clientHeight / 2);
    apply();
    b.scrollTop = 0; b.scrollLeft = 0;
  };

  return (
    <div ref={box} className="pg-canvas" tabIndex={0} role="region" aria-label="Playground canvas. Use the arrow keys to move around, or Tab through the pieces." data-lenis-prevent data-cursor="Drag" onKeyDown={onKey} onFocus={onFocus}>
      <div ref={plane} className="pg-plane" style={{ width: layout.W, height: layout.H }}>
        {items.map((it, i) => {
          const r = layout.tiles[i];
          return (
            <button key={it.id} type="button" className="pg-tile" data-i={i} data-cursor="View"
              style={{ ["--x" as string]: `${r.x}px`, ["--y" as string]: `${r.y}px`, ["--w" as string]: `${r.w}px`, ["--h" as string]: `${r.h}px`, ["--hue" as string]: it.hue }}
              onClick={(e) => onOpen(i, e.currentTarget)}>
              <Media it={it} sizes={`${r.w}px`} />
              <span className="cap"><span>{it.title}</span><span><span className="sr-only">, </span>{it.kind}</span></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
