import { DemoTemplate } from "@/components/demos/DemoTemplate";
import { TwoClickMap } from "@/components/demos/TwoClickMap";
import { demoBySlug } from "@/content/demos";
import { pageMeta } from "@/lib/seo";
import "../demos.css";

const d = demoBySlug("two-click-map");
export const metadata = pageMeta({ title: d.seoTitle, description: "A website for doctors where any of 70+ screens of fictional trial data is reachable in two clicks. Decision demo by Christophe Nguyen, built with fictional content.", path: "/demos/two-click-map" });

export default function Page() {
  return (
    <DemoTemplate slug="two-click-map" howTo="Choose a patient type, then any topic. Every destination is two clicks from the home page, whichever path you take.">
      <TwoClickMap />
    </DemoTemplate>
  );
}
