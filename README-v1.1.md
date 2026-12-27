# Portfolio v1.1: changed files

Copy everything into the repository root and overwrite matching files. The folder structure matches the repo.

- public/images/portrait.jpg: your portrait. The file must have this exact name and location, or the build will fail with a clear error.
- src/components/Portrait.tsx: warm duotone and grain treatment, colour on hover, 36rem size cap
- src/components/Journey.tsx: real coastline map (GSHHS) with the Brussels → Montreal great-circle route
- src/components/Contact.tsx: "Get in touch" button with no envelope icon
- src/content/site.ts, src/app/page.tsx, src/app/about/page.tsx: new homepage teaser (H2) and About intro
- src/app/v06.css: portrait and map styles. The old line-only journey styles were removed.

GitHub in the browser: Add file > Upload files, then drag in the contents of this folder (public and src), and commit. Vercel redeploys automatically.
