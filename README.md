# christophenguyen.com — v0.8

Custom Next.js portfolio, hosted on Vercel. Every change is made **in the browser on GitHub**:
GitHub saves it, Vercel rebuilds automatically, and the site updates 1–2 minutes later.

- Repository: https://github.com/krystobal/portfolio2027
- Staging: https://portfolio2027-orpin.vercel.app/
- Keep Vercel's Framework Preset on **Next.js**.

---

## 1. Editing a file in the browser

1. Open the repository on GitHub and click through the folders to the file (for example `src` → `content` → `site.ts`).
2. Click the **pencil icon** (Edit this file) at the top right of the file.
3. Make the change. Keep every comma, quote mark and bracket in place — they matter.
4. Click **Commit changes…**, write a short description (for example `Add vaccine case study`), keep **Commit directly to the main branch**, then **Commit changes**.
5. Wait 1–2 minutes, then open the site and hard-refresh (Ctrl/Cmd + Shift + R).

**If something breaks:** Vercel keeps the previous version online when a build fails, so the live site is never broken.
In Vercel → your project → **Deployments**, a failed build shows in red; click it to see the line at fault.
To undo a change on GitHub, open the file → **History** → pick the previous version → copy its text back.

## 2. Uploading images or files

1. On GitHub, open the destination folder (for example `public` → `playground`).
   If the folder doesn't exist yet: **Add file → Create new file**, type `public/playground/.keep`, commit — the folder now exists.
2. **Add file → Upload files**, drag the images in, **Commit changes**.
3. Use lowercase file names without spaces or accents: `montreal-fog.jpg`, not `Montréal Fog.JPG`.
   Export images at about 2400 px on the long side, JPG quality ~80 (or WebP).

Uploading a file with the same name in the same folder **replaces** it. That's also how you install a new version of the site (see §7).

## 3. Adding a case study (Work section)

File: `src/content/site.ts`, list `NDA_CASES`. Cases appear in the order of the list.

1. Copy one complete block, from its `{` to its `},`, and paste it where the new case should appear.
2. Edit the copy:

```ts
  {
    id: "dermatology",                 // unique, lowercase, no spaces
    category: "Dermatology brand",     // small caps line at the top of the card
    metric: "3×",                      // the big number
    metricText: "faster access to dosing information",
    kind: "Result",                    // "Result" (an outcome) or "Scope" (size of the work)
    deliverable: "Website for healthcare professionals",
    description: "One or two sentences on what you made and the decision behind it.",
    approved: true,                    // false = still waiting for client approval
  },
```

- Only publish a metric you can stand behind; keep `approved: false` until it's confirmed (`npm run prelaunch` lists those).
- `demo: "/demos/…"` adds a “Try the demo” button, but only works for an existing demo page; leave it out otherwise.
- The work intro says “Here are six examples” — update that sentence (`WORK.intro`, same file) if the count changes.

## 4. Adding Playground pieces

1. Upload the images to `public/playground/` (see §2). **JPG, PNG, WebP or GIF.**
   iPhone HEIC and AVIF files aren't measured automatically — export those as JPG.
2. Open `src/content/playground.ts`. Inside `REAL_PIECES` there is a commented example. Copy it, remove the `//` at the start of each line, and fill it in:

```ts
  {
    id: "montreal-fog",
    title: "Montreal fog",
    kind: "Photography",                 // "Photography", "Design" or "Code"
    caption: "Old Port at dawn, Fujifilm X100V.",
    src: "/playground/montreal-fog.jpg", // the uploaded file, without “public”
    alt: "The Old Port of Montreal disappearing into morning fog",
    hue: 20,
    placeholder: false,
  },
```

3. Commit. As soon as one real piece exists, all placeholders disappear. Aim for 12–20 pieces.

**Sizes are automatic.** When the site builds, it reads each image's real width and height (camera rotation
included), and every view follows those proportions, uncropped: the Canvas tiles, the Grid (masonry) and the
enlarged viewer. Portrait, landscape, square and panoramas all work. You don't need to type any size.
To force a different shape, add `w: 3, h: 4,` (any ratio) to the piece.

`alt` describes the image for people who can't see it: say what's in the picture, in one sentence.

## 5. Other common edits

| What | Where |
|---|---|
| Any text on the homepage | `src/content/site.ts` (HERO, SERVICES, WORK, ABOUT, BRANDS, CONTACT) |
| About timeline (“Path so far”) | `src/content/playground.ts`, list `TIMELINE` (oldest first) |
| Social links | `src/content/site.ts`, list `SOCIAL` (`url: null` hides one) |
| Earlier projects | `src/content/site.ts`, list `ARCHIVE` + images in `public/images/archive/` |
| CV | upload `public/cv/christophe-nguyen-cv.pdf` — the download buttons appear automatically |
| Portrait | upload `public/images/portrait.jpg` |

## 6. Design and motion settings

- Design system (colours, grid, glass): `src/app/globals.css`
- v0.6+ additions (headline motion, warmth, deep tone, sheets, timeline line, Playground proportions, socials): `src/app/v06.css`
- Ink engine: `src/lib/ink.ts` — settings at the top (`CFG`, `RED` for the rare red drop, `RED_CAP` for its strength)
- Ink level per section: `data-ink="clear | cloud | deep"` on each section.
  The deep mid-tone is painted by the section itself (`v06.css`, “deep tone”), so it always sits flush with its border.
- “Path so far” line: `src/components/PathProgress.tsx`. It runs from the first bullet to the last, starts filling when
  the first bullet passes 70 % of the screen, and is complete before “Let's connect” slides over the timeline.
- Overlapping sections: the `data-sheet` attribute.
  Homepage (`src/app/page.tsx`): on Work and About. About page (`src/app/about/page.tsx`): on the story and “Path so far” sections. Every page: on Let's connect (`src/components/Contact.tsx`).
  A sheet slides over the section just before it. **To switch the effect off**, delete `data-sheet` from those places — everything else keeps working.

## 7. Installing a new version I send you

1. Unzip the folder.
2. On GitHub, open the repository's **main page** → **Add file → Upload files**.
3. Drag in the **contents** of the unzipped folder (the `src` folder and `README.md`), not the folder itself. GitHub keeps the sub-folders and replaces files with the same name.
4. **Commit changes**. Vercel rebuilds in 1–2 minutes.

## 8. At launch only

In Vercel → Settings → Environment Variables (Production):
`NEXT_PUBLIC_ALLOW_INDEXING=true` and `NEXT_PUBLIC_SITE_URL=https://christophenguyen.com`.
“How this site is built” (`src/app/colophon`) is temporary — remove it for the final version.
