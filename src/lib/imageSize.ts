// Server-side only (reads files at build time). Used by src/app/playground/page.tsx.
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads an image’s real width and height at build time (no extra package).
 * Supports JPEG, PNG, WebP and GIF. JPEG camera rotation (EXIF orientation 5–8) is applied,
 * so a portrait photo shot on a phone is measured as portrait.
 * Returns null for anything it can’t read (the piece then falls back to its w / h, or 4:5).
 */
export function imageSize(publicPath: string): { width: number; height: number } | null {
  let b: Buffer;
  try { b = readFileSync(join(process.cwd(), "public", publicPath.replace(/^\//, ""))); } catch { return null; }
  try {
    // PNG
    if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
    // GIF
    if (b.toString("ascii", 0, 3) === "GIF") return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
    // WebP
    if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
      const kind = b.toString("ascii", 12, 16);
      if (kind === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
      if (kind === "VP8L") { const n = b.readUInt32LE(21); return { width: (n & 0x3fff) + 1, height: ((n >> 14) & 0x3fff) + 1 }; }
      if (kind === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    }
    // JPEG
    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2, orientation = 1;
      while (i < b.length - 9) {
        if (b[i] !== 0xff) { i++; continue; }
        const marker = b[i + 1], len = b.readUInt16BE(i + 2);
        if (marker === 0xe1 && b.toString("ascii", i + 4, i + 8) === "Exif") orientation = exifOrientation(b, i + 10) ?? 1;
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          const height = b.readUInt16BE(i + 5), width = b.readUInt16BE(i + 7);
          return orientation >= 5 ? { width: height, height: width } : { width, height };
        }
        i += 2 + len;
      }
    }
  } catch { /* unreadable: fall through */ }
  return null;
}

function exifOrientation(b: Buffer, tiff: number): number | null {
  const le = b.toString("ascii", tiff, tiff + 2) === "II";
  const u16 = (o: number) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o));
  const u32 = (o: number) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
  const ifd = tiff + u32(tiff + 4), n = u16(ifd);
  for (let k = 0; k < n; k++) { const e = ifd + 2 + k * 12; if (u16(e) === 0x0112) return u16(e + 8); }
  return null;
}
