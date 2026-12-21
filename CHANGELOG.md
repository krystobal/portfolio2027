# Changelog

## v0.5 — Ink & glass
**Ink in water (from preview A3 · Sumi cloud)**
- Live fluid simulation behind every page: ink sinks slowly and billows, and responds to the cursor and to scrolling.
- Dark theme: white ink on dark. Light theme: dark ink on white. Cursor and accents stay red.
- Section rhythm on the homepage: cloud → clear → cloud → deep → clear → deep. "Deep" sections settle into a strong mid-tone (not a theme inversion). Text contrast is held by a maximum ink density per section.
- Page changes: ink fills the screen, then clears.
- Reduced motion / no WebGL: still, painted ink with the same rhythm.

**Frosted glass**
- NDA cards, header, pop-ups, About text panel, cursor label and Designer's view labels.
- Heavy blur, faint warm sand tint, flat (no shadow), 14 px radius, edge highlight that follows the cursor.
- "Reduce transparency" makes glass solid; high-contrast mode uses system colours.

**Sound**
- Off by default. When on: slow, spa-like ambient chords (no chimes, no beat).
- Interface sounds are quieter and play for mouse interactions only (keyboard and touch stay silent). The hover chime is rare: at most once every 9 s, on about half of eligible hovers.

**Fixes and refinements**
- Buttons lean toward the cursor again (off with reduced motion).
- Header controls are icons only; the name appears as a cursor hover label ("Designer's view", "Sound on", ...).
- Full-width layout up to 2560 px screens, with text kept at a readable measure.
- Copyright year updates itself.
- Playground viewer always fits the screen (image, title and controls), and the cursor stays above it.

## v0.3 / v0.4
- Exact-follow cursor (no spring, no idle drift), removed system-cursor and background-motion options.
- Designer's view: 12 / 8 / 4 columns (desktop / tablet / mobile) with specs.
- Parallax and scroll reveals. Playground: Canvas / Grid / List control, canvas clicks open the viewer.
