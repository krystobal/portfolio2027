# Changelog

## v0.4.0 (December 2026)
- **Button lean is back**: buttons and header icons lean up to 6 px toward the cursor and ease back when it leaves. Off with reduced motion.
- **Designer’s view**: the grid icon stays icon-only; its name, “Designer’s view”, appears as the cursor’s hover label (and is announced to screen readers).
- **Sound off by default**, choice remembered. Turning it on starts spa-style ambient music generated live in the browser
  (slow warm pad chords and soft chimes in D major pentatonic, long reverb, no beat), fading in over 3 s; it pauses when the tab is hidden.
  Interface sounds re-voiced to match: soft chime (hover), wooden tap (click), breath (page change), two-note chime (on/off).
- **Full width**: layouts now span the screen. Running text keeps a readable line length (~65–75 characters);
  type, margins and spacing scale up to 2560 px screens, then stop growing. NDA cards show 3 per row from 1280 px.
- **Copyright year updates itself** in the visitor’s browser (no redeploy needed on 1 January).
- Logo re-traced from the original logo_CN_2024.png.

## v0.3.0
- Exact-follow cursor (no spring, no idle drift), cursor visible inside pop-ups.
- Designer’s view: 4 / 8 / 12-column grid, live specs (type, colour + contrast, component sizes, redlines, breakpoint).
- Background hum removed; system-cursor and background-motion settings removed (automatic fallbacks kept).
- Scroll effects: hero layers, metric cards, drifting titles, portrait parallax, “Let’s connect”.
- Playground: canvas click opens pieces; Canvas / Grid / List switch.
