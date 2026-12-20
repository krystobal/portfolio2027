// npm run prelaunch: lists what still needs attention before christophenguyen.com goes live.
import { existsSync, readFileSync } from "node:fs";
const out = [];
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const site = src("src/content/site.ts"), demos = src("src/content/demos.ts"), pg = src("src/content/playground.ts");
if (/approved: false/.test(site)) out.push("NDA cases: at least one metric is not yet approved (approved: false in src/content/site.ts).");
if (/approved: false/.test(demos)) out.push("Decision demos: draft text not yet approved (src/content/demos.ts).");
if (/url: null/.test(site)) out.push("Social links: some profile URLs are empty (src/content/site.ts).");
if (/placeholder: true/.test(pg)) out.push("Playground: placeholder pieces still in use (src/content/playground.ts).");
if (/period: null/.test(pg)) out.push("About timeline: dates missing (src/content/playground.ts).");
if (!existsSync(new URL("../public/images/portrait.jpg", import.meta.url))) out.push("Portrait: add public/images/portrait.jpg.");
if (!existsSync(new URL("../public/cv/christophe-nguyen-cv.pdf", import.meta.url))) out.push("CV: add public/cv/christophe-nguyen-cv.pdf (the download buttons stay hidden until then).");
if (existsSync(new URL("../src/app/colophon", import.meta.url))) out.push("Colophon: “How this site is built” is still in the site; remove it for the final version.");
out.push("Redirects: add every old WordPress URL to next.config.ts.");
out.push("Vercel at launch: NEXT_PUBLIC_ALLOW_INDEXING=true and NEXT_PUBLIC_SITE_URL=https://christophenguyen.com.");
console.log(`\nBefore launch (${out.length}):\n` + out.map((l, i) => ` ${i + 1}. ${l}`).join("\n") + "\n");
