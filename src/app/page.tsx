import Link from "next/link";
import { HERO, WORK, NDA_CASES, SERVICES, ABOUT, BRANDS, SITE } from "@/content/site";
import { WHY } from "@/content/demos";
import { CaseCard } from "@/components/CaseCard";
import { Portrait } from "@/components/Portrait";
import { IconArrow, IconDownload } from "@/components/Icons";

export default function Home() {
  return (
    <>
      {/* Hero (copydeck 2.1–2.6) */}
      <section className="hero section" aria-labelledby="hero-title" data-why={WHY.hero}>
        <div className="wrap grid12">
          <h1 id="hero-title">
            <span className="h1a" data-spec="auto" data-signal-rest>{HERO.h1a}</span>{" "}
            <span className="h1b" data-spec="auto">{HERO.h1b}</span>
          </h1>
          <div className="hero-copy">
            <p className="lede" data-spec="auto">{HERO.lede}</p>
            <p className="body">{HERO.body}</p>
            <div className="btn-row">
              <a className="btn btn-primary" href={`mailto:${SITE.email}`} data-cursor="Write" data-magnet data-umami-event="mailto_click">
                {HERO.cta1} <IconArrow />
              </a>
              <a className="btn" href={SITE.cvPath} download data-cursor="Download" data-magnet data-umami-event="cv_download">
                <IconDownload /> {HERO.cta2}<span className="sr-only"> (PDF)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Selected work under NDA (4.15–4.21) */}
      <section id="work" className="section" aria-labelledby="work-title" data-why={WHY.work} tabIndex={-1}>
        <div className="wrap">
          <header className="sec-head rv">
            <h2 id="work-title" data-spec="auto" data-signal-rest>{WORK.h2}</h2>
            <p>{WORK.intro}</p>
          </header>
          <div className="cases rv-stagger">
            {NDA_CASES.map((c) => <CaseCard key={c.id} c={c} />)}
          </div>
          <div className="work-closing">
            <p>{WORK.closing}</p>
            <a className="btn" href={`mailto:${SITE.email}`} data-cursor="Write" data-magnet data-umami-event="mailto_click">{WORK.cta}</a>
          </div>
        </div>
      </section>

      {/* Services (3.1–3.14) */}
      <section id="services" className="section" aria-labelledby="services-title" data-why={WHY.services} tabIndex={-1}>
        <div className="wrap">
          <header className="sec-head rv">
            <h2 id="services-title" data-spec="auto" data-signal-rest>{SERVICES.h2}</h2>
            <p>{SERVICES.intro}</p>
          </header>
          <div className="services rv-stagger">
            {SERVICES.items.map((s) => (
              <div className="service" key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About teaser (5.1–5.3) */}
      <section className="section" aria-labelledby="about-title" data-why={WHY.about}>
        <div className="wrap grid12 about-teaser">
          <Portrait />
          <div className="about-copy rv">
            <h2 id="about-title" data-spec="auto" data-signal-rest>{ABOUT.h2}</h2>
            <p>{ABOUT.p1}</p>
            <div className="btn-row">
              <Link className="btn" href="/about" data-cursor="Open" data-magnet>More about me <IconArrow /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brands (6.1–6.2) */}
      <section className="section" aria-labelledby="brands-title" data-why={WHY.brands}>
        <div className="wrap">
          <header className="sec-head rv"><h2 id="brands-title" data-spec="auto" data-signal-rest>{BRANDS.h2}</h2></header>
          <ul className="brands" role="list">
            {BRANDS.names.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
      </section>
    </>
  );
}
