/** Small icon set drawn on a 24 px grid. Decorative: buttons carry their own names. */
const p = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, focusable: false };
export const IconSound = ({ on }: { on: boolean }) => (
  <svg {...p}><path d="M11 5 6 9H2v6h4l5 4V5z" />{on ? (<><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></>) : (<><path d="m16 9 6 6" /><path d="m22 9-6 6" /></>)}</svg>
);
export const IconSun = () => (<svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
export const IconMoon = () => (<svg {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>);
export const IconGrid = () => (<svg {...p}><path d="M4 3v18M9.3 3v18M14.7 3v18M20 3v18" /><path d="M2 8h20" strokeDasharray="2 2" /></svg>);
export const IconSettings = () => (<svg {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>);
export const IconMenu = () => (<svg {...p}><path d="M4 8h16M4 16h16" /></svg>);
export const IconClose = () => (<svg {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconArrow = () => (<svg {...p} className="arrow"><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconDownload = () => (<svg {...p}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>);
export const IconCopy = () => (<svg {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>);
