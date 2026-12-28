/**
 * Playground items (PRD §6.4).
 *
 * HOW TO ADD A PIECE (full steps in README.md):
 * 1. Upload the image to public/playground/ (for example public/playground/montreal-fog.jpg).
 * 2. Copy one block inside REAL_PIECES below and fill it in. Pieces appear in the order of this list.
 * Real pieces show first, followed by the placeholders. To hide the placeholders, set
 * SHOW_PLACEHOLDERS to false.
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
  {
    id: "afternoon-run-on-the-frozen-lake",
    title: "Afternoon run on the frozen lake",
    kind: "Photography",
    caption: "Afternoon run on the frozen lake",
    src: "/playground/afternoon-run-on-the-frozen-lake.jpg",
    alt: "Sled dogs pulling across a snow-covered frozen lake toward a forested shore, seen from the sled",
    hue: 20,
    placeholder: false,
  },
  {
    id: "authentic-anghiari",
    title: "Authentic Anghiari",
    kind: "Photography",
    caption: "Authentic Anghiari",
    src: "/playground/authentic-anghiari.jpg",
    alt: "A red vintage Fiat 500 parked in a narrow stone street in Anghiari, Italy, lined with potted plants",
    hue: 20,
    placeholder: false,
  },
  {
    id: "behind-the-scenes",
    title: "Behind the scenes",
    kind: "Photography",
    caption: "Behind the scenes",
    src: "/playground/behind-the-scenes.jpg",
    alt: "Crowds at the Mount Royal lookout in Montreal on an autumn afternoon, with the downtown skyline behind",
    hue: 20,
    placeholder: false,
  },
  {
    id: "cloud-fishing",
    title: "Cloud fishing",
    kind: "Photography",
    caption: "Cloud fishing",
    src: "/playground/cloud-fishing.jpg",
    alt: "A lone fisherman in a small boat on a still lake that mirrors pink sunset clouds and a forested hill",
    hue: 20,
    placeholder: false,
  },
  {
    id: "fluffy",
    title: "Fluffy",
    kind: "Photography",
    caption: "Fluffy",
    src: "/playground/fluffy.jpg",
    alt: "Aerial view of a forest in full autumn colour, orange treetops among dark evergreens under heavy clouds",
    hue: 20,
    placeholder: false,
  },
  {
    id: "hi-there",
    title: "Hi there",
    kind: "Photography",
    caption: "Hi there",
    src: "/playground/hi-there.jpg",
    alt: "The CN Tower in Toronto framed between two office towers, lit by warm evening light",
    hue: 20,
    placeholder: false,
  },
  {
    id: "just-a-touch-of-paprika",
    title: "Just a touch of paprika",
    kind: "Photography",
    caption: "Just a touch of paprika",
    src: "/playground/just-a-touch-of-paprika.jpg",
    alt: "Aerial view of a lake winding through evergreen forest dotted with orange autumn trees",
    hue: 20,
    placeholder: false,
  },
  {
    id: "lakeside",
    title: "Lakeside",
    kind: "Photography",
    caption: "Lakeside",
    src: "/playground/lakeside.jpg",
    alt: "Aerial view of a dark, calm lake bordered by bright orange autumn forest, with two small sailboats",
    hue: 20,
    placeholder: false,
  },
  {
    id: "lost-in-osaka",
    title: "Lost in Osaka",
    kind: "Photography",
    caption: "Lost in Osaka",
    src: "/playground/lost-in-osaka.jpg",
    alt: "A narrow Osaka alley at dusk with glowing paper lanterns, neon signs and parked bicycles",
    hue: 20,
    placeholder: false,
  },
  {
    id: "ma-cabane-au-canada",
    title: "Ma cabane au Canada",
    kind: "Photography",
    caption: "Ma cabane au Canada",
    src: "/playground/ma-cabane-au-canada.jpg",
    alt: "A small wooden cabin with smoke from its chimney at the end of a snowy forest path, in winter sun",
    hue: 20,
    placeholder: false,
  },
  {
    id: "nearing-dusk",
    title: "Nearing dusk",
    kind: "Photography",
    caption: "Nearing dusk",
    src: "/playground/nearing-dusk.jpg",
    alt: "The Montreal Observation Wheel at the Old Port at sunset, reflected in the still water of the basin",
    hue: 20,
    placeholder: false,
  },
  {
    id: "proudly-italian",
    title: "Proudly Italian",
    kind: "Photography",
    caption: "Proudly Italian",
    src: "/playground/proudly-italian.jpg",
    alt: "A red and an orange vintage Fiat 500 parked on a sunny street in Montreal’s Little Italy",
    hue: 20,
    placeholder: false,
  },
  {
    id: "shiny-and-chrome",
    title: "Shiny and chrome",
    kind: "Photography",
    caption: "Shiny and chrome",
    src: "/playground/shiny-and-chrome.jpg",
    alt: "Close-up of a glossy beetle perched on the end of a dark branch, against a soft teal background",
    hue: 20,
    placeholder: false,
  },
  {
    id: "spring-time",
    title: "Spring time",
    kind: "Photography",
    caption: "Spring time",
    src: "/playground/spring-time.jpg",
    alt: "Orange and purple tulips in front of the leaning tower of Montreal’s Olympic Stadium under a clear blue sky",
    hue: 20,
    placeholder: false,
  },
  {
    id: "standing-tall",
    title: "Standing tall",
    kind: "Photography",
    caption: "Standing tall",
    src: "/playground/standing-tall.jpg",
    alt: "The great torii gate of Itsukushima Shrine in Miyajima standing in the sea under a cloudy sky",
    hue: 20,
    placeholder: false,
  },
  {
    id: "that-famous-skyline",
    title: "That famous skyline",
    kind: "Photography",
    caption: "That famous skyline",
    src: "/playground/that-famous-skyline.jpg",
    alt: "The Toronto skyline and CN Tower seen across Lake Ontario on an overcast day, with two small boats",
    hue: 20,
    placeholder: false,
  },
  {
    id: "the-last-bit-of-warmth",
    title: "The last bit of warmth",
    kind: "Photography",
    caption: "The last bit of warmth",
    src: "/playground/the-last-bit-of-warmth.jpg",
    alt: "People sitting on the grass around Beaver Lake on Mount Royal, surrounded by autumn trees under a glowing sky",
    hue: 20,
    placeholder: false,
  },
  {
    id: "morning-mist",
    title: "Morning mist",
    kind: "Photography",
    caption: "Morning mist",
    src: "/playground/morning-mist.jpg",
    alt: "A still pond reflecting a hillside of red, orange and yellow autumn trees half hidden in fog",
    hue: 20,
    placeholder: false,
  },
  {
    id: "mount-royal-set-ablaze",
    title: "Mount Royal set ablaze",
    kind: "Photography",
    caption: "Mount Royal set ablaze",
    src: "/playground/mount-royal-set-ablaze.jpg",
    alt: "Aerial view of Montreal at sunset, with the Jacques Cartier Bridge, rail yards and Mount Royal on the horizon",
    hue: 20,
    placeholder: false,
  },
  {
    id: "narnian-perspective",
    title: "Narnian perspective",
    kind: "Photography",
    caption: "Narnian perspective",
    src: "/playground/narnian-perspective.jpg",
    alt: "Downtown Montreal and bright red sumac leaves framed through a gap in a stone balustrade on Mount Royal",
    hue: 20,
    placeholder: false,
  },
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
  { place: "Belgium and Canada", role: "Graphic, web, motion and 3D", detail: "Worked across graphic design, web, VFX compositing and 3D animation, for clients including Just For Laughs and Smartbox Canada.", period: "2007–2012" },
  { place: "Image & Communication, Liège", role: "Web and Graphic Designer", detail: "Created visual identities, WordPress websites, print campaigns and photography, including digital and print campaigns for Browning International and Winchester.", period: "2013–2019" },
  { place: "TANK Worldwide, Montreal", role: "Senior Web and Graphic Designer", detail: "Led brand design for international pharmaceutical brands, turning dense content for patients and healthcare professionals into clear, well-structured materials.", period: "2019–2022" },
  { place: "TANK Worldwide, Montreal", role: "Lead Digital Designer and UI/UX Designer", detail: "Built shared design systems across multiple brands and trained 12+ designers in Figma.", period: "2022–2023" },
  { place: "Grey / TANK Worldwide, Montreal", role: "Art Director and UI/UX Designer", detail: "Led art direction and UI design for international pharmaceutical and healthcare brands, and defined the digital design quality standards across Grey and TANK Worldwide.", period: "2023–2026" },
  { place: "Ogilvy, Montreal", role: "Senior Digital Art Director", detail: "Leading digital projects for international pharmaceutical and healthcare brands.", period: "2027" },
];
