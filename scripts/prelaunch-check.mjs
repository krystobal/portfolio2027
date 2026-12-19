#!/usr/bin/env node
/**
 * Pre-launch checklist (PRD §16, §18). Lists every open item to resolve before the site goes
 * live on christophenguyen.com. Exits with code 1 while anything is open. Run: npm run prelaunch
 */
import { readFileSync, existsSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const has = (p) => existsSync(new URL(`../${p}`, import.meta.url));
const envLocal = has(".env.local") ? read(".env.local") : "";
const env = (k) => process.env[k] || (envLocal.match(new RegExp(`^${k}=(.+)$`, "m")) || [])[1]?.trim();
const open = [];
const check = (ok, msg) => { if (!ok) open.push(msg); };

const site = read("src/content/site.ts");
const demos = read("src/content/demos.ts");
const pg = read("src/content/playground.ts");

check(has("public/cv/christophe-nguyen-cv.pdf"), "CV PDF missing: add public/cv/christophe-nguyen-cv.pdf (tagged, text-based PDF).");
check(has("public/images/portrait.jpg"), "Portrait missing: add public/images/portrait.jpg (credit: Yang Guo).");
const nullSocial = (site.match(/url: null \}/g) || []).length;
check(nullSocial === 0, `${nullSocial} social profile URL(s) not set in src/content/site.ts (SOCIAL).`);
check(!/id: "oncology"[\s\S]*?approved: false/.test(site), "Oncology card (56%): confirm the campaign result can be shared, then set approved: true (copydeck 4.17).");
const draftDemos = (demos.match(/approved: false/g) || []).length;
check(draftDemos === 0, `${draftDemos} demo “decision” text(s) are Copilot drafts: rewrite or approve in src/content/demos.ts.`);
check(/WHY_APPROVED = true/.test(demos), "Designer’s view “why” annotations are drafts: approve them in src/content/demos.ts, then add `export const WHY_APPROVED = true;`.");
check(!/placeholder: true/.test(pg.split("export const TIMELINE")[0]), "Playground uses placeholder items: add 12–20 real pieces (src/content/playground.ts).");
check(!/period: null/.test(pg), "About timeline has no dates yet: add periods from the final CV.");
for (const a of ["tank-worldwide", "synergie-bois", "sublime"]) check(has(`public/images/archive/${a}.jpg`), `Archive image missing: public/images/archive/${a}.jpg`);
check(!!env("RESEND_API_KEY"), "Email service not configured: set RESEND_API_KEY, WALKTHROUGH_FROM, WALKTHROUGH_TO in Vercel.");
check(!!env("NEXT_PUBLIC_UMAMI_WEBSITE_ID"), "Analytics not configured: set NEXT_PUBLIC_UMAMI_WEBSITE_ID in Vercel.");
check(env("NEXT_PUBLIC_ALLOW_INDEXING") === "true", "Preview mode is on: at launch set NEXT_PUBLIC_ALLOW_INDEXING=true and NEXT_PUBLIC_SITE_URL=https://christophenguyen.com in Vercel.");
check(false, "Manual: review new copy written by Copilot (not in the copydeck): Playground title/intro, Colophon, Archive intro, Privacy, 404, demo instructions, walkthrough form text.");
check(false, "Manual: client SVG logos (12) not added; brands render as text wordmarks (copydeck §12).");
check(false, "Manual: add every old WordPress URL to legacyRedirects in next.config.ts (PRD §10).");
check(false, "Manual: “Senior Art Director at Ogilvy” must not go live before the role is official (January 2027).");
check(false, "Manual: screen-reader passes (NVDA + Firefox, VoiceOver macOS + iOS) and real-device checks (PRD §16).");
check(false, "Manual: privacy notice is a draft; have it reviewed for Quebec Law 25.");

if (open.length) {
  console.log(`\n⚑ ${open.length} open item(s) before launch:\n`);
  open.forEach((m, i) => console.log(`${String(i + 1).padStart(2)}. ${m}`));
  console.log("\nManual items stay listed until you remove them from scripts/prelaunch-check.mjs.\n");
  process.exit(1);
}
console.log("✓ Pre-launch checklist clear.");
