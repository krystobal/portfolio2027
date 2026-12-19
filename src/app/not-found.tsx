import Link from "next/link";
import { Triangle } from "@/components/Logo";

export const metadata = { title: "Page not found | Christophe Nguyen" };

export default function NotFound() {
  return (
    <section className="section" aria-labelledby="nf-h1">
      <div className="wrap nf">
        <Triangle className="nf-tri" />
        <h1 id="nf-h1" style={{ fontSize: "var(--step-4)", letterSpacing: "var(--track-display)" }}>This page isn’t here.</h1>
        <p className="muted" style={{ fontSize: "var(--step-1)" }}>The triangle looked everywhere. The page may have moved when the site was rebuilt.</p>
        <div className="btn-row">
          <Link className="btn btn-primary" href="/" data-cursor="Home">Home</Link>
          <Link className="btn" href="/#work" data-cursor="Open">See the work</Link>
        </div>
      </div>
    </section>
  );
}
