import { CONTACT, SITE } from "@/content/site";
import { CopyEmail } from "./CopyEmail";
import { WHY } from "@/content/demos";

/** Contact CTA that closes every page (PRD §5.1). Copydeck 7.1–7.5. */
export function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title" data-why={WHY.contact} tabIndex={-1}>
      <div className="wrap">
        <p className="lead rv">{CONTACT.leadIn}</p>
        <h2 id="contact-title" className="rv" data-spec="auto" data-signal-rest>{CONTACT.h2}</h2>
        <div className="contact-row rv">
          <a className="btn btn-primary" href={`mailto:${SITE.email}`} data-cursor="Write" data-magnet data-umami-event="mailto_click">
            {CONTACT.cta}
          </a>
          <p className="email-line">
            <a href={`mailto:${SITE.email}`} data-cursor="Write" data-umami-event="mailto_click">{SITE.email}</a>
            <CopyEmail email={SITE.email} />
          </p>
        </div>
      </div>
    </section>
  );
}
