# christophenguyen.com — v0.4

Custom Next.js portfolio. Hosted on Vercel (Framework Preset: **Next.js**).

## Edit content
| What | File |
|---|---|
| Homepage, About, NDA cases, brands, contact | `src/content/site.ts` |
| Demo texts + Designer’s view “Why” notes | `src/content/demos.ts` |
| Playground pieces + About timeline | `src/content/playground.ts` |
| Spa music and interface sounds | `src/lib/sound.ts` |
| Portrait | `public/images/portrait.jpg` |
| CV (download buttons appear once it exists) | `public/cv/christophe-nguyen-cv.pdf` |

## Commands (optional, only if you run it on your computer)
```
npm install
npm run dev        # http://localhost:3000
npm run build
npm run prelaunch  # what’s left before launch
```

## Preview vs launch
Preview (default): not indexed by search engines, uses the vercel.app address.
Launch: in Vercel → Settings → Environment Variables set
`NEXT_PUBLIC_ALLOW_INDEXING=true` and `NEXT_PUBLIC_SITE_URL=https://christophenguyen.com`, then redeploy.

## Before the final version
- Remove “How this site is built”: delete `src/app/colophon/`, its link in `src/components/Footer.tsx`, and `/colophon` in `src/app/sitemap.ts`.
