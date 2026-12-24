import { CONTACT, SITE } from "@/content/site";
import { CopyEmail } from "./CopyEmail";
import { SocialLinks } from "./SocialLinks";
import { Settle } from "./Settle";
import { WHY } from "@/content/demos";
// v0.6 styles (headline motion, warmth, sheets, socials). Loaded here because this component
// appears on every page; see the note at the top of the file.
import "@/app/v06.css";

/**
 * Contact CTA that closes every page (PRD §5.1). Copydeck 7.1–7.5. A deep-ink section.
 * v0.6: a sheet (slides over the section before it on the homepage) and social links.
 */
export function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title" data-why={WHY.contact} data-ink="deep" data-sheet tabIndex={-1}>
      <div className="wrap">
        <p className="lead rv">{CONTACT.leadIn}</p>
        <h2 id="contact-title"><Settle text={CONTACT.h2} /></h2>
        <div className="contact-row rv">
          <a className="btn btn-primary" href={`mailto:${SITE.email}`} data-cursor="Write" data-umami-event="mailto_click">
            {CONTACT.cta}
          </a>
          <p className="email-line">
            <a href={`mailto:${SITE.email}`} data-cursor="Write" data-umami-event="mailto_click">{SITE.email}</a>
            <CopyEmail email={SITE.email} />
          </p>
        </div>
        <SocialLinks className="socials socials-lg rv" />
      </div>
    </section>
  );
}
