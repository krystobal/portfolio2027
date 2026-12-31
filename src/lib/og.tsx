import { ImageResponse } from "next/og";
import { LOGO_PATHS } from "@/content/logo";

export const ogSize = { width: 1200, height: 630 };

/** Branded Open Graph image (PRD §10): warm charcoal, logo, page title, red signal. */
export function ogImage(title: string, kicker = "Christophe Nguyen · Senior Digital Art Director") {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#141210", color: "#f3efe9", position: "relative" }}>
        <div style={{ position: "absolute", left: -200, top: 220, width: 700, height: 700, borderRadius: 700, background: "radial-gradient(circle, rgba(244,37,14,.45), rgba(244,37,14,0) 68%)", display: "flex" }} />
        <svg width="96" height="83" viewBox="0 0 641 554">
          <path d={LOGO_PATHS.chev} fill="#f3efe9" />
          <path d={LOGO_PATHS.bar} fill="#f3efe9" />
          <path d={LOGO_PATHS.rb} fill="#f3efe9" />
          <path d={LOGO_PATHS.tri} fill="#F4250E" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 30, color: "#a89c8e", display: "flex" }}>{kicker}</div>
          <div style={{ fontSize: title.length > 40 ? 72 : 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1, maxWidth: 1000, display: "flex" }}>{title}</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
