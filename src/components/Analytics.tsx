import Script from "next/script";

/** Umami Cloud — cookie-free, so no consent banner (PRD §13). Disabled when no website ID is set. */
export function Analytics() {
  const id = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!id) return null;
  const src = process.env.NEXT_PUBLIC_UMAMI_SRC || "https://cloud.umami.is/script.js";
  return <Script src={src} data-website-id={id} data-do-not-track="true" strategy="afterInteractive" />;
}
