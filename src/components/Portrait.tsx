import Image from "next/image";
import { ABOUT } from "@/content/site";
// Imported directly: if public/images/portrait.jpg is missing, the build stops and says so.
import portrait from "../../public/images/portrait.jpg";

/**
 * Portrait, v1.1: warm duotone (the site's ink and paper) with fine grain, so the photo's
 * softness at large sizes reads as a print texture. Full colour fades in on hover (mouse only).
 * The frame is capped so the 800 × 1000 photo is never enlarged far beyond its pixels.
 * To change the photo, replace public/images/portrait.jpg (4:5; 1600 × 2000 px or more is ideal).
 */
export function Portrait({ priority = false }: { priority?: boolean }) {
  return (
    <figure className="portrait">
      <div className="portrait-frame">
        <Image src={portrait} alt={ABOUT.portraitAlt} fill sizes="(max-width: 1023px) 100vw, 36rem" placeholder="blur" priority={priority} style={{ objectFit: "cover" }} />
        <span className="pf-tint" aria-hidden="true" />
        <span className="pf-grain" aria-hidden="true" />
        <div className="reveal-cols" aria-hidden="true"><span /><span /><span /></div>
      </div>
    </figure>
  );
}
