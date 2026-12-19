import Link from "next/link";
import { demoBySlug } from "@/content/demos";
import { NDA_CASES } from "@/content/site";
import { IconArrow } from "../Icons";

/** Demo page template (PRD §6.2): title + challenge → live demo → the decision → metric → CTA. */
export function DemoTemplate({ slug, howTo, children }: { slug: string; howTo: string; children: React.ReactNode }) {
  const d = demoBySlug(slug);
  const c = NDA_CASES.find((x) => x.id === d.caseId)!;
  return (
    <>
      <section className="demo-head" aria-labelledby="demo-title">
        <div className="wrap">
          <p className="eyebrow">{c.category} · Decision demo</p>
          <p className="metric" style={{ viewTransitionName: `metric-${c.id}` }} data-signal-rest>{c.metric}</p>
          <p className="metric-text"><span className="tag" data-kind={c.kind}>{c.kind}<span className="sr-only"> metric:</span></span>{c.metricText}</p>
          <h1 id="demo-title" data-spec="auto">{d.title}</h1>
          <p className="challenge">{d.challenge}</p>
          <p className="disclaimer">Reconstruction with fictional content. No client material.</p>
        </div>
      </section>

      <section className="section demo-zone" aria-labelledby="try-title">
        <div className="wrap">
          <h2 id="try-title" className="eyebrow" style={{ marginBottom: ".6rem" }}>Try it</h2>
          <p className="muted" style={{ maxWidth: "46rem", marginBottom: "1.5rem" }}>{howTo}</p>
          {children}
        </div>
      </section>

      <section className="section" aria-labelledby="decision-title">
        <div className="wrap decision">
          <h2 id="decision-title">The decision</h2>
          <div className="prose">
            {d.decision.map((p, i) => <p key={i}>{p}</p>)}
            <div className="btn-row" style={{ marginTop: "1rem" }}>
              <button type="button" className="btn btn-primary" data-walkthrough={c.id} data-cursor="Request" data-magnet aria-haspopup="dialog">Request the full walkthrough</button>
              <Link className="btn" href="/#work" data-cursor="Open" data-magnet>All work <IconArrow /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
