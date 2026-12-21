import Link from "next/link";
import { SITE, SOCIAL } from "@/content/site";
import { Year } from "./Year";

export function Footer() {
  const social = SOCIAL.filter((s) => s.url);
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <h2>Navigation</h2>
            <ul role="list">
              <li><Link href="/#work">Work</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/playground">Playground</Link></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div>
            <h2>Find me</h2>
            <ul role="list">
              <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
              {social.map((s) => (
                <li key={s.name}>
                  <a href={s.url!} target="_blank" rel="me noopener noreferrer" aria-label={s.label} data-cursor="Visit ↗">{s.name}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>This site</h2>
            <ul role="list">
              <li><Link href="/colophon">How this site is built</Link></li>
              <li><Link href="/archive">Earlier projects</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="foot-base">
          <p>© <Year built={new Date().getFullYear()} /> {SITE.name}</p>
          <p>{SITE.signOff}</p>
        </div>
      </div>
    </footer>
  );
}
