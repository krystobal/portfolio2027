import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "How this site is built, Christophe Nguyen";
export default function Image() { return ogImage("How this site is built"); }
