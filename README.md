# christophenguyen.com — portfolio site (v0.2, preview)

**New here? Open `START-HERE.html`** (double-click it). It walks you through putting this
site online at a free `….vercel.app` preview address with GitHub and Vercel, step by step,
and explains how to install each new version.

---

## Status

- Built from PRD v0.1, refined in conversation with Copilot.
- **Preview mode is on by default:** search engines are asked not to index the site (robots.txt,
  `noindex` meta tag and `X-Robots-Tag` header), canonical links use the Vercel address, and a small
  "Preview · not indexed" label is shown. Launch mode is switched on with two Vercel settings (see
  START-HERE, part 8).
- `npm run prelaunch` lists the 20 items to settle before launch.

## For developers

Next.js 16.5 (App Router) · React 19 · TypeScript · plain CSS (cascade layers + tokens) · no CMS.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run prelaunch    # launch checklist
```

Environment variables (all optional; see `.env.example`):

| Variable | When | Effect |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | launch | Canonical address. Unset → Vercel production URL → localhost |
| `NEXT_PUBLIC_ALLOW_INDEXING` | launch | `true` removes every preview protection |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | optional | Cookie-free analytics |
| `RESEND_API_KEY`, `WALKTHROUGH_FROM`, `WALKTHROUGH_TO` | optional | Walkthrough form sends email |

### Where to edit

| What | File |
|---|---|
| Homepage copy (copydeck v4, IDs in comments), social URLs | `src/content/site.ts` |
| Demo texts (drafts to approve), Designer's view notes | `src/content/demos.ts` |
| Playground items, About timeline | `src/content/playground.ts` |
| Colours, type, motion tokens | `src/app/globals.css` |
| Old-URL redirects | `next.config.ts` |
| CV, portrait, archive images | `public/cv/`, `public/images/` |

### Architecture

```
src/app/            routes (static) + api/walkthrough (form → email)
src/components/     SignalCursor, BackgroundField (WebGL), PageTransitions, DesignerView,
                    HeaderTools, WalkthroughHost/Dialog, Playground, demos/*
src/lib/            prefs (theme/settings), sound, announce, track, seo, og
scripts/            prelaunch-check.mjs
```

### Deviations from the PRD

| PRD | Built | Why |
|---|---|---|
| OGL | Raw WebGL (~3 KB) | One shader doesn't need a library |
| motion.dev | No animation library | WAAPI + View Transitions + CSS |
| CSS Modules | Global CSS in layers | One token system for UI and Designer's view |
| Wipe 420/480 ms, 70 ms stagger | 320/360 ms, 50 ms | PRD numbers exceeded its 900 ms cap |
| Fade-in reveals | Motion only | Fading text fails AA mid-animation |
| JS ≤ 130 KB | ~158 KB gzip | ~140 KB is the React + Next.js runtime |
| Licensed sound | Synthesized placeholder | Sound source still open |
| Easter egg | Not built | Still open |

### Verification (sandbox, 15 Dec 2026)

| Check | Result |
|---|---|
| `next build` + strict TypeScript | Pass |
| Playwright interaction suite | 36/36 |
| axe-core WCAG 2.2 AA, 11 routes × 2 themes × 2 widths | 0 violations (44 scans) |
| Horizontal overflow at 1440/390/320 px | None |
| Preview mode (robots, meta, header, canonical = vercel.app) | Verified |
| Launch mode (index allowed, canonical = christophenguyen.com, no label) | Verified |

Not verified: Lighthouse on real hardware, WebGL rendering on a real GPU, screen readers, real devices,
actual email sending.
