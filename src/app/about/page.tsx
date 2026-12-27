import { ABOUT, SITE } from "@/content/site";
import { TIMELINE } from "@/content/playground";
import { Portrait } from "@/components/Portrait";
import { Icon } from "@/components/BrandIcons";
import { Settle } from "@/components/Settle";
import { Sheets } from "@/components/Sheets";
import { PathProgress } from "@/components/PathProgress";
import { Journey } from "@/components/Journey";
import { Currently } from "@/components/Currently";
import { hasAsset } from "@/lib/assets";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "About", path: "/about", description: ABOUT.p1 });

/**
 * Ink rhythm: cloud → deep → clear → deep (contact, in the layout).
 * Sheets: the story slides over the intro, Path so far over the story, Let’s connect over Path so far.
 * v1.0: the right column holds the Belgium → Canada line, the story and the “Currently” card,
 * so the space beside the portrait is used at every screen width.
 */
export default function About() {
  const cv = hasAsset(SITE.cvPath);
  return (
    <>
      <Sheets />
      <PathProgress />
      <section className="page-head" aria-labelledby="about-h1" data-ink="cloud">
        <div className="wrap">
          <p className="eyebrow">About</p>
          <h1 id="about-h1"><Settle text={ABOUT.h2} /></h1>
          <p>{ABOUT.p1}</p>
        </div>
      </section>

      <section className="section" aria-label="Portrait and story" data-ink="deep" data-sheet>
        <div className="wrap grid about-teaser about-story">
          <Portrait priority />
          <div className="about-side">
            <Journey />
            <div className="about-copy glass">
              <p className="rv">{ABOUT.p2}</p>
              <p className="rv">{ABOUT.p2b}</p>
              <p className="rv">{ABOUT.p3}</p>
              {cv && <div className="btn-row"><a href={SITE.cvPath} className="btn btn-primary" download data-cursor="PDF" data-umami-event="cv_download"><Icon name="cv" size="1.35em" />{ABOUT.cta}</a></div>}
            </div>
            <Currently />
          </div>
        </div>
      </section>

      <section id="timeline" className="section" aria-labelledby="tl-title" data-ink="clear" data-sheet>
        <div className="wrap grid">
          <h2 id="tl-title" className="split-h"><Settle text="Path so far" /></h2>
          <div className="split-b">
            <span className="tl-line" aria-hidden="true" />
            <ol className="timeline">
              {TIMELINE.map((t) => (
                <li key={t.place + t.role} className="rv">
                  <span className="dot" aria-hidden="true" />
                  <div>
                    <p className="place">{t.place}{t.period ? <> · <span className="period">{t.period}</span></> : null}</p>
                    <h3>{t.role}</h3>
                    <p>{t.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
