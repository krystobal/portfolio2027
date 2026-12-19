import { ABOUT, SITE } from "@/content/site";
import { TIMELINE } from "@/content/playground";
import { Portrait } from "@/components/Portrait";
import { IconDownload } from "@/components/Icons";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About",
  description: "Christophe Nguyen is a Senior Art Director at Ogilvy in Montreal, leading digital projects for international pharmaceutical and healthcare brands. Story, path and CV.",
  path: "/about",
});

const SKILLS = ["Art direction", "UI design", "UX design", "Design systems", "Accessible design (WCAG)", "Information architecture", "Prototyping", "Figma training"];

export default function About() {
  return (
    <>
      <section className="page-head" aria-labelledby="about-h1">
        <div className="wrap">
          <p className="eyebrow">About</p>
          <h1 id="about-h1" data-spec="auto" data-signal-rest>{ABOUT.h2}</h1>
        </div>
      </section>

      <section className="section" aria-label="Story" style={{ paddingTop: 0 }}>
        <div className="wrap grid12 about-teaser" style={{ alignItems: "start" }}>
          <Portrait priority />
          <div className="about-copy">
            <p>{ABOUT.p1}</p>
            <p>{ABOUT.p2}</p>
            <p>{ABOUT.p3}</p>
            <div className="btn-row">
              <a className="btn btn-primary" href={SITE.cvPath} download data-cursor="Download" data-magnet data-umami-event="cv_download">
                <IconDownload /> {ABOUT.cta}<span className="sr-only"> (PDF)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="path-title">
        <div className="wrap grid12">
          <h2 id="path-title" className="split-h">The path</h2>
          <div className="split-b">
            <ol className="timeline">
              {TIMELINE.map((t) => (
                <li key={t.role}>
                  <span className="dot" aria-hidden="true" />
                  <div>
                    <p className="place">{t.place}{t.period ? ` · ${t.period}` : ""}</p>
                    <h3>{t.role}</h3>
                    <p>{t.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <span className="tl-line" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="skills-title">
        <div className="wrap grid12">
          <h2 id="skills-title" className="split-h">Skills and languages</h2>
          <div className="split-b">
            <ul className="chips" role="list" style={{ marginBottom: "1.5rem" }}>{SKILLS.map((s) => <li key={s}>{s}</li>)}</ul>
            <dl className="kv">
              <dt>Languages</dt><dd>English, French</dd>
              <dt>Based in</dt><dd>Montreal, Quebec</dd>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
