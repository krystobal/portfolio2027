import { DemoTemplate } from "@/components/demos/DemoTemplate";
import { OneSystem } from "@/components/demos/OneSystem";
import { demoBySlug } from "@/content/demos";
import { pageMeta } from "@/lib/seo";
import "../demos.css";

const d = demoBySlug("one-system-two-conditions");
export const metadata = pageMeta({ title: d.seoTitle, description: "One design system serving two patient audiences, switched live through design tokens. Decision demo by Christophe Nguyen, built with fictional content.", path: "/demos/one-system-two-conditions" });

export default function Page() {
  return (
    <DemoTemplate slug="one-system-two-conditions" howTo="Switch between two fictional conditions. The components stay the same; only the design tokens change.">
      <OneSystem />
    </DemoTemplate>
  );
}
