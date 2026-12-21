import { SITE } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Privacy", path: "/privacy", description: "How this site handles your data." });

export default function Privacy() {
  return (
    <>
      <section className="page-head" aria-labelledby="pv-h1" data-ink="cloud">
        <div className="wrap"><p className="eyebrow">Privacy</p><h1 id="pv-h1">Privacy</h1></div>
      </section>
      <section className="section" aria-label="Details" style={{ paddingTop: 0 }} data-ink="clear">
        <div className="wrap prose">
          <p>This site does not use cookies or advertising trackers.</p>
          <h2>Analytics</h2>
          <p>Visits may be counted with Umami, a cookie-free analytics tool. It records anonymous page views and button clicks, never who you are, and respects your browser’s Do Not Track setting.</p>
          <h2>Preferences</h2>
          <p>Your theme and sound choices are stored in your own browser (local storage) so the site remembers them. They are never sent anywhere.</p>
          <h2>Walkthrough requests</h2>
          <p>If you request a walkthrough, your name, email, company and message are emailed to me so I can reply. They are not stored on this site or shared.</p>
          <h2>Questions</h2>
          <p>Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
        </div>
      </section>
    </>
  );
}
