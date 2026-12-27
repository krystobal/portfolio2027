import Link from "next/link";
import type { NdaCase } from "@/content/site";
import { CountUp } from "./CountUp";
import { DEMOS } from "@/content/demos";
import { CASE_ICON, Icon } from "./BrandIcons";

/** v1.0: category icon, no Result/Scope tag, optional featured layout with the red triangle marker (v1.3). */
export function CaseCard({ c, featured = false }: { c: NdaCase; featured?: boolean }) {
  const demo = c.demo ? DEMOS.find((d) => `/demos/${d.slug}` === c.demo) : undefined;
  const icon = CASE_ICON[c.id];
  const metric = <CountUp value={c.metric} />;
  return (
    <article className={`case glass${featured ? " case-featured" : ""}`} aria-labelledby={`case-${c.id}`}>
      <h3 id={`case-${c.id}`}>{icon && <Icon name={icon} size="1.6em" />}<span>{c.category}</span></h3>
      <p className="metric" style={{ viewTransitionName: `metric-${c.id}` }}>
        {featured && <span className="metric-mark" aria-hidden="true" />}{metric}
      </p>
      <p className="metric-text">{c.metricText}</p>
      <p className="case-deliv">{c.deliverable}</p>
      <p className="case-desc">{c.description}</p>
      <div className="case-actions">
        {demo && (
          <Link href={c.demo!} className="btn btn-sm btn-primary" data-morph data-cursor="Try it">
            Try the demo<span className="sr-only">: {demo.title}</span>
          </Link>
        )}
        <button type="button" className="btn btn-sm" data-walkthrough={c.id} data-cursor="Request" aria-haspopup="dialog">
          Request a walkthrough<span className="sr-only"> of the {c.category.toLowerCase()} project</span>
        </button>
      </div>
    </article>
  );
}
