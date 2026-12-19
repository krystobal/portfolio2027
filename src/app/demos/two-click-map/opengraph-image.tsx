import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Two clicks to anything, Christophe Nguyen";
export default function Image() { return ogImage("Two clicks to anything"); }
