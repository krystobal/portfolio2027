/**
 * User preferences stored in localStorage and mirrored as attributes on <html>,
 * so CSS and every island read one source of truth (no React context needed).
 * The inline script in layout.tsx applies them before first paint.
 */
export type Prefs = { systemCursor?: boolean; pauseMotion?: boolean };
export const PREFS_KEY = "cn-prefs";
export const THEME_KEY = "cn-theme";
export const PREFS_EVENT = "cn:prefs";

export function readPrefs(): Prefs {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"); } catch { return {}; }
}

export function writePrefs(next: Prefs) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch {}
  const d = document.documentElement;
  d.toggleAttribute("data-system-cursor", !!next.systemCursor);
  d.toggleAttribute("data-pause-motion", !!next.pauseMotion);
  window.dispatchEvent(new CustomEvent(PREFS_EVENT, { detail: next }));
}

/** Two themes only: dark (default) and light. */
export type Theme = "dark" | "light";
export const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(THEME_KEY, t); } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "light" ? "#f3efe9" : "#141210");
  window.dispatchEvent(new CustomEvent("cn:theme", { detail: t }));
}

/** Inline, render-blocking script: theme + prefs + intro flag before first paint (no flash). */
export const BOOT_SCRIPT = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('${THEME_KEY}');d.dataset.theme=t==='light'?'light':'dark';var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#f3efe9':'#141210');var p=JSON.parse(localStorage.getItem('${PREFS_KEY}')||'{}');if(p.systemCursor)d.setAttribute('data-system-cursor','');if(p.pauseMotion)d.setAttribute('data-pause-motion','');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm&&!sessionStorage.getItem('cn-intro')){d.classList.add('intro');sessionStorage.setItem('cn-intro','1');setTimeout(function(){d.classList.remove('intro')},1600)}}catch(e){}})();`;
