import Link from "next/link";
import type { NdaCase } from "@/content/site";
import { CountUp } from "./CountUp";
import { DEMOS } from "@/content/demos";

export function CaseCard({ c }: { c: NdaCase }) {
  const demo = c.demo ? DEMOS.find((d) => `/demos/${d.slug}` === c.demo) : undefined;
  return (
    <article className="case" aria-labelledby={`case-${c.id}`}>
      <h3 id={`case-${c.id}`}>{c.category}</h3>
      <p className="metric" style={{ viewTransitionName: `metric-${c.id}` }} data-signal-rest>
        <CountUp value={c.metric} />
      </p>
      <p className="metric-text">
        <span className="tag" data-kind={c.kind}>{c.kind}<span className="sr-only"> metric:</span></span>
        {c.metricText}
      </p>
      <p className="case-deliv">{c.deliverable}</p>
      <p className="case-desc">{c.description}</p>
      <div className="case-actions">
        {demo && (
          <Link href={c.demo!} className="btn btn-sm btn-primary" data-morph data-cursor="Try it" data-magnet>
            Try the demo<span className="sr-only">: {demo.title}</span>
          </Link>
        )}
        <button type="button" className="btn btn-sm" data-walkthrough={c.id} data-cursor="Request" data-magnet aria-haspopup="dialog">
          Request a walkthrough<span className="sr-only"> of the {c.category.toLowerCase()} project</span>
        </button>
      </div>
    </article>
  );
}
