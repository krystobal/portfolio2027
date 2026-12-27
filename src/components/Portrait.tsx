import Image from "next/image";
import { ABOUT } from "@/content/site";
// v1.0.1: the portrait is imported directly, so it can never silently fall back to the placeholder.
// If public/images/portrait.jpg is missing or misnamed, the Vercel build stops and says so
// (and the previous version stays online). Next.js also reads its size and adds a soft blur while it loads.
import portrait from "../../public/images/portrait.jpg";

/** Portrait with column-wipe reveal. To change the photo, replace public/images/portrait.jpg (4:5). */
export function Portrait({ priority = false }: { priority?: boolean }) {
  return (
    <figure className="portrait">
      <div className="portrait-frame">
        <Image src={portrait} alt={ABOUT.portraitAlt} fill sizes="(max-width: 1023px) 100vw, 40vw" placeholder="blur" priority={priority} style={{ objectFit: "cover" }} />
        <div className="reveal-cols" aria-hidden="true"><span /><span /><span /></div>
      </div>
    </figure>
  );
}
