import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Christophe Nguyen, Senior Art Director: making the complex clear, consistent and on-brand";
export default function Image() { return ogImage("Making the complex clear, consistent and on-brand.", "Christophe Nguyen · Senior Art Director, Montreal"); }
