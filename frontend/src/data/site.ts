import type { L } from "@/types";

/**
 * ─────────────────────────────────────────────────────────────
 *  EDIT THIS FILE FIRST.
 *  Every field marked TODO must hold real details before you go live.
 *  Empty fields are hidden in production and shown as marked
 *  placeholders while you run `npm run dev`.
 * ─────────────────────────────────────────────────────────────
 */
export const site = {
  /** The live address. On Vercel it falls back to the project's production domain. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  name: { en: "Neh Sewa", hi: "नेह सेवा" } satisfies L,

  /** The person who runs Neh Sewa. Shown in the footer, About and Contact pages. */
  owner: {
    // TODO: your full name as people know you
    name: { en: "", hi: "" } satisfies L,
    // TODO: your city
    city: { en: "", hi: "" } satisfies L,
    // Phone as it is displayed
    phoneDisplay: "+91 98772 21267",
    // Same number, digits only with country code (also used for WhatsApp links)
    phoneDigits: "919877221267",
    // TODO: an email you check (optional)
    email: "",
    // TODO: a short note in your own words. Keep it true.
    note: {
      en: "I started Neh Sewa to make small acts of care simple and honest. Whatever you send is spent on food, warm clothes or care for cows, and the bills are shown in the Hisaab.",
      hi: "नेह सेवा मैंने इसलिए शुरू की ताकि छोटी-छोटी मदद आसान और ईमानदार रहे। आप जो भेजते हैं, वह खाने, गरम कपड़ों या गायों की देखभाल पर खर्च होता है, और हर बिल हिसाब में दिखाया जाता है।",
    } satisfies L,
    // TODO: path to your photo in /public, e.g. "/images/founder.jpg" (optional)
    photo: "",
  },

  /** UPI details shown on the Donate page. Must be an Indian bank account. */
  upi: {
    // TODO: your UPI ID, e.g. "yourname@okaxis"
    id: "",
    // TODO: the account holder's name exactly as the bank shows it to payers
    payeeName: "",
  },

  /** Social links. Leave empty to hide. */
  social: {
    instagram: "",
    youtube: "",
    facebook: "",
  },

  /** Optional Google Maps embed URL for the Contact page (Share → Embed a map → copy the src). */
  mapEmbedUrl: "",
} as const;

export const hasPhone = site.owner.phoneDigits.length >= 10;
export const hasUpi = site.upi.id.includes("@") && site.upi.payeeName.length > 1;
export const hasOwnerName = site.owner.name.en.length > 0;
