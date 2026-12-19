import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Playground, Christophe Nguyen";
export default function Image() { return ogImage("Playground"); }
