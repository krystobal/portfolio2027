"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { IconClose, IconGrid, IconMenu, IconMoon, IconSound, IconSun } from "./Icons";
import { SITE } from "@/content/site";
import { getTheme, setTheme, type Theme } from "@/lib/prefs";
import { play, setSound, soundEnabled } from "@/lib/sound";
import { announce } from "@/lib/announce";
import { DV_EVENT, dvOn, setDv } from "./DesignerView";

const NAV = [
  { href: "/#work", label: "Work", match: (p: string) => p.startsWith("/demos") },
  { href: "/about", label: "About", match: (p: string) => p === "/about" },
  { href: "/playground", label: "Playground", match: (p: string) => p === "/playground" },
];

/**
 * Header with three tools: sound & music, theme, Designer’s view (PRD §5.2, §7.7).
 * Icons only; each tool’s name appears as the cursor’s hover label (and is its accessible name).
 * v0.5: frosted glass bar.
 */
export function Header() {
  const path = usePathname();
  const [theme, setT] = useState<Theme>("dark");
  const [sound, setS] = useState(false);
  const [dv, setD] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setT(getTheme());
    setS(soundEnabled());
    setD(dvOn());
    const onDv = (e: Event) => setD((e as CustomEvent<boolean>).detail);
    const onScroll = () => setScrolled(scrollY > 8);
    onScroll();
    addEventListener(DV_EVENT, onDv);
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener(DV_EVENT, onDv); removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => { menu.current?.close(); }, [path]);

  const tools = (
    <>
      <button type="button" className="icon-btn" aria-pressed={sound} aria-label="Sound and music" data-cursor={sound ? "Sound off" : "Sound on"}
        onClick={() => { const v = !sound; setS(v); setSound(v); announce(v ? "Sound and music on" : "Sound and music off"); }}>
        <IconSound on={sound} />
      </button>
      <button type="button" className="icon-btn" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} data-cursor={theme === "dark" ? "Light" : "Dark"}
        onClick={() => { const t = theme === "dark" ? "light" : "dark"; setT(t); setTheme(t); play("press"); announce(`${t === "dark" ? "Dark" : "Light"} theme`); }}>
        {theme === "dark" ? <IconSun /> : <IconMoon />}
      </button>
      <button type="button" className="icon-btn" aria-pressed={dv} aria-label="Designer’s view" aria-describedby="dv-desc" data-cursor="Designer’s view"
        onClick={() => { const v = !dv; setD(v); setDv(v); play(v ? "on" : "off"); announce(v ? "Designer’s view on: grid and specs shown" : "Designer’s view off"); }}>
        <IconGrid />
      </button>
    </>
  );

  return (
    <header className="site-header glass" data-scrolled={scrolled ? "" : undefined}>
      <span id="dv-desc" className="sr-only">Shows the layout grid and design specs</span>
      <div className="wrap header-in">
        <Link href="/" className="brand" aria-label={`${SITE.name}, home`} data-cursor="Home">
          <Logo />
          <span className="brand-name" aria-hidden="true">{SITE.name}</span>
        </Link>
        <nav className="nav" aria-label="Main">
          <ul role="list">
            {NAV.map((n) => (
              <li key={n.href}><Link href={n.href} aria-current={n.match(path) ? "page" : undefined}>{n.label}</Link></li>
            ))}
            <li><a href="#contact">Contact</a></li>
          </ul>
        </nav>
        <div className="tools">
          {tools}
          <button type="button" className="icon-btn menu-btn" aria-label="Open menu" aria-haspopup="dialog" data-cursor="Menu" onClick={() => { menu.current?.showModal(); play("press"); }}>
            <IconMenu />
          </button>
        </div>
      </div>

      <dialog ref={menu} className="menu-dialog glass glass-strong" aria-label="Menu">
        <div className="menu-in">
          <div className="menu-top">
            <Link href="/" className="brand" aria-label={`${SITE.name}, home`}><Logo /></Link>
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => menu.current?.close()}><IconClose /></button>
          </div>
          <nav aria-label="Main (mobile)">
            <ul role="list" className="menu-links">
              <li><Link href="/">Home</Link></li>
              {NAV.map((n) => (<li key={n.href}><Link href={n.href} aria-current={n.match(path) ? "page" : undefined}>{n.label}</Link></li>))}
              <li><a href="#contact" onClick={() => menu.current?.close()}>Contact</a></li>
            </ul>
          </nav>
          <div className="menu-foot">{tools}</div>
        </div>
      </dialog>
    </header>
  );
}
