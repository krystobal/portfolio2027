import Link from "next/link";
import { Triangle } from "@/components/Logo";

export default function NotFound() {
  return (
    <section className="section" aria-labelledby="nf-h1" data-ink="cloud">
      <div className="wrap nf">
        <Triangle className="nf-tri" />
        <p className="eyebrow">404</p>
        <h1 id="nf-h1" style={{ fontSize: "var(--step-4)" }}>This page wandered off.</h1>
        <p className="muted">The address may be old or mistyped.</p>
        <div className="btn-row"><Link href="/" className="btn btn-primary">Back to the homepage</Link><Link href="/#work" className="btn">See the work</Link></div>
      </div>
    </section>
  );
}
