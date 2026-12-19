import Image from "next/image";
import { ABOUT } from "@/content/site";
import { hasAsset } from "@/lib/assets";

/** Portrait with column-wipe reveal. ⚑ Shows a labelled placeholder until /public/images/portrait.jpg exists. */
export function Portrait({ priority = false }: { priority?: boolean }) {
  const ready = hasAsset("/images/portrait.jpg");
  return (
    <figure className="portrait">
      <div className="portrait-frame">
        {ready ? (
          <Image src="/images/portrait.jpg" alt={ABOUT.portraitAlt} fill sizes="(max-width: 820px) 100vw, 40vw" priority={priority} />
        ) : (
          <div className="ph" role="img" aria-label={ABOUT.portraitAlt}>Portrait placeholder<br />add /public/images/portrait.jpg</div>
        )}
        <div className="reveal-cols" aria-hidden="true"><span /><span /><span /></div>
      </div>
      <figcaption>{ABOUT.portraitCredit}</figcaption>
    </figure>
  );
}
