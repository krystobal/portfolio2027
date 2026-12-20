# Changelog

## v0.3.0 (December 2026)

**Cursor**
- The red triangle now follows the mouse exactly: no spring, no lag, and it never moves on its own when idle.
- Hover labels kept. Removed the magnetic “lean” on buttons.
- The cursor now shows inside pop-ups (Playground viewer, walkthrough form).

**Designer’s view**
- Real layout grid and overlay: 4 columns on mobile, 8 on tablet (640 px+), 12 on desktop (1024 px+).
- New live specs, measured from the page: heading level, type size/line height/weight/tracking,
  colour token + hex + contrast ratio, component dimensions, spacing redlines, breakpoint badge.

**Sound**
- Background hum removed. Short click/hover sounds kept. Sound is on by default and the visitor’s choice is remembered.
  (Browsers stay silent until the first click or key press; that is a browser rule.)

**Settings removed**
- “System cursor” and “Background motion” settings removed. Touch screens, reduced motion and
  Windows high contrast still switch the effects off automatically.

**Scroll effects (new)**
- Hero layers separate, metric cards rise in sequence and numbers grow, section titles drift,
  the portrait moves slower than its frame, “Let’s connect” grows into place. All off with reduced motion.

**Playground**
- Canvas: clicking a piece opens it (dragging still pans).
- View control is now a Canvas / Grid / List switch that always shows the current view.
- Touch screens start in Grid so the canvas can’t trap page scrolling.

**Unchanged for now**
- “How this site is built” (/colophon) stays for the moment; it will be removed for the final version
  (`npm run prelaunch` reminds you).
