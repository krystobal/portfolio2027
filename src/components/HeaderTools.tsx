"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getTheme, setTheme, readPrefs, writePrefs, type Prefs, type Theme } from "@/lib/prefs";
import { setSound, soundEnabled, play } from "@/lib/sound";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { IconSound, IconSun, IconMoon, IconGrid, IconSettings, IconMenu, IconClose } from "./Icons";
import { Logo } from "./Logo";

export const NAV = [
  { href: "/#work", label: "Work", match: "/demos" },
  { href: "/about", label: "About", match: "/about" },
  { href: "/playground", label: "Playground", match: "/playground" },
  { href: "#contact", label: "Contact", match: null },
];

export function NavLinks() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Main">
      <ul role="list">
        {NAV.map((n) => {
          const current = n.match ? path.startsWith(n.match) : false;
          return (
            <li key={n.label}>
              <Link href={n.href} data-cursor="Open" data-magnet aria-current={current ? "page" : undefined} prefetch={n.href.startsWith("/") ? undefined : false}>
                {n.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Marks the header once the page has scrolled (hairline border). */
export function HeaderScrollWatch() {
  useEffect(() => {
    const h = document.querySelector(".site-header");
    const on = () => h?.toggleAttribute("data-scrolled", window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return null;
}

/** Two themes only: dark ↔ light. */
export function ThemeToggle({ className = "icon-btn", withLabel = false }: { className?: string; withLabel?: boolean }) {
  const [theme, set] = useState<Theme>("dark");
  useEffect(() => {
    set(getTheme());
    const on = (e: Event) => set((e as CustomEvent<Theme>).detail);
    window.addEventListener("cn:theme", on);
    return () => window.removeEventListener("cn:theme", on);
  }, []);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className={className}
      aria-label={`Switch to ${next} theme`}
      data-cursor={next === "light" ? "Go light" : "Go dark"}
      data-magnet
      onClick={() => {
        setTheme(next);
        play("press");
        announce(`${next === "light" ? "Light" : "Dark"} theme`);
        track("theme_change", { theme: next });
      }}
    >
      {theme === "dark" ? <IconSun /> : <IconMoon />}
      {withLabel && <span>{next === "light" ? "Light theme" : "Dark theme"}</span>}
    </button>
  );
}

export function SoundToggle() {
  const [on, set] = useState(false);
  useEffect(() => {
    set(soundEnabled());
    const h = (e: Event) => set((e as CustomEvent<boolean>).detail);
    window.addEventListener("cn:sound", h);
    return () => window.removeEventListener("cn:sound", h);
  }, []);
  return (
    <button
      type="button"
      className="icon-btn"
      aria-pressed={on}
      aria-label="Sound"
      data-cursor={on ? "Mute" : "Listen"}
      data-magnet
      onClick={() => {
        const n = !on;
        setSound(n);
        announce(n ? "Sound on" : "Sound off");
        if (n) track("sound_on");
      }}
    >
      <IconSound on={on} />
    </button>
  );
}

export function DesignerToggle({ className = "icon-btn hide-sm", withLabel = false }: { className?: string; withLabel?: boolean }) {
  const [on, set] = useState(false);
  useEffect(() => {
    const sync = () => set(document.documentElement.hasAttribute("data-dv"));
    sync();
    window.addEventListener("cn:dv", sync);
    return () => window.removeEventListener("cn:dv", sync);
  }, []);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={on}
      aria-label="Designer’s view (shortcut: D)"
      aria-keyshortcuts="D"
      data-cursor={on ? "Hide specs" : "Inspect"}
      data-magnet
      onClick={() => window.dispatchEvent(new CustomEvent("cn:dv-toggle"))}
    >
      <IconGrid />
      {withLabel && <span>Designer’s view</span>}
    </button>
  );
}

function SettingsFields({ prefs, update }: { prefs: Prefs; update: (p: Prefs) => void }) {
  return (
    <>
      <label className="check">
        <input type="checkbox" checked={!!prefs.systemCursor} onChange={(e) => { update({ ...prefs, systemCursor: e.target.checked }); announce(e.target.checked ? "System cursor on" : "Custom cursor on"); }} />
        <span>Use system cursor<small>Replaces the red triangle with your own pointer.</small></span>
      </label>
      <label className="check">
        <input type="checkbox" checked={!!prefs.pauseMotion} onChange={(e) => { update({ ...prefs, pauseMotion: e.target.checked }); announce(e.target.checked ? "Background motion paused" : "Background motion on"); }} />
        <span>Pause background motion<small>Stops the moving light behind the page.</small></span>
      </label>
    </>
  );
}

export function SettingsMenu() {
  const [prefs, set] = useState<Prefs>({});
  useEffect(() => set(readPrefs()), []);
  const update = (p: Prefs) => { set(p); writePrefs(p); };
  return (
    <>
      <button type="button" className="icon-btn hide-sm" popoverTarget="cn-settings" aria-label="Accessibility settings" data-cursor="Settings" data-magnet>
        <IconSettings />
      </button>
      <div id="cn-settings" popover="auto" className="popover" role="group" aria-labelledby="cn-settings-title">
        <h2 id="cn-settings-title">Settings</h2>
        <SettingsFields prefs={prefs} update={update} />
      </div>
    </>
  );
}

export function MobileMenu({ name }: { name: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [prefs, set] = useState<Prefs>({});
  useEffect(() => set(readPrefs()), []);
  useEffect(() => { ref.current?.close(); }, [path]);
  return (
    <>
      <button type="button" className="icon-btn menu-btn" aria-label="Open menu" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <IconMenu />
      </button>
      <dialog ref={ref} className="menu-dialog" aria-label="Menu" data-lenis-prevent>
        <div className="menu-in">
          <div className="menu-top">
            <Link href="/" className="brand" aria-label={`${name}, home`}><Logo /></Link>
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => ref.current?.close()}><IconClose /></button>
          </div>
          <nav aria-label="Main (menu)">
            <ul role="list" className="menu-links">
              {NAV.map((n) => (
                <li key={n.label}>
                  <Link href={n.href} onClick={() => ref.current?.close()}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-foot">
            <div className="row">
              <ThemeToggle className="btn btn-sm" withLabel />
              <DesignerToggle className="btn btn-sm" withLabel />
            </div>
            <SettingsFields prefs={prefs} update={(p) => { set(p); writePrefs(p); }} />
          </div>
        </div>
      </dialog>
    </>
  );
}
