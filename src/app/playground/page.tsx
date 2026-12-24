import { PLAYGROUND } from "@/content/playground";
import { Playground } from "@/components/Playground";
import { imageSize } from "@/lib/imageSize";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Playground", path: "/playground", description: "Photography, design and code experiments by Christophe Nguyen." });

/** Real image sizes are read here, at build time, so every view can follow each piece’s proportions. */
const ITEMS = PLAYGROUND.map((it) => {
  if (!it.src || it.placeholder || (it.width && it.height)) return it;
  const s = imageSize(it.src);
  return s ? { ...it, width: s.width, height: s.height } : it;
});

export default function PlaygroundPage() {
  return (
    <>
      <section className="page-head" aria-labelledby="pg-h1" data-ink="cloud">
        <div className="wrap">
          <p className="eyebrow">Playground</p>
          <h1 id="pg-h1">Side projects and experiments</h1>
          <p>Photography, design and code made for the fun of it.</p>
        </div>
      </section>
      <section className="section" aria-label="Pieces" style={{ paddingTop: 0 }} data-ink="clear">
        <div className="wrap"><Playground items={ITEMS} /></div>
      </section>
    </>
  );
}
