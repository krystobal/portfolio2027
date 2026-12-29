"use client";
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, inCategory, ratioOf, type Kind, type PlaygroundItem } from "@/content/playground";
import { IconArrow, IconClose } from "./Icons";
import { play } from "@/lib/sound";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import "./playground-legibility.css";
import "./playground-filter.css";

type Mode = "canvas" | "grid" | "list";
type Filter = Kind | "all";
const MODES: { id: Mode; label: string }[] = [
  { id: "canvas", label: "Canvas" },
  { id: "grid", label: "Grid" },
  { id: "list", label: "List" },
];
const UNIT = 92, GAP = 28, COL_W = 4 * UNIT, COLS = 6, PAD = 120, DRAG_THRESHOLD = 6;
/** Canvas: every tile gets about the same visual weight (area), in its own proportions. */
const TILE_AREA = 3 * UNIT * 3.6 * UNIT, TILE_MAX_H = 5.4 * UNIT;
/** Grid: masonry columns at least this wide. */
const GRID_MIN_COL = 256;

/** Filter <-> address bar: /playground?filter=photography */
const slugOf = (f: Filter) => (f === "all" ? null : CATEGORIES.find((c) => c.id === f)?.slug ?? null);
const fromSlug = (s: string | null): Filter => CATEGORIES.find((c) => c.slug === s)?.id ?? "all";
/** What visitors see for a type: the same label as its filter pill (e.g. Code → “Code & Interaction”). */
const labelOf = (k: Kind) => CATEGORIES.find((c) => c.id === k)?.label ?? k;
/**
 * Playground (PRD §6.4).
 * - Segmented view control: the selected view is always visible.
 * - Every view follows each piece’s real proportions (read from the image at build time,
 *   see src/app/playground/page.tsx). Nothing is cropped except the small Canvas/Grid captions.
 * - Canvas: pointer capture only starts after a 6 px drag, so a plain click opens the piece.
 * - Grid: masonry, filled left to right so the reading and Tab order follow the list order.
 * - Viewer is a native modal dialog (frosted glass); the Signal cursor moves into it.
 * - v2.9 Category filter: one category at a time, synced with ?filter=…, shown only when
 *   2+ categories have pieces. Filtering never reshuffles the Canvas order. The viewer’s
 *   previous/next stay inside the current filter.
 */
export function Playground({ items }: { items: PlaygroundItem[] }) {
  const [mode, setMode] = useState<Mode>("canvas");
  const [open, setOpen] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [filtered, setFiltered] = useState(false); // true after the first filter change: enables the enter animation
  const viewer = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Categories that actually have pieces, with counts. The bar only shows when there are 2 or more.
  const cats = useMemo(
    () => CATEGORIES.map((c) => ({ ...c, count: items.filter((it) => inCategory(it, c.id)).length })).filter((c) => c.count > 0),
    [items],
  );
  const showFilter = cats.length >= 2;
  const matches = useCallback((it: PlaygroundItem) => filter === "all" || inCategory(it, filter), [filter]);

  // Canvas only: real pieces get a fresh random order on every page load (placeholders stay last).
  // Shuffled after mount so server and client render the same first frame (no hydration mismatch).
  // Grid and List keep the content order, so reading and Tab order stay predictable.
  const [canvasItems, setCanvasItems] = useState(items);
  useEffect(() => {
    const real = items.filter((p) => !p.placeholder);
    for (let i = real.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [real[i], real[j]] = [real[j], real[i]];
    }
    setCanvasItems([...real, ...items.filter((p) => p.placeholder)]);
  }, [items]);
  useEffect(() => { if (!matchMedia("(pointer: fine)").matches) setMode("grid"); }, []);

  // Read the filter from the address on load, and follow the browser’s back/forward buttons.
  useEffect(() => {
    const read = () => {
      const f = fromSlug(new URLSearchParams(location.search).get("filter"));
      setFilter(f === "all" || items.some((it) => inCategory(it, f)) ? f : "all");
    };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, [items]);

  const visible = useMemo(() => items.filter(matches), [items, matches]);
  const visibleCanvas = useMemo(() => canvasItems.filter(matches), [canvasItems, matches]);

  const choose = (f: Filter) => {
    if (f === filter) return;
    setFilter(f);
    setFiltered(true);
    const url = new URL(location.href);
    const slug = slugOf(f);
    if (slug) url.searchParams.set("filter", slug); else url.searchParams.delete("filter");
    history.pushState(null, "", url);
    const n = f === "all" ? items.length : items.filter((it) => inCategory(it, f)).length;
    const label = f === "all" ? "" : `${CATEGORIES.find((c) => c.id === f)!.label.toLowerCase()} `;
    announce(`Showing ${n} ${label}${n === 1 ? "piece" : "pieces"}`);
    play("press");
    track("playground_filter", { category: slug ?? "all" });
  };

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
  // Previous/next move through the pieces of the current filter only.
  const step = (dir: 1 | -1) => setOpen((i) => {
    if (i === null) return i;
    const pool = items.map((_, k) => k).filter((k) => matches(items[k]));
    if (!pool.length) return i;
    const at = Math.max(0, pool.indexOf(i));
    const p = (at + dir + pool.length) % pool.length;
    const n = pool[p];
    announce(`${items[n].title}, ${p + 1} of ${pool.length}`);
    return n;
  });
  const item = open !== null ? items[open] : null;
  const ar = item ? ratioOf(item) : 1.6;

  return (
    <div className="pg" data-filtered={filtered ? "" : undefined}>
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
        {showFilter && (
          <div className="pg-filter" role="group" aria-label="Filter by category">
            <button type="button" className="pg-chip" aria-pressed={filter === "all"} onClick={() => choose("all")} data-cursor="All">
              All<span className="pg-count" aria-hidden="true">{items.length}</span>
            </button>
            {cats.map((c) => (
              <button key={c.id} type="button" className="pg-chip" aria-pressed={filter === c.id} onClick={() => choose(c.id)} data-cursor={c.label}>
                {c.label}<span className="pg-count"><span className="sr-only">, </span>{c.count}<span className="sr-only"> pieces</span></span>
              </button>
            ))}
          </div>
        )}
        <p className="pg-hint" aria-live="polite">
          {mode === "canvas" ? "Drag, scroll or use the arrow keys to explore. Click a piece to open it." : mode === "grid" ? "Every piece at a glance. Select one to open it." : "Titles and types only, quickest to scan."}
        </p>
      </div>
      {mode === "canvas" && <Canvas items={visibleCanvas} onOpen={(i, el) => show(items.indexOf(visibleCanvas[i]), el)} />}
      {mode === "grid" && <Masonry items={visible} onOpen={(i, el) => show(items.indexOf(visible[i]), el)} />}
      {mode === "list" && (
        <ol role="list" className="pg-list">
          {visible.map((it, i) => (
            <li key={it.id}>
              <button type="button" onClick={(e) => show(items.indexOf(it), e.currentTarget)} data-cursor="View">
                <span className="n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span className="t">{it.title}</span>
                <span className="k">{labelOf(it.kind)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      <dialog ref={viewer} className="viewer glass glass-strong" aria-labelledby="pg-v-title"
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } }}
        onClick={(e) => { if (e.target === e.currentTarget) viewer.current?.close(); }}>
        {item && (
          <div className="viewer-in">
            {/* the frame takes the piece’s own proportions, so the whole image shows, uncropped */}
            <div className="viewer-media" style={{ ["--hue" as string]: item.hue, ["--ar" as string]: ar }}>
              <Media it={item} sizes="(max-width: 1280px) 100vw, 80rem" big />
            </div>
            <div className="viewer-bar">
              <div>
                <h2 id="pg-v-title" style={{ fontSize: "var(--step-2)" }}>{item.title}</h2>
                <p className="muted">{labelOf(item.kind)} · {item.caption}</p>
              </div>
              <div className="btn-row">
                {item.href && (<a href={item.href} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary" data-cursor="Open ↗" data-umami-event="playground_link">Open the app<span className="sr-only"> (opens in a new tab)</span></a>)}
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
  // Frames always match the image’s proportions, so “contain” never letterboxes and never crops.
  if (it.src && !it.placeholder) return <Image src={it.src} alt={it.alt ?? ""} fill sizes={sizes} style={{ objectFit: "contain" }} />;
  return <span className="ph" style={{ ["--hue" as string]: it.hue }} role={big ? "img" : undefined} aria-label={big ? `${it.title} (placeholder)` : undefined}>{big ? "Placeholder · replace with the real piece" : ""}</span>;
}

/* -------------------------------------------------------------- grid --- */
function Masonry({ items, onOpen }: { items: PlaygroundItem[]; onOpen: (i: number, from: HTMLElement) => void }) {
  const box = useRef<HTMLUListElement>(null);
  const [{ width, gap }, setBox] = useState({ width: 0, gap: 24 });
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => setBox({ width: el.clientWidth, gap: parseFloat(getComputedStyle(el).columnGap) || 24 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const layout = useMemo(() => {
    if (!width) return null;
    const cols = Math.max(1, Math.floor((width + gap) / (GRID_MIN_COL + gap)));
    const colW = (width - gap * (cols - 1)) / cols;
    const heights = new Array(cols).fill(0);
    const tiles = items.map((it) => {
      const c = heights.indexOf(Math.min(...heights));                 // next item goes in the shortest column
      const h = colW / ratioOf(it);
      const r = { x: c * (colW + gap), y: heights[c], w: colW, h };
      heights[c] += h + gap;
      return r;
    });
    return { tiles, H: Math.max(0, ...heights) - gap };
  }, [items, width, gap]);
  return (
    <ul ref={box} role="list" className="pg-grid pg-masonry" style={layout ? { height: layout.H } : undefined} data-ready={layout ? "" : undefined}>
      {items.map((it, i) => {
        const r = layout?.tiles[i];
        return (
          <li key={it.id} style={r ? { transform: `translate(${r.x}px, ${r.y}px)`, width: r.w } : undefined}>
            <button type="button" className="pg-tile" style={{ ["--hue" as string]: it.hue, ["--ar" as string]: ratioOf(it) }} onClick={(e) => onOpen(i, e.currentTarget)} data-cursor="View">
              <Media it={it} sizes={`(max-width: 640px) 100vw, ${Math.ceil(r?.w ?? 400)}px`} />
              <span className="pg-shade" aria-hidden="true" />
              <span className="cap"><span>{it.title}</span><span><span className="sr-only">, </span>{labelOf(it.kind)}</span></span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------- canvas -- */
function Canvas({ items, onOpen }: { items: PlaygroundItem[]; onOpen: (i: number, from: HTMLElement) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const layout = useMemo(() => {
    const heights = Array.from({ length: COLS }, (_, c) => PAD + [0, 140, 60, 200, 30, 120][c]);
    const tiles = items.map((it) => {
      const c = heights.indexOf(Math.min(...heights));
      // same visual weight, own proportions; panoramas are capped by the column, tall pieces by TILE_MAX_H
      const ar = ratioOf(it);
      let w = Math.sqrt(TILE_AREA * ar), h = w / ar;
      if (w > COL_W) { w = COL_W; h = w / ar; }
      if (h > TILE_MAX_H) { h = TILE_MAX_H; w = h * ar; }
      w = Math.round(w); h = Math.round(h);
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
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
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
    const k = ({ ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] } as Record<string, number[]>)[e.key];
    if (!k) return;
    e.preventDefault();
    pos.current.x += k[0]; pos.current.y += k[1];
    apply();
  };
  const onFocus = (e: React.FocusEvent) => {
    const t = e.target as HTMLElement;
    // Keyboard only: panning on a mouse click would move the tile out from under the pointer.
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
              <span className="pg-shade" aria-hidden="true" />
              <span className="cap"><span>{it.title}</span><span><span className="sr-only">, </span>{labelOf(it.kind)}</span></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
