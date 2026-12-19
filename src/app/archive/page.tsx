import Image from "next/image";
import { ARCHIVE } from "@/content/site";
import { hasAsset } from "@/lib/assets";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Earlier projects",
  description: "Earlier website projects by Christophe Nguyen: TANK Worldwide, Synergie Bois and Sublime.",
  path: "/archive",
});

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function Archive() {
  return (
    <>
      <section className="page-head" aria-labelledby="ar-h1">
        <div className="wrap">
          <p className="eyebrow">Archive</p>
          <h1 id="ar-h1" data-spec="auto" data-signal-rest>Earlier projects</h1>
          <p>Work from before my current focus on healthcare and design systems.</p>
        </div>
      </section>
      <section className="section" aria-label="Projects" style={{ paddingTop: 0 }}>
        <div className="wrap archive-list">
          {ARCHIVE.map((p) => {
            const img = `/images/archive/${slug(p.name)}.jpg`;
            return (
              <article className="archive-item" key={p.name} aria-labelledby={`ar-${slug(p.name)}`}>
                <div className="media">
                  {hasAsset(img) ? <Image src={img} alt={p.alt} fill sizes="(max-width: 820px) 100vw, 40vw" style={{ objectFit: "cover" }} /> : <div className="ph" role="img" aria-label={p.alt}>Image placeholder<br />add {img}</div>}
                </div>
                <div className="txt">
                  <h2 id={`ar-${slug(p.name)}`}>{p.name}</h2>
                  <p>{p.oneLiner}</p>
                  <ul className="chips" role="list" aria-label="Disciplines">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
