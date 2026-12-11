import { Cinzel, Inter, Mukta, Roboto, Roboto_Condensed } from "next/font/google";

/** Latin text: Inter, the same family as the Moksha Voyage admin. Variable font, all weights. */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Footer type, matching the footer design: Roboto text, Roboto Condensed headings, Cinzel wordmark. */
export const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
  display: "swap",
  preload: false,
});
export const robotoCondensed = Roboto_Condensed({
  subsets: ["latin"],
  variable: "--font-roboto-condensed",
  display: "swap",
  preload: false,
});
export const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-cinzel",
  display: "swap",
  preload: false,
});

/** Devanagari text (Inter has no Hindi glyphs). */
export const mukta = Mukta({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-mukta",
  display: "swap",
});
