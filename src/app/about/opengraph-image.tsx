import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "About Christophe Nguyen, Christophe Nguyen";
export default function Image() { return ogImage("About Christophe Nguyen"); }
