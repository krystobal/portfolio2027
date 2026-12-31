/**
 * Playground items (PRD §6.4).
 *
 * HOW TO ADD A PIECE (full steps in README.md):
 * 1. Upload the image to public/playground/ (for example public/playground/montreal-fog.jpg).
 * 2. Copy one block inside REAL_PIECES below and fill it in. Pieces appear in the order of this list
 *    (the Canvas view shuffles them on every visit).
 * Real pieces show first, followed by the placeholders. To hide the placeholders, set
 * SHOW_PLACEHOLDERS to false.
 * v2.6: photo descriptions and locations from Christophe's Darkroom texts, reproduced as supplied.
 *
 * Sizes are automatic: the site reads each image’s real proportions when it builds, and every
 * view (Canvas, Grid, viewer) follows them, uncropped. Only set w / h to override.
 */
export type Kind = "Photography" | "Design" | "Code";
export type PlaygroundItem = {
  id: string;
  title: string;
  kind: Kind;
  /** Optional: extra filter categories. The piece also shows under these. */
  also?: Kind[];
  /** Optional: where the photo was taken. Shown next to the type in the viewer. */
  location?: string;
  /** The description shown in the viewer. */
  caption: string;
  placeholder: boolean;
  /** Placeholder colour only (0–360). Any number works for real pieces. */
  hue: number;
  src?: string;
  /** Short, literal description for screen readers (what is in the image). */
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
/** Filter categories, in the order of the pills. Label = what visitors see; slug = the ?filter= address. */
export const CATEGORIES: { id: Kind; label: string; slug: string }[] = [
  { id: "Photography", label: "Photography", slug: "photography" },
  { id: "Design", label: "Design", slug: "design" },
  { id: "Code", label: "Code & Interaction", slug: "code" },
];
export const inCategory = (it: PlaygroundItem, c: Kind) => it.kind === c || !!it.also?.includes(c);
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
    id: "morpion",
    title: "Morpion",
    kind: "Code",
    caption: "Play infinite 5-in-a-row Morpion on vintage graph paper",
    src: "/playground/morpion.png",
    alt: "Morpion game on cream graph paper: hand-drawn red crosses and blue circles, with five circles joined by a winning line, the message “Le Crayonneur wins! · 30 moves” and a Play again button at the top",
    href: "https://morpion.ai.studio/",
    hue: 20,
    placeholder: false,
  },
  {
    id: "resuloom",
    title: "Resuloom",
    kind: "Code",
    caption: "Editorial AI-powered resume builder with curated modern templates, job-post tailoring, real-time ATS optimization scoring, and PDF/DOCX exports.",
    src: "/playground/resuloom.png",
    alt: "Resuloom setup screen on a warm off-white background: the headline “Set up your first resume” above two cards, “Upload an existing resume” and “Start from scratch”, with a three-step progress bar at the top",
    href: "https://resuloom.ai.studio/",
    hue: 20,
    placeholder: false,
  },
  {
    id: "afternoon-run-on-the-frozen-lake",
    title: "Afternoon run on the frozen lake",
    kind: "Photography",
    location: "Quebec, Laurentides",
    caption: "A thrilling point-of-view perspective across a snow-blanketed Laurentian lake, following a team of sled dogs toward a frosted evergreen shoreline.",
    src: "/playground/afternoon-run-on-the-frozen-lake.jpg",
    alt: "Sled dogs pulling across a snow-covered frozen lake toward a forested shore, seen from the sled",
    hue: 20,
    placeholder: false,
  },
  {
    id: "authentic-anghiari",
    title: "Authentic Anghiari",
    kind: "Photography",
    location: "Italy, Tuscany",
    caption: "A vintage red Fiat 500 rests in a sun-warmed cobblestone alley in Anghiari, framed by weathered stone walls, terra-cotta pots, and trailing vines.",
    src: "/playground/authentic-anghiari.jpg",
    alt: "A red vintage Fiat 500 parked in a narrow stone street in Anghiari, Italy, lined with potted plants",
    hue: 20,
    placeholder: false,
  },
  {
    id: "behind-the-scenes",
    title: "Behind the scenes",
    kind: "Photography",
    location: "Montreal, Mount Royal",
    caption: "A candid autumn moment at the Mount Royal Belvedere, where cyclists, travelers, and locals gather amid fall blooms overlooking the city and the St. Lawrence River.",
    src: "/playground/behind-the-scenes.jpg",
    alt: "Crowds at the Mount Royal lookout in Montreal on an autumn afternoon, with the downtown skyline behind",
    hue: 20,
    placeholder: false,
  },
  {
    id: "cloud-fishing",
    title: "Cloud fishing",
    kind: "Photography",
    location: "Quebec, Laurentides",
    caption: "A lone angler stands in quiet stillness on a glass-calm Laurentian lake, casting into the mirror of sunlit clouds and forested hills.",
    src: "/playground/cloud-fishing.jpg",
    alt: "A lone fisherman in a small boat on a still lake that mirrors pink sunset clouds and a forested hill",
    hue: 20,
    placeholder: false,
  },
  {
    id: "fluffy",
    title: "Fluffy",
    kind: "Photography",
    location: "Quebec, Lanaudière",
    caption: "Viewed from above, rolling Lanaudière hills burst into rich copper and gold foliage beside deep evergreens, all beneath soft, drifting clouds.",
    src: "/playground/fluffy.jpg",
    alt: "Aerial view of a forest in full autumn colour, orange treetops among dark evergreens under heavy clouds",
    hue: 20,
    placeholder: false,
  },
  {
    id: "hi-there",
    title: "Hi there",
    kind: "Photography",
    location: "Toronto, CN Tower",
    caption: "Looking straight up through a canyon of dark glass skyscrapers, the CN Tower catches a warm beam of golden light against a moody slate sky.",
    src: "/playground/hi-there.jpg",
    alt: "The CN Tower in Toronto framed between two office towers, lit by warm evening light",
    hue: 20,
    placeholder: false,
  },
  {
    id: "just-a-touch-of-paprika",
    title: "Just a touch of paprika",
    kind: "Photography",
    location: "Quebec, Lanaudière",
    caption: "From high above, a winding lake and evergreen peninsula are speckled with vibrant bursts of autumn orange and red, like paprika dusted over deep forest green.",
    src: "/playground/just-a-touch-of-paprika.jpg",
    alt: "Aerial view of a lake winding through evergreen forest dotted with orange autumn trees",
    hue: 20,
    placeholder: false,
  },
  {
    id: "lakeside",
    title: "Lakeside",
    kind: "Photography",
    location: "Quebec, Lanaudière",
    caption: "Two tiny white sailboats glide across dark, tranquil water past a winding shoreline dotted with cottages, wooden docks, and autumn reds.",
    src: "/playground/lakeside.jpg",
    alt: "Aerial view of a dark, calm lake bordered by bright orange autumn forest, with two small sailboats",
    hue: 20,
    placeholder: false,
  },
  {
    id: "lost-in-osaka",
    title: "Lost in Osaka",
    kind: "Photography",
    location: "Japan, Osaka, Osakasayama-shi",
    caption: "Dusk settles into a narrow Osaka alleyway glowing with red and white paper lanterns, illuminated signs, overhead wires, and parked bicycles.",
    src: "/playground/lost-in-osaka.jpg",
    alt: "A narrow Osaka alley at dusk with glowing paper lanterns, neon signs and parked bicycles",
    hue: 20,
    placeholder: false,
  },
  {
    id: "ma-cabane-au-canada",
    title: "Ma cabane au Canada",
    kind: "Photography",
    location: "Quebec, Eastern Townships",
    caption: "Tucked into a snowy clearing in the Eastern Townships, a small wooden cabin sends a ribbon of chimney smoke into crisp blue winter air. Pure Quebec winter coziness.",
    src: "/playground/ma-cabane-au-canada.jpg",
    alt: "A small wooden cabin with smoke from its chimney at the end of a snowy forest path, in winter sun",
    hue: 20,
    placeholder: false,
  },
  {
    id: "nearing-dusk",
    title: "Nearing dusk",
    kind: "Photography",
    location: "Montreal, Old Port",
    caption: "As evening settles over Montreal's Old Port, La Grande Roue rises behind silhouetted waterfront trees against a blush-and-amber sky, its reflection rippling softly below.",
    src: "/playground/nearing-dusk.jpg",
    alt: "The Montreal Observation Wheel at the Old Port at sunset, reflected in the still water of the basin",
    hue: 20,
    placeholder: false,
  },
  {
    id: "proudly-italian",
    title: "Proudly Italian",
    kind: "Photography",
    location: "Montreal, Little Italy",
    caption: "A lineup of classic vintage Fiat 500s—led by a glowing amber coupe—parked along a bustling street in Montreal's Little Italy.",
    src: "/playground/proudly-italian.jpg",
    alt: "A red and an orange vintage Fiat 500 parked on a sunny street in Montreal’s Little Italy",
    hue: 20,
    placeholder: false,
  },
  {
    id: "shiny-and-chrome",
    title: "Shiny and chrome",
    kind: "Photography",
    location: "Montreal, Insectarium",
    caption: "An intimate macro study of a metallic emerald-and-obsidian beetle resting on textured bark against a soft sage backdrop.",
    src: "/playground/shiny-and-chrome.jpg",
    alt: "Close-up of a glossy beetle perched on the end of a dark branch, against a soft teal background",
    hue: 20,
    placeholder: false,
  },
  {
    id: "spring-time",
    title: "Spring time",
    kind: "Photography",
    location: "Montreal, Botanical Garden & Olympic Stadium",
    caption: "A burst of orange, crimson, and violet tulips in full bloom, anchored by the unmistakable white inclined tower of Montreal's Olympic Stadium against a crisp blue sky.",
    src: "/playground/spring-time.jpg",
    alt: "Orange and purple tulips in front of the leaning tower of Montreal’s Olympic Stadium under a clear blue sky",
    hue: 20,
    placeholder: false,
  },
  {
    id: "standing-tall",
    title: "Standing tall",
    kind: "Photography",
    location: "Japan, Itsukushima Shrine",
    caption: "The vermilion Great Torii of Itsukushima Shrine rises serenely from calm sea water, backed by misty green mountains and a soft, diffused sky. Timeless, balanced, and meditative.",
    src: "/playground/standing-tall.jpg",
    alt: "The great torii gate of Itsukushima Shrine in Miyajima standing in the sea under a cloudy sky",
    hue: 20,
    placeholder: false,
  },
  {
    id: "that-famous-skyline",
    title: "That famous skyline",
    kind: "Photography",
    location: "Toronto, Harbour",
    caption: "Two small water taxis cut across rippled harbour water in front of Toronto's iconic skyline and the CN Tower beneath a vast, brooding sky.",
    src: "/playground/that-famous-skyline.jpg",
    alt: "The Toronto skyline and CN Tower seen across Lake Ontario on an overcast day, with two small boats",
    hue: 20,
    placeholder: false,
  },
  {
    id: "the-last-bit-of-warmth",
    title: "The last bit of warmth",
    kind: "Photography",
    location: "Montreal, Mount Royal",
    caption: "Autumn peaks around Beaver Lake on Mount Royal, where visitors linger on the grass beneath blazing orange and gold foliage and a soft peach sky.",
    src: "/playground/the-last-bit-of-warmth.jpg",
    alt: "People sitting on the grass around Beaver Lake on Mount Royal, surrounded by autumn trees under a glowing sky",
    hue: 20,
    placeholder: false,
  },
  {
    id: "morning-mist",
    title: "Morning mist",
    kind: "Photography",
    location: "Quebec, Lanaudière",
    caption: "Thick morning fog drifts over a rocky Lanaudière shoreline, softening the reflection of fiery autumn maples and deep evergreens in dark, still water.",
    src: "/playground/morning-mist.jpg",
    alt: "A still pond reflecting a hillside of red, orange and yellow autumn trees half hidden in fog",
    hue: 20,
    placeholder: false,
  },
  {
    id: "mount-royal-set-ablaze",
    title: "Mount Royal set ablaze",
    kind: "Photography",
    location: "Montreal, Port",
    caption: "Industrial grit meets golden-hour drama: rows of shipping containers and the green steel span of the Jacques Cartier Bridge lead the eye toward downtown Montreal and Mount Royal, silhouetted against a fiery sunset sky.",
    src: "/playground/mount-royal-set-ablaze.jpg",
    alt: "Aerial view of Montreal at sunset, with the Jacques Cartier Bridge, rail yards and Mount Royal on the horizon",
    hue: 20,
    placeholder: false,
  },
  {
    id: "narnian-perspective",
    title: "Narnian perspective",
    kind: "Photography",
    location: "Montreal, Mount Royal",
    caption: "Framed between two weathered stone pillars at the Mount Royal lookout, vibrant red sumac leaves give way to the Montreal skyline under a cool teal sky.",
    src: "/playground/narnian-perspective.jpg",
    alt: "Downtown Montreal and bright red sumac leaves framed through a gap in a stone balustrade on Mount Royal",
    hue: 20,
    placeholder: false,
  },
];
const SHOW_PLACEHOLDERS = false;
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
