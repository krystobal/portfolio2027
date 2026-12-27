import { ABOUT, BRANDS, HERO, NDA_CASES, SERVICES, SITE, WORK } from "@/content/site";
import { WHY } from "@/content/demos";
import { CaseCard } from "@/components/CaseCard";
import { Portrait } from "@/components/Portrait";
import { IconArrow } from "@/components/Icons";
import { Icon, SERVICE_ICON } from "@/components/BrandIcons";
import { Settle } from "@/components/Settle";
import { Sheets } from "@/components/Sheets";
import { hasAsset } from "@/lib/assets";
import { jsonLd, pageMeta } from "@/lib/seo";
import Link from "next/link";

export const metadata = pageMeta({ path: "/" });

/**
 * Ink rhythm: cloud → clear → cloud → deep → clear → deep (contact, in the layout).
 * Sheets (data-sheet): Work slides over the hero, About over Services, Let’s connect over Brands.
 * v1.0: icons on services, featured first case (red-pen circle), CV icon.
 */
export default function Home() {
  const cv = hasAsset(SITE.cvPath);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()) }} />
      <Sheets />

      <section className="section hero" aria-labelledby="hero-title" data-why={WHY.hero} data-ink="cloud">
        <div className="wrap grid">
          <h1 id="hero-title">
            <span className="h1a"><Settle text={HERO.h1a} /></span>
            <span className="h1b"><Settle text={HERO.h1b} start={HERO.h1a.split(" ").length} /></span>
          </h1>
          <div className="hero-copy">
            <p className="lede">{HERO.lede}</p>
            <p className="body">{HERO.body}</p>
            <div className="btn-row">
              <a href="#contact" className="btn btn-primary" data-cursor="Say hi">{HERO.cta1}<IconArrow /></a>
              {cv && <a href={SITE.cvPath} className="btn" download data-cursor="PDF" data-umami-event="cv_download"><Icon name="cv" size="1.35em" />{HERO.cta2}</a>}
            </div>
          </div>
        </div>
      </section>

      <section id="work" className="section" aria-labelledby="work-title" data-why={WHY.work} data-ink="clear" data-sheet tabIndex={-1}>
        <div className="wrap">
          <header className="sec-head">
            <h2 id="work-title"><Settle text={WORK.h2} /></h2>
            <p className="rv">{WORK.intro}</p>
          </header>
          <div className="cases rv-stagger">
            {NDA_CASES.map((c, i) => <CaseCard key={c.id} c={c} featured={i === 0} />)}
          </div>
          <div className="work-closing rv">
            <p>{WORK.closing}</p>
            <a href="#contact" className="btn" data-cursor="Say hi">{WORK.cta}<IconArrow /></a>
          </div>
        </div>
      </section>

      <section id="services" className="section" aria-labelledby="services-title" data-why={WHY.services} data-ink="cloud">
        <div className="wrap">
          <header className="sec-head">
            <h2 id="services-title"><Settle text={SERVICES.h2} /></h2>
            <p className="rv">{SERVICES.intro}</p>
          </header>
          <div className="services rv-stagger">
            {SERVICES.items.map((s) => (
              <article key={s.title} className="service">
                {SERVICE_ICON[s.title] && <Icon name={SERVICE_ICON[s.title]} size={44} className="bicon svc-icon" />}
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <ul role="list">{s.list.map((l) => <li key={l}>{l}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="section" aria-labelledby="about-title" data-why={WHY.about} data-ink="deep" data-sheet>
        <div className="wrap grid about-teaser">
          <Portrait />
          <div className="about-copy glass">
            <h2 id="about-title"><Settle text={ABOUT.h2} /></h2>
            <p className="rv">{ABOUT.p1}</p>
            <p className="rv">{ABOUT.p2}</p>
            <p className="rv">{ABOUT.p2b}</p>
            <p className="rv">{ABOUT.p3}</p>
            <div className="btn-row">
              <Link href="/about" className="btn" data-cursor="Read">More about me<IconArrow /></Link>
              {cv && <a href={SITE.cvPath} className="btn" download data-cursor="PDF" data-umami-event="cv_download"><Icon name="cv" size="1.35em" />{ABOUT.cta}</a>}
            </div>
          </div>
        </div>
      </section>

      <section id="brands" className="section" aria-labelledby="brands-title" data-why={WHY.brands} data-ink="clear">
        <div className="wrap">
          <header className="sec-head"><h2 id="brands-title"><Settle text={BRANDS.h2} /></h2></header>
          <ul role="list" className="brands rv-stagger">
            {BRANDS.names.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
      </section>
    </>
  );
}
