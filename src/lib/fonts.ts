import { Inter, Mukta } from "next/font/google";

/** Latin text: Inter, the same family as the Moksha Voyage admin. Variable font, all weights. */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Devanagari text (Inter has no Hindi glyphs). */
export const mukta = Mukta({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-mukta",
  display: "swap",
});
