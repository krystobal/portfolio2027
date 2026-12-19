import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "One system, two conditions, Christophe Nguyen";
export default function Image() { return ogImage("One system, two conditions"); }
