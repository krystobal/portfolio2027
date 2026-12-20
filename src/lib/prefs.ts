/**
 * Theme preference, stored in localStorage and mirrored on <html data-theme>, so CSS and every
 * island read one source of truth. The inline boot script applies it before first paint.
 */
export const THEME_KEY = "cn-theme";

/** Two themes only: dark (default) and light. */
export type Theme = "dark" | "light";
export const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(THEME_KEY, t); } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "light" ? "#f3efe9" : "#141210");
  window.dispatchEvent(new CustomEvent("cn:theme", { detail: t }));
}

/** Inline, render-blocking script: theme + intro flag before first paint (no flash). */
export const BOOT_SCRIPT = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('${THEME_KEY}');d.dataset.theme=t==='light'?'light':'dark';var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#f3efe9':'#141210');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm&&!sessionStorage.getItem('cn-intro')){d.classList.add('intro');sessionStorage.setItem('cn-intro','1');setTimeout(function(){d.classList.remove('intro')},1600)}}catch(e){}})();`;
