import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Earlier projects, Christophe Nguyen";
export default function Image() { return ogImage("Earlier projects"); }
