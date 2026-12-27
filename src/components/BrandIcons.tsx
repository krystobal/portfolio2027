/**
 * Brand icon set (v1.0), drawn from the CN logo’s geometry: heavy rounded strokes, chamfered corners,
 * and the red triangle placed where the meaning is. Forward-pointing wherever possible.
 * 48-unit grid. Line = currentColor (follows the theme); triangle = the signal red.
 * Decorative: always paired with a visible label, so hidden from screen readers.
 */
export type IconName =
  | "artDirection"
  | "uiDesign"
  | "uxDesign"
  | "designSystems"
  | "oncology"
  | "haematology"
  | "vaccine"
  | "psychiatry"
  | "digestive"
  | "respiratory"
  | "write"
  | "cv";

const ICONS: Record<IconName, { d: string[]; t: string; tw: number; rot?: string }> = {
  artDirection: { d: ["M6 15V8.5A2.5 2.5 0 0 1 8.5 6H15M33 6h6.5A2.5 2.5 0 0 1 42 8.5V15M42 33v6.5a2.5 2.5 0 0 1-2.5 2.5H33M15 42H8.5A2.5 2.5 0 0 1 6 39.5V33"], t: "M29.80 24.00 L19.30 30.06 L19.30 17.94Z", tw: 2.4 },
  uiDesign: { d: ["M6 10.5A2.5 2.5 0 0 1 8.5 8H35l7 7v22.5a2.5 2.5 0 0 1-2.5 2.5h-31A2.5 2.5 0 0 1 6 37.5z", "M13 18h14M13 25h8"], t: "M37.00 31.00 L29.50 35.33 L29.50 26.67Z", tw: 2.4 },
  uxDesign: { d: ["M8 38h10V24h12V12h6", "M8 38h.01"], t: "M46.00 12.00 L37.00 17.20 L37.00 6.80Z", tw: 2.4 },
  designSystems: { d: ["M8.5 6h10A2.5 2.5 0 0 1 21 8.5v10a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 6 18.5v-10A2.5 2.5 0 0 1 8.5 6z", "M29.5 6h10A2.5 2.5 0 0 1 42 8.5v10a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 27 18.5v-10A2.5 2.5 0 0 1 29.5 6z", "M8.5 27h10a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 6 39.5v-10A2.5 2.5 0 0 1 8.5 27z"], t: "M42.00 34.50 L31.50 40.56 L31.50 28.44Z", tw: 2.4 },
  oncology: { d: ["M12 44 L27.6 21.6 C31.4 16.4 31.4 11.6 28.9 8.6 a6.2 6.2 0 0 0-9.8 0 C16.6 11.6 16.6 16.4 20.4 21.6 L36 44"], t: "M24 33.4 L20.4 39.2 L27.6 39.2Z", tw: 2.2 },
  haematology: { d: ["M24 5c7 9.5 13 16.5 13 24a13 13 0 0 1-26 0c0-7.5 6-14.5 13-24z"], t: "M24.00 36.50 L18.37 26.75 L29.63 26.75Z", tw: 2.4 },
  vaccine: { d: ["M13 18.5h21v11H13zM34 24h12M19 18.5v4.5M24.5 18.5v4.5M9 14v20M5 24h4"], t: "M5.80 24.00 L-0.50 27.64 L-0.50 20.36Z", tw: 2.4, rot: "rotate(-45 24 24)" },
  psychiatry: { d: ["M30 42v-6h4.5a3.5 3.5 0 0 0 3.5-3.5V27l4-1.6-4-7.4C36.5 11 31 6 23.5 6 14.5 6 8 12.5 8 21c0 5.5 2.6 9.8 6.5 12.4V42"], t: "M17.00 21.00 L25.25 16.24 L25.25 25.76Z", tw: 2.4 },
  digestive: { d: ["M30 4v6", "M30 10C28.8 19 24.6 24.4 19.4 26 15.2 27.3 13.2 30.6 14 34 15.6 38.8 20.6 41.2 27 41.2 35.8 41.2 42 34.8 42 25.6 42 16.4 37 10 30 10z", "M14 34c-2.4 1-3.5 2.8-3.5 5.2"], t: "M10.50 47.20 L7.38 41.80 L13.62 41.80Z", tw: 2.4 },
  respiratory: { d: ["M24 14v6M24 20l-5 3.5M24 20l5 3.5", "M17 16C10.5 17.5 6 25 6 34.5 6 40 8.4 43 12.5 43c3.8 0 5.5-2.8 5.5-7.6V23", "M31 16c6.5 1.5 11 9 11 18.5C42 40 39.6 43 35.5 43c-3.8 0-5.5-2.8-5.5-7.6V23"], t: "M24.00 12.80 L18.98 4.10 L29.02 4.10Z", tw: 2.4 },
  write: { d: ["M8 9h32a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z", "M6 11l18 15 18-15"], t: "M16.5 15 L31.5 15 L24 21.2Z", tw: 2.2 },
  cv: { d: ["M10 8.5A2.5 2.5 0 0 1 12.5 6H29l9 9v24.5a2.5 2.5 0 0 1-2.5 2.5h-23A2.5 2.5 0 0 1 10 39.5z", "M24 14v8"], t: "M24.00 34.50 L17.94 24.00 L30.06 24.00Z", tw: 2.4 },
};

/** Case category → icon. */
export const CASE_ICON: Record<string, IconName> = {
  oncology: "oncology", haematology: "haematology", vaccine: "vaccine",
  psychiatry: "psychiatry", digestive: "digestive", respiratory: "respiratory",
};
/** Services title → icon. */
export const SERVICE_ICON: Record<string, IconName> = {
  "Art Direction": "artDirection", "UI Design": "uiDesign", "UX Design": "uxDesign", "Design Systems": "designSystems",
};

export function Icon({ name, size = 24, className = "bicon" }: { name: IconName; size?: number | string; className?: string }) {
  const i = ICONS[name];
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <g transform={i.rot}>
        <g fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
          {i.d.map((d, n) => <path key={n} d={d} />)}
        </g>
        <path className="bicon-tri" d={i.t} fill="var(--signal)" stroke="var(--signal)" strokeWidth={i.tw} strokeLinejoin="round" />
      </g>
    </svg>
  );
}
