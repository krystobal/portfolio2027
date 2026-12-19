import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Six panels, one conversation, Christophe Nguyen";
export default function Image() { return ogImage("Six panels, one conversation"); }
