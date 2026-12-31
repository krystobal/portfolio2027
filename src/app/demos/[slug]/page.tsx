import { notFound } from "next/navigation";
import { DEMOS } from "@/content/demos";
import { NDA_CASES } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { CountUp } from "@/components/CountUp";
import { DemoWidget } from "@/components/demos/DemoWidget";
import { CASE_ICON, Icon } from "@/components/BrandIcons";

export const dynamicParams = false;
export function generateStaticParams() { return DEMOS.map((d) => ({ slug: d.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = DEMOS.find((x) => x.slug === slug);
  if (!d) return {};
  return pageMeta({ title: d.seoTitle, path: `/demos/${d.slug}`, description: d.challenge, noindex: !d.approved });
}

/** v1.0: no Result/Scope tag; category icon; the separator is a real middle dot again. */
export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = DEMOS.find((x) => x.slug === slug);
  if (!d) notFound();
  const c = NDA_CASES.find((x) => x.id === d.caseId)!;
  const icon = CASE_ICON[c.id];
  return (
    <>
      <section className="demo-head" aria-labelledby="demo-h1" data-ink="cloud">
        <div className="wrap">
          <p className="eyebrow demo-cat">{icon && <Icon name={icon} size="1.6em" />}<span>{c.category} · {c.deliverable}</span></p>
          <p className="metric" style={{ viewTransitionName: `metric-${c.id}` }}><CountUp value={c.metric} /></p>
          <p className="metric-text">{c.metricText}</p>
          <h1 id="demo-h1">{d.title}</h1>
          <p className="challenge">{d.challenge}</p>
          <p className="disclaimer">Fictional content. The real project is under NDA; this demo recreates the design decision only.</p>
        </div>
      </section>
      <section className="section" aria-labelledby="demo-try" style={{ paddingTop: "2rem" }} data-ink="clear">
        <div className="wrap">
          <h2 id="demo-try" className="sr-only">Try it</h2>
          <DemoWidget slug={d.slug} />
        </div>
      </section>
      <section className="section" aria-labelledby="demo-dec" data-ink="deep">
        <div className="wrap grid decision">
          <h2 id="demo-dec">The decision</h2>
          <div className="prose">
            {d.decision.map((p, i) => <p key={i} className="rv">{p}</p>)}
            <div className="btn-row" style={{ marginTop: "1rem" }}>
              <button type="button" className="btn btn-primary" data-walkthrough={c.id} data-cursor="Request" aria-haspopup="dialog">Request a walkthrough</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
