import Image from "next/image";
import { ARCHIVE, SOCIAL } from "@/content/site";
import { hasAsset } from "@/lib/assets";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({ title: "Earlier projects", path: "/archive", description: "Earlier website, UX and art direction projects by Christophe Nguyen." });
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const behance = SOCIAL.find((s) => s.icon === "behance")?.url;
export default function Archive() {
  return (
    <>
      <section className="page-head" aria-labelledby="ar-h1" data-ink="cloud">
        <div className="wrap">
          <p className="eyebrow">Archive</p>
          <h1 id="ar-h1">Earlier projects</h1>
          {behance && (
            <p>
              A few highlights from before. The rest of my earlier projects are on{" "}
              <a href={behance} target="_blank" rel="me noopener noreferrer" className="inline-link" data-cursor="Visit ↗" data-umami-event="social_behance_archive">
                Behance<span className="sr-only"> (opens in a new tab)</span>
              </a>.
            </p>
          )}
        </div>
      </section>
      <section className="section" aria-label="Projects" style={{ paddingTop: 0 }} data-ink="clear">
        <div className="wrap archive-list">
          {ARCHIVE.map((a) => {
            const src = `/images/archive/${slug(a.name)}.jpg`;
            return (
              <article key={a.name} className="grid archive-item rv">
                <div className="media">
                  {hasAsset(src) ? <Image src={src} alt={a.alt} fill sizes="(max-width: 640px) 100vw, 50vw" style={{ objectFit: "cover" }} /> : <div className="ph" role="img" aria-label={a.alt}>Image placeholder<br />add {src}</div>}
                </div>
                <div className="txt">
                  <h2>{a.name}</h2>
                  <p className="muted">{a.oneLiner}</p>
                  <ul className="chips" aria-label="Disciplines">{a.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
