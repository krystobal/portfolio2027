import { Playground } from "@/components/Playground";
import { PLAYGROUND } from "@/content/playground";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Playground",
  description: "Photography, design explorations and interactive code experiments by Christophe Nguyen, Senior Art Director in Montreal.",
  path: "/playground",
});

export default function Page() {
  return (
    <>
      <section className="page-head" aria-labelledby="pg-h1">
        <div className="wrap">
          <p className="eyebrow">Playground</p>
          <h1 id="pg-h1" data-spec="auto" data-signal-rest>Photography, design and code.</h1>
          <p>Personal work and experiments: things made for the pleasure of making them.</p>
        </div>
      </section>
      <section className="section" aria-label="Pieces" style={{ paddingTop: 0 }}>
        <div className="wrap"><Playground items={PLAYGROUND} /></div>
      </section>
    </>
  );
}
