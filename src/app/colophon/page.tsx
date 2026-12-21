import { Fragment } from "react";
import { MEASURED } from "@/content/colophon";
import { pageMeta } from "@/lib/seo";

/**
 * ⚑ TEMPORARY PAGE. Christophe decided (v0.3) to remove “How this site is built” from the final
 * version. To remove: delete this folder, the footer link in components/Footer.tsx and
 * "/colophon" in app/sitemap.ts.
 */
export const metadata = pageMeta({ title: "How this site is built", path: "/colophon", description: "The design system, accessibility approach and technology behind christophenguyen.com." });

const ROWS: [string, string][] = [
  ["Framework", "Next.js (App Router) with React, mostly server-rendered"],
  ["Type", "Geist and Geist Mono, fluid up to 2560 px screens"],
  ["Grid", "4 columns on mobile, 8 on tablet (from 640 px), 12 on desktop (from 1024 px), full width"],
  ["Themes", "Dark (default) and light"],
  ["Ink", "A real-time fluid simulation (WebGL2): ink sinks and billows behind the page, with a clear / cloud / deep rhythm"],
  ["Glass", "Frosted panels whose edge catches the light where your cursor is"],
  ["Motion", "CSS scroll-driven animations; smooth scrolling with Lenis on mouse and trackpad only"],
  ["Sound", "Off by default. Slow ambient chords and quiet interface sounds, generated live in the browser"],
  ["Hosting", "Vercel"],
  ["Analytics", "Umami, cookie-free"],
];

export default function Colophon() {
  return (
    <>
      <section className="page-head" aria-labelledby="co-h1" data-ink="cloud">
        <div className="wrap">
          <p className="eyebrow">Colophon</p>
          <h1 id="co-h1">How this site is built</h1>
          <p>A small custom build, designed to show the craft rather than describe it.</p>
        </div>
      </section>
      <section className="section" aria-labelledby="co-stack" data-ink="clear">
        <div className="wrap grid">
          <h2 id="co-stack" className="split-h">Stack</h2>
          <dl className="kv split-b">{ROWS.map(([k, v]) => (<Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>))}</dl>
        </div>
      </section>
      <section className="section" aria-labelledby="co-a11y" data-ink="cloud">
        <div className="wrap grid">
          <h2 id="co-a11y" className="split-h">Accessibility</h2>
          <div className="prose split-b">
            <p>Built to WCAG 2.2 AA. Every page is usable with a keyboard and a screen reader, and text keeps its full contrast while it animates.</p>
            <p>The ink is held to a maximum density behind every section, so text always stays readable over it.</p>
            <ul>
              <li>With <em>reduce motion</em> turned on in your system settings, the ink becomes still, and parallax, page transitions, smooth scrolling and button lean stop.</li>
              <li>With <em>reduce transparency</em> turned on, glass panels become solid.</li>
              <li>On touch screens, and in Windows high-contrast mode, the custom cursor steps aside and your system cursor returns.</li>
              <li>Sound stays off until you turn it on, and it is never the only signal: everything you hear is also shown on screen.</li>
            </ul>
          </div>
        </div>
      </section>
      {MEASURED.firstLoadJsHomeKb !== null && (
        <section className="section" aria-labelledby="co-perf" data-ink="clear">
          <div className="wrap grid">
            <h2 id="co-perf" className="split-h">Weight</h2>
            <div className="prose split-b"><p>About {MEASURED.firstLoadJsHomeKb} KB of compressed JavaScript on the homepage (measured {MEASURED.date}), most of it the React and Next.js runtime.</p></div>
          </div>
        </section>
      )}
    </>
  );
}
