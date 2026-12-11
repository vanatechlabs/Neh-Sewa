import { Eczar, Inter, Mukta } from "next/font/google";

/** Latin text: Inter, the same family as the Moksha Voyage admin. Variable font, all weights. */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/**
 * "Sewa" display serif for headings: Eczar, made for both Devanagari and Latin,
 * with a warm, calligraphic Indian feel. Used through the `font-sewa` utility
 * (currently only on the home About heading, as a trial).
 */
export const eczar = Eczar({
  subsets: ["latin", "devanagari"],
  variable: "--font-eczar",
  display: "swap",
});

/** Devanagari text (Inter has no Hindi glyphs). */
export const mukta = Mukta({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-mukta",
  display: "swap",
});
