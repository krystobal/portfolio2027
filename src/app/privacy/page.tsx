import { pageMeta } from "@/lib/seo";
import { SITE } from "@/content/site";

export const metadata = pageMeta({ title: "Privacy", description: "What this website collects, why, and who to contact.", path: "/privacy" });

/** ⚑ Draft privacy notice for Quebec Law 25. Not legal advice: have it reviewed before launch. */
export default function Privacy() {
  return (
    <>
      <section className="page-head" aria-labelledby="pv-h1">
        <div className="wrap">
          <p className="eyebrow">Privacy</p>
          <h1 id="pv-h1" data-signal-rest>Privacy notice</h1>
          <p>Short version: no cookies, no tracking of you as a person, and nothing stored on this website.</p>
        </div>
      </section>
      <section className="section" aria-label="Details" style={{ paddingTop: 0 }}>
        <div className="wrap prose">
          <h2>Who is responsible</h2>
          <p>{SITE.name}, Montreal, Quebec. Contact: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. I am the person responsible for the protection of personal information on this website.</p>
          <h2>Walkthrough requests</h2>
          <p>When you request a walkthrough, the form sends me an email with your name, email address, and, if you add them, your company, role, the projects you chose and your message. A copy is sent to you. I use this information only to reply to you. It isn’t stored on this website or shared with anyone. The email is delivered by an email service provider acting on my behalf.</p>
          <p>You can ask me at any time to see, correct or delete what you sent.</p>
          <h2>Statistics</h2>
          <p>I use Umami to count visits and a few anonymous events, such as CV downloads. Umami doesn’t use cookies and doesn’t identify you. No advertising or tracking tools are used.</p>
          <h2>Preferences</h2>
          <p>Your choice of theme and accessibility settings is saved in your own browser (local storage) so the site remembers them. It never leaves your device.</p>
          <h2>Changes</h2>
          <p>Last updated: December 2026.</p>
        </div>
      </section>
    </>
  );
}
