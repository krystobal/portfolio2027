"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Designer’s view (PRD §7.7).
 * - Column overlay that matches the real layout grid: 4 columns < 640 px, 8 from 640 px, 12 from 1024 px.
 * - Specs measured live from the rendered page: heading level + type, colour token + hex + contrast,
 *   component dimensions, spacing redlines, and a badge with breakpoint and (v0.5) the ink level.
 * - “Why” notes per section come from data-why (content/demos.ts).
 */
export const DV_EVENT = "cn:dv";
const KEY = "cn-dv";
export const dvOn = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-dv");
export function setDv(on: boolean) {
  const html = document.documentElement;
  if (on) html.setAttribute("data-dv", ""); else html.removeAttribute("data-dv");
  try { sessionStorage.setItem(KEY, on ? "1" : "0"); } catch {}
  dispatchEvent(new CustomEvent(DV_EVENT, { detail: on }));
}

const TYPE_SEL = "main h1:not(.hero h1), .hero .h1a, .hero .h1b, main h2, main h3:not(.case h3), .contact h2, .hero .lede, .cases .case:first-child .metric";
const COMP_SEL: [string, string][] = [
  [".hero .btn-primary, .page-head .btn-primary", "Button"],
  [".cases .case:first-child", "Glass card"],
  ["main .portrait", "Image"],
  [".site-header .tools .icon-btn", "Icon button"],
  ["main .seg", "Segmented control"],
  [".contact .btn-primary", "Button"],
];
const TOKENS: Record<string, string> = { "#F3EFE9": "--fg", "#141210": "--bg", "#A89C8E": "--muted", "#6B5F52": "--muted", "#C9B8A3": "--sand", "#B79F84": "--sand", "#F4250E": "--signal", "#C81E0A": "--signal-text", "#FFFFFF": "white" };
const PCT: Record<string, string> = { clear: "≤ 8%", cloud: "≤ 26%", deep: "mid-tone" };

export function DesignerView() {
  const path = usePathname();
  const [on, setOn] = useState(false);
  const [bp, setBp] = useState("");
  const lines = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { if (sessionStorage.getItem(KEY) === "1") setDv(true); } catch {}
    setOn(dvOn());
    const f = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    addEventListener(DV_EVENT, f);
    return () => removeEventListener(DV_EVENT, f);
  }, []);

  useEffect(() => {
    if (!on) { clear(); return; }
    let t = 0;
    const box = lines.current;
    const run = () => { clearTimeout(t); t = window.setTimeout(() => { annotate(); redlines(box); setBp(badge()); }, 120); };
    const onScroll = () => setBp(badge());
    run();
    const t2 = window.setTimeout(run, 700);
    const ro = new ResizeObserver(run);
    ro.observe(document.body);
    addEventListener("resize", run);
    addEventListener("cn:theme", run);
    addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(t); clearTimeout(t2); ro.disconnect(); removeEventListener("resize", run); removeEventListener("cn:theme", run); removeEventListener("scroll", onScroll); clear(); if (box) box.innerHTML = ""; };
  }, [on, path]);

  return (
    <>
      <div className="dv-grid" aria-hidden="true">
        <div className="wrap"><div className="grid">{Array.from({ length: 12 }, (_, i) => <span key={i} />)}</div></div>
      </div>
      <div className="dv-lines" ref={lines} aria-hidden="true" />
      <div className="dv-bp" aria-hidden="true">{bp}</div>
    </>
  );
}

/* ------------------------------------------------------------- helpers -- */

function clear() {
  document.querySelectorAll("[data-dv-set]").forEach((el) => { el.removeAttribute("data-spec"); el.removeAttribute("data-spec-c"); el.removeAttribute("data-dv-set"); el.removeAttribute("data-dv-right"); });
}

function inkAtCentre() {
  const y = innerHeight / 2;
  for (const el of document.querySelectorAll("[data-ink]")) {
    const r = el.getBoundingClientRect();
    if (r.top <= y && r.bottom >= y) return el.getAttribute("data-ink") || "clear";
  }
  return "clear";
}

function badge() {
  const w = innerWidth;
  const cs = getComputedStyle(document.documentElement);
  const cols = cs.getPropertyValue("--cols").trim();
  const g = document.querySelector<HTMLElement>(".dv-grid .grid");
  const gutter = g ? Math.round(parseFloat(getComputedStyle(g).columnGap)) : 0;
  const margin = g ? Math.round(parseFloat(getComputedStyle(g.parentElement!).paddingLeft)) : 0;
  const name = w < 640 ? "Mobile" : w < 1024 ? "Tablet" : "Desktop";
  const ink = inkAtCentre();
  return `${name} · ${cols} columns · ${w}px · gutter ${gutter} · margin ${margin} · ink ${ink} ${PCT[ink] ?? ""}`;
}

const px = (v: string) => Math.round(parseFloat(v) || 0);

function annotate() {
  clear();
  document.querySelectorAll<HTMLElement>(TYPE_SEL).forEach((el) => {
    if (!visible(el)) return;
    const cs = getComputedStyle(el);
    const hx = el.closest("h1, h2, h3");
    const level = hx ? hx.tagName + (hx !== el ? (el.classList.contains("h1a") ? " line 1" : " line 2") : "") : el.classList.contains("metric") ? "Metric" : "Lede";
    const size = px(cs.fontSize);
    const lh = cs.lineHeight === "normal" ? Math.round(size * 1.2) : px(cs.lineHeight);
    const ls = cs.letterSpacing === "normal" ? 0 : Math.round((parseFloat(cs.letterSpacing) / size) * 1000) / 10;
    const fg = toRgb(cs.color);
    const bg = backgroundOf(el);
    const ratio = contrast(fg, bg);
    const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 && size >= 24 ? "AA large" : "check";
    el.setAttribute("data-spec", `${level} · ${size}/${lh} · ${cs.fontWeight} · ${ls}%\n${label(fg)} on ${label(bg)} · ${ratio.toFixed(1)}:1 ${grade}`);
    el.setAttribute("data-dv-set", "");
    edge(el);
  });
  for (const [sel, name] of COMP_SEL) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el || !visible(el)) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const target = el.matches(".portrait") ? el.querySelector<HTMLElement>(".portrait-frame") ?? el : el;
    const tr = target.getBoundingClientRect(), tcs = target === el ? cs : getComputedStyle(target);
    const radius = px(tcs.borderTopLeftRadius);
    const pad = px(cs.paddingTop) || px(cs.paddingLeft) ? ` · pad ${px(cs.paddingTop)}/${px(cs.paddingLeft)}` : "";
    const touch = name.includes("utton") ? (Math.min(r.width, r.height) >= 24 ? " · target ✓" : " · target ✗") : "";
    const blur = el.classList.contains("glass") ? " · blur 28" : "";
    edge(el);
    el.setAttribute("data-spec-c", `${name} · ${Math.round(tr.width)}×${Math.round(tr.height)} · r ${radius >= 99 ? "pill" : radius}${pad}${blur}${touch}`);
    el.setAttribute("data-dv-set", "");
  }
}

/** Labels near the right edge are anchored to the element’s right side so they stay on screen. */
function edge(el: HTMLElement) {
  if (el.getBoundingClientRect().left > innerWidth - 300) el.setAttribute("data-dv-right", ""); else el.removeAttribute("data-dv-right");
}

function visible(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && !el.closest("dialog:not([open])");
}

/** Spacing redlines: section padding (vertical) and card gutter (horizontal), in document coordinates. */
function redlines(box: HTMLDivElement | null) {
  if (!box) return;
  box.innerHTML = "";
  const sx = scrollX, sy = scrollY;
  const add = (cls: "dv-v" | "dv-h", x: number, y: number, len: number, text: string) => {
    if (len < 6) return;
    const d = document.createElement("div");
    d.className = cls;
    if (cls === "dv-v") Object.assign(d.style, { left: `${x - 4}px`, top: `${y}px`, height: `${len}px` });
    else Object.assign(d.style, { left: `${x}px`, top: `${y - 4}px`, width: `${len}px` });
    const l = document.createElement("span");
    l.className = "dv-lab";
    l.textContent = text;
    d.appendChild(l);
    box.appendChild(d);
  };
  document.querySelectorAll<HTMLElement>("main .section, main .page-head, main .demo-head, .contact").forEach((s) => {
    const r = s.getBoundingClientRect();
    if (!r.height) return;
    const cs = getComputedStyle(s);
    const wrap = s.querySelector<HTMLElement>(".wrap") ?? s;
    const x = wrap.getBoundingClientRect().left + Math.min(14, px(getComputedStyle(wrap).paddingLeft) / 2) + sx;
    const top = px(cs.paddingTop);
    add("dv-v", x, r.top + sy, top, `${top}`);
  });
  const cards = Array.from(document.querySelectorAll<HTMLElement>(".cases > .case"));
  if (cards.length > 1) {
    const a = cards[0].getBoundingClientRect(), b = cards[1].getBoundingClientRect();
    if (Math.abs(a.top - b.top) < 4) add("dv-h", a.right + sx, a.top + 40 + sy, b.left - a.right, `${Math.round(b.left - a.right)} gutter`);
    const c = cards.find((k) => k.getBoundingClientRect().top > a.bottom - 1);
    if (c) { const cr = c.getBoundingClientRect(); add("dv-v", cr.left + 40 + sx, a.bottom + sy, cr.top - a.bottom, `${Math.round(cr.top - a.bottom)}`); }
  }
  const wrap = document.querySelector<HTMLElement>("main .wrap");
  if (wrap) {
    const r = wrap.getBoundingClientRect(), pl = px(getComputedStyle(wrap).paddingLeft);
    add("dv-h", r.left + sx, r.top + 24 + sy, pl, `${pl} margin`);
  }
}

/* colour maths ---------------------------------------------------------- */
type RGBA = [number, number, number, number];
let probe: CanvasRenderingContext2D | null = null;
function toRgb(c: string): RGBA {
  probe ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (!probe) return [0, 0, 0, 1];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = c;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}
function over(top: RGBA, under: RGBA): RGBA {
  const a = top[3];
  return [top[0] * a + under[0] * (1 - a), top[1] * a + under[1] * (1 - a), top[2] * a + under[2] * (1 - a), 1];
}
function backgroundOf(el: HTMLElement): RGBA {
  const page = toRgb(getComputedStyle(document.documentElement).getPropertyValue("--bg").trim());
  const stack: RGBA[] = [];
  for (let n: HTMLElement | null = el; n && n !== document.documentElement; n = n.parentElement) {
    const c = toRgb(getComputedStyle(n).backgroundColor);
    if (c[3] > 0) { stack.push(c); if (c[3] >= 0.99) break; }
  }
  return stack.reverse().reduce((acc, c) => over(c, acc), page);
}
function lum([r, g, b]: RGBA) {
  const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrast(a: RGBA, b: RGBA) {
  const fg = a[3] < 1 ? over(a, b) : a;
  const [l1, l2] = [lum(fg), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
function label(c: RGBA) {
  const hex = "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
  return TOKENS[hex] ? `${TOKENS[hex]} ${hex}` : hex;
}
