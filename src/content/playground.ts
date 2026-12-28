/**
 * Playground items (PRD §6.4).
 *
 * HOW TO ADD A PIECE (full steps in README.md):
 * 1. Upload the image to public/playground/ (for example public/playground/montreal-fog.jpg).
 * 2. Copy the example block inside REAL_PIECES below, remove the // in front of each line,
 *    and fill it in. Pieces appear in the order of this list.
 * v2.2: real pieces show first, followed by the placeholders. To hide the placeholders later,
 *    set SHOW_PLACEHOLDERS to false.
 *
 * Sizes are automatic: the site reads each image’s real proportions when it builds, and every
 * view (Canvas, Grid, viewer) follows them, uncropped. Only set w / h to override.
 */
export type PlaygroundItem = {
  id: string;
  title: string;
  kind: "Photography" | "Design" | "Code";
  caption: string;
  placeholder: boolean;
  /** Placeholder colour only (0–360). Any number works for real pieces. */
  hue: number;
  src?: string;
  alt?: string;
  /** Optional: a live link (apps, sites). Shows an “Open” button in the viewer. */
  href?: string;
  /** Optional override of the proportions (e.g. w: 3, h: 4 = portrait). Leave out for real images. */
  w?: number;
  h?: number;
  /** Filled in automatically from the image file at build time. Don’t type these. */
  width?: number;
  height?: number;
};
/** Width ÷ height used by every view: override (w/h) → real image size → 4:5. */
export const ratioOf = (it: PlaygroundItem) =>
  it.w && it.h ? it.w / it.h : it.width && it.height ? it.width / it.height : 4 / 5;
const REAL_PIECES: PlaygroundItem[] = [
  {
    id: "hypotatic",
    title: "Hypotatic",
    kind: "Code",
    caption: "Friendly bets and challenges",
    src: "/playground/hypotatic.png",
    alt: "Hypotatic home screen: a potato mascot holding a banknote above the headline “Friendly bets, no account or hassle”, with buttons to create a group or join with a link or code",
    href: "https://hypotatic.ai.studio/",
    hue: 20,
    placeholder: false,
  },
  // {
  //   id: "montreal-fog",                       // unique, lowercase, no spaces
  //   title: "Montreal fog",
  //   kind: "Photography",                      // "Photography", "Design" or "Code"
  //   caption: "Old Port at dawn, Fujifilm X100V.",
  //   src: "/playground/montreal-fog.jpg",      // the file you uploaded, without “public”
  //   alt: "The Old Port of Montreal disappearing into morning fog",
  //   hue: 20,
  //   placeholder: false,
  // },
];
const SHOW_PLACEHOLDERS = true;
const kinds: PlaygroundItem["kind"][] = ["Photography", "Design", "Code"];
const PLACEHOLDERS: PlaygroundItem[] = Array.from({ length: 14 }, (_, i) => {
  const kind = kinds[i % 3];
  return {
    id: `item-${i + 1}`,
    title: `${kind} piece ${String(i + 1).padStart(2, "0")}`,
    kind,
    caption: "Placeholder. Replace with the real piece and a short caption.",
    placeholder: true,
    hue: [18, 32, 8, 40, 24][i % 5],
    w: [3, 2, 2, 3, 2, 4, 2][i % 7],
    h: [4, 3, 2, 3, 4, 3, 3][i % 7],
  };
});
export const PLAYGROUND: PlaygroundItem[] = SHOW_PLACEHOLDERS ? [...REAL_PIECES, ...PLACEHOLDERS] : REAL_PIECES;
/**
 * About timeline (PRD §6.3), from “Christophe_Nguyen_CV_2026_Optimized_EN”.
 * Oldest first; Ogilvy closes the path. Education is intentionally left out.
 * v1.0: entries start with a verb (approved copy review), except Ogilvy (kept as is).
 * ⚑ The Grey / TANK role reads “2023–Present” on the CV; shown as 2023–2026 for the launch.
 */
export const TIMELINE: { place: string; role: string; detail: string; period: string | null }[] = [
  {
    place: "Belgium and Canada",
    role: "Graphic, web, motion and 3D",
    detail: "Worked across graphic design, web, VFX compositing and 3D animation, for clients including Just For Laughs and Smartbox Canada.",
    period: "2007–2012",
  },
  {
    place: "Image & Communication, Liège",
    role: "Web and Graphic Designer",
    detail: "Created visual identities, WordPress websites, print campaigns and photography, including digital and print campaigns for Browning International and Winchester.",
    period: "2013–2019",
  },
  {
    place: "TANK Worldwide, Montreal",
    role: "Senior Web and Graphic Designer",
    detail: "Led brand design for international pharmaceutical brands, turning dense content for patients and healthcare professionals into clear, well-structured materials.",
    period: "2019–2022",
  },
  {
    place: "TANK Worldwide, Montreal",
    role: "Lead Digital Designer and UI/UX Designer",
    detail: "Built shared design systems across multiple brands and trained 12+ designers in Figma.",
    period: "2022–2023",
  },
  {
    place: "Grey / TANK Worldwide, Montreal",
    role: "Art Director and UI/UX Designer",
    detail: "Led art direction and UI design for international pharmaceutical and healthcare brands, and defined the digital design quality standards across Grey and TANK Worldwide.",
    period: "2023–2026",
  },
  {
    place: "Ogilvy, Montreal",
    role: "Senior Digital Art Director",
    detail: "Leading digital projects for international pharmaceutical and healthcare brands.",
    period: "2027",
  },
];
