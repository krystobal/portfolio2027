import { ImageResponse } from "next/og";

/**
 * v3.7 · Default share image (1200 × 630) for every page that doesn’t have its own.
 * Shown when the site is shared on LinkedIn, Slack, iMessage, etc.
 * Prefer your own design? Put a 1200 × 630 file named opengraph-image.png in src/app/
 * and delete this file.
 */
export const alt = "Christophe Nguyen, Senior Digital Art Director, Montreal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const RED = "#F4250E"; // brand red
const BG = "#141210";  // matches themeColor in layout.tsx
const FG = "#F3EFE9";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: BG, color: FG }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 4, textTransform: "uppercase", opacity: 0.7 }}>christophenguyen.com</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 700, lineHeight: 1.05 }}>
            Christophe Nguyen<span style={{ color: RED }}>.</span>
          </div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 24, opacity: 0.85 }}>
            Senior Digital Art Director · UI/UX · Design systems
          </div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 12, opacity: 0.6 }}>Healthcare and pharma · Montreal</div>
        </div>
      </div>
    ),
    size,
  );
}
