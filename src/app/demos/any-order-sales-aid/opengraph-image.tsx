import { ogImage, ogSize } from "@/lib/og";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Follow the doctor, not the deck, Christophe Nguyen";
export default function Image() { return ogImage("Follow the doctor, not the deck"); }
