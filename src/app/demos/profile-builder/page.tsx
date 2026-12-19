import { DemoTemplate } from "@/components/demos/DemoTemplate";
import { ProfileBuilder } from "@/components/demos/ProfileBuilder";
import { demoBySlug } from "@/content/demos";
import { pageMeta } from "@/lib/seo";
import "../demos.css";

const d = demoBySlug("profile-builder");
export const metadata = pageMeta({ title: d.seoTitle, description: "An interactive patient profile builder that turns six static clinical panels into one tailored conversation. Decision demo by Christophe Nguyen, built with fictional content.", path: "/demos/profile-builder" });

export default function Page() {
  return (
    <DemoTemplate slug="profile-builder" howTo="Answer three questions about a fictional patient. After each answer, the tool brings up the one evidence panel that fits.">
      <ProfileBuilder />
    </DemoTemplate>
  );
}
