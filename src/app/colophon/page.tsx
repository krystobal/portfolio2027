import { pageMeta } from "@/lib/seo";
import { MEASURED } from "@/content/colophon";
import { SITE } from "@/content/site";

export const metadata = pageMeta({
  title: "How this site is built",
  description: "The stack, performance budget, motion principles and accessibility statement behind christophenguyen.com.",
  path: "/colophon",
});

const STACK: [string, string][] = [
  ["Framework", "Next.js (App Router) and React Server Components. Every page is generated as static HTML; JavaScript only runs for the interactive parts."],
  ["Language", "TypeScript"],
  ["Type", "Geist and Geist Mono, self-hosted (SIL Open Font License)"],
  ["Styling", "Plain CSS with cascade layers and design tokens. Container queries, :has(), OKLCH colour mixing, scroll-driven animations, the View Transitions API and the Popover API, each with a fallback."],
  ["Motion", "A hand-written spring for the cursor, the Web Animations API for transitions, and a small WebGL shader for the background. No animation library."],
  ["Smooth scrolling", "Lenis, loaded after the page is ready and never with reduced motion"],
  ["Hosting", "Vercel"],
  ["Analytics", "Umami: no cookies, no personal data"],
];

const BUDGET: [string, string][] = [
  ["Largest Contentful Paint", "≤ 1.5 s desktop, ≤ 2.0 s mobile"],
  ["Interaction to Next Paint", "≤ 150 ms"],
  ["Cumulative Layout Shift", "≤ 0.05"],
  ["Initial JavaScript, home page", MEASURED.firstLoadJsHomeKb ? `${MEASURED.firstLoadJsHomeKb} KB compressed, measured ${MEASURED.date}. Most of it is React and Next.js.` : "To be measured"],
  ["Lighthouse", "Target: 95 or more in every category"],
];

export default function Colophon() {
  return (
    <>
      <section className="page-head" aria-labelledby="col-h1">
        <div className="wrap">
          <p className="eyebrow">Colophon</p>
          <h1 id="col-h1" data-spec="auto" data-signal-rest>How this site is built</h1>
          <p>Most of my client work is confidential, so this site has to make the case by itself. Here is what’s under the hood, and why.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="stack-title" style={{ paddingTop: 0 }}>
        <div className="wrap prose">
          <h2 id="stack-title">Stack</h2>
          <dl className="kv">{STACK.map(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={k + "v"}>{v}</dd>])}</dl>

          <h2>Performance budget</h2>
          <p>The targets the site is built against. The motion should never cost the content anything: effects load after the page is ready, and switch themselves off on devices that can’t afford them.</p>
          <dl className="kv">{BUDGET.map(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={k + "v"}>{v}</dd>])}</dl>

          <h2>Motion principles</h2>
          <ul>
            <li><strong>Two speeds.</strong> What you trigger answers fast. What moves on its own moves slowly, on a four-second breath.</li>
            <li><strong>Arrive slow, leave fast.</strong> Things open in about 300 ms and close in about 140 ms.</li>
            <li><strong>Motion explains.</strong> Every animation shows where something came from or what changed.</li>
            <li><strong>One star per screen.</strong> The triangle, a counting metric or a column wipe, never all at once.</li>
            <li><strong>Reduced motion is designed, not deleted.</strong> With reduced motion turned on, every effect has a calm equivalent.</li>
          </ul>

          <h2>Accessibility statement</h2>
          <p>This site aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2, level AA. It works with a keyboard alone and with screen readers. It respects reduced-motion and high-contrast settings, and offers a list alternative to every drag interaction. The custom cursor can be replaced with your own from the settings menu, and the background motion can be paused there too.</p>
          <p>Sound is off by default and never carries information on its own.</p>
          <p>If something doesn’t work for you, please tell me at <a href={`mailto:${SITE.email}`}>{SITE.email}</a> and I’ll fix it.</p>

          <h2>Logo</h2>
          <p>The red triangle that follows your cursor comes from the CN logo: it’s the small arrow inside the chevron. The three columns in the page transitions come from the same mark.</p>
        </div>
      </section>
    </>
  );
}
