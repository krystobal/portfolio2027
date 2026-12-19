/**
 * Playground items (PRD §6.4). ⚑ No assets supplied yet: every item below is a PLACEHOLDER.
 * Replace with real pieces (target 12–20). For a real piece add `src` (image in /public/playground)
 * and `alt`, and set placeholder: false.
 */
export type PlaygroundItem = {
  id: string;
  title: string;
  kind: "Photography" | "Design" | "Code";
  caption: string;
  placeholder: boolean;
  hue: number;
  w: number;
  h: number;
  src?: string;
  alt?: string;
};

const kinds: PlaygroundItem["kind"][] = ["Photography", "Design", "Code"];
export const PLAYGROUND: PlaygroundItem[] = Array.from({ length: 14 }, (_, i) => {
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

/**
 * About timeline (PRD §6.3). ⚑ Waiting for the final CV: no dates are invented.
 * Only facts stated in the copydeck are used. Add `period` and more roles from the CV.
 */
export const TIMELINE: { place: string; role: string; detail: string; period: string | null }[] = [
  { place: "Liège, Belgium", role: "Graphic design, web and 3D", detail: "Where the path started.", period: null },
  { place: "Montreal", role: "Art Director, UI/UX and design systems", detail: "Brands taken from concept to production, for more than 15 years in total.", period: null },
  { place: "Ogilvy, Montreal", role: "Senior Art Director", detail: "Leading digital projects for international pharmaceutical and healthcare brands.", period: null },
];
