import { DemoTemplate } from "@/components/demos/DemoTemplate";
import { AnyOrderAid } from "@/components/demos/AnyOrderAid";
import { demoBySlug } from "@/content/demos";
import { pageMeta } from "@/lib/seo";
import "../demos.css";

const d = demoBySlug("any-order-sales-aid");
export const metadata = pageMeta({ title: d.seoTitle, description: "A modular iPad sales aid that follows the doctor’s questions in any order while staying compliant. Decision demo by Christophe Nguyen, built with fictional content.", path: "/demos/any-order-sales-aid" });

export default function Page() {
  return (
    <DemoTemplate slug="any-order-sales-aid" howTo="Tap the doctor’s questions in any order. Modules open wherever you are, references open in place, and safety information stays docked.">
      <AnyOrderAid />
    </DemoTemplate>
  );
}
