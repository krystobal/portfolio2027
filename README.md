# christophenguyen.com — v0.5

Custom Next.js portfolio. See CHANGELOG.md for what changed.

## Update your staging site (GitHub → Vercel)
1. Unzip this folder.
2. Open your local copy of the GitHub repository (the folder that contains the hidden `.git` folder).
3. If you added your own files (portrait, CV, images in `public/`), copy them somewhere safe first.
   Then delete everything in the repository folder **except** the `.git` folder, copy in all the files from this ZIP, and put your own files back in `public/`.
4. In GitHub Desktop: write a summary such as `v0.5 ink and glass`, click **Commit to main**, then **Push origin**.
5. Vercel rebuilds automatically (about 1–2 minutes). Open https://portfolio2027-orpin.vercel.app/ and hard-refresh (Ctrl/Cmd + Shift + R).

Keep Vercel's Framework Preset on **Next.js**. Nothing else needs to change in Vercel.

## Run locally (optional)
```
npm install
npm run dev        # http://localhost:3000
npm run prelaunch  # list what's left before going live
```

## Where things live
- Text and case data: `src/content/`
- Ink engine and its settings (`CFG` at the top): `src/lib/ink.ts`
- Sound: `src/lib/sound.ts`
- Design system (colours, grid, glass, motion): `src/app/globals.css`
- Section ink level: the `data-ink="clear | cloud | deep"` attribute on each section

## At launch only
Set in Vercel → Settings → Environment Variables (Production):
`NEXT_PUBLIC_ALLOW_INDEXING=true` and `NEXT_PUBLIC_SITE_URL=https://christophenguyen.com`.
"How this site is built" (`src/app/colophon`) is temporary — remove it for the final version.
