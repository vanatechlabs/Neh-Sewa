import type { CauseId, DonationItem } from "@/types";

/**
 * Items people can give, with the price of ONE unit in rupees.
 * EDIT these prices to your real local costs before going live.
 * They are used on the Home page cards, service pages and the Donate form.
 */
export const donationItems: DonationItem[] = [
  // ── Ann Daan
  {
    id: "meal",
    cause: "ann",
    icon: "bowl",
    price: 50,
    name: { en: "Hot meal", hi: "गरम भोजन" },
    unit: { en: "per plate", hi: "प्रति थाली" },
    blurb: { en: "A fresh, simple hot meal", hi: "ताज़ा, सादा गरम भोजन" },
  },
  {
    id: "ration-kit",
    cause: "ann",
    icon: "wheat",
    price: 750,
    name: { en: "Dry ration kit", hi: "सूखा राशन किट" },
    unit: { en: "per family", hi: "प्रति परिवार" },
    blurb: { en: "Staples for a family, in one kit", hi: "एक परिवार के लिए ज़रूरी राशन, एक किट में" },
  },
  {
    id: "aata",
    cause: "ann",
    icon: "wheat",
    price: 350,
    name: { en: "Aata (wheat flour)", hi: "आटा" },
    unit: { en: "per 10 kg bag", hi: "प्रति 10 किलो थैला" },
    blurb: { en: "Wheat flour for a family's rotis", hi: "परिवार की रोटियों के लिए गेहूँ का आटा" },
  },
  // ── Kapda Daan
  {
    id: "blanket",
    cause: "vastra",
    icon: "blanket",
    price: 400,
    name: { en: "Warm blanket", hi: "गरम कंबल" },
    unit: { en: "each", hi: "प्रति कंबल" },
    blurb: { en: "A new, warm blanket for cold nights", hi: "ठंडी रातों के लिए नया, गरम कंबल" },
  },
  {
    id: "sweater",
    cause: "vastra",
    icon: "shirt",
    price: 350,
    name: { en: "Sweater", hi: "स्वेटर" },
    unit: { en: "each", hi: "प्रति स्वेटर" },
  },
  {
    id: "coat",
    cause: "vastra",
    icon: "coat",
    price: 700,
    name: { en: "Coat or jacket", hi: "कोट या जैकेट" },
    unit: { en: "each", hi: "प्रति नग" },
  },
  {
    id: "socks",
    cause: "vastra",
    icon: "socks",
    price: 120,
    name: { en: "Socks and cap set", hi: "मोज़े और टोपी का सेट" },
    unit: { en: "per set", hi: "प्रति सेट" },
    blurb: { en: "Woollen cap and warm socks", hi: "ऊनी टोपी और गरम मोज़े" },
  },
  // ── Gau Sewa
  {
    id: "fodder",
    cause: "gau",
    icon: "grass",
    price: 150,
    name: { en: "Green fodder", hi: "हरा चारा" },
    unit: { en: "one cow, one day", hi: "एक गाय, एक दिन" },
    blurb: { en: "Fresh green fodder for a day", hi: "एक दिन का ताज़ा हरा चारा" },
  },
  {
    id: "gunny-cover",
    cause: "gau",
    icon: "shield",
    price: 200,
    name: { en: "Gunny-bag cover", hi: "बोरी का गरम कवर" },
    unit: { en: "each", hi: "प्रति कवर" },
    blurb: { en: "Stitched cover for cold nights", hi: "ठंडी रातों के लिए सिला हुआ कवर" },
  },
  {
    id: "care",
    cause: "gau",
    icon: "stethoscope",
    price: 300,
    name: { en: "Care and first aid", hi: "देखभाल और प्राथमिक इलाज" },
    unit: { en: "per visit", hi: "प्रति विज़िट" },
  },
];

export const MIN_AMOUNT = 10;
/** Most UPI apps allow up to ₹1,00,000 per payment. */
export const MAX_AMOUNT = 100000;
export const MAX_QTY = 500;

export const quickAmounts = [251, 501, 1100, 2100, 5100];

export function itemsForCause(cause: CauseId): DonationItem[] {
  return donationItems.filter((item) => item.cause === cause);
}

export function getItem(id: string): DonationItem | undefined {
  return donationItems.find((item) => item.id === id);
}

/** Cards shown on the Home page "Donate" section. */
/** Home page "Give an item": the first four are the tall cards, the rest the wide cards below. */
export const featuredItemIds = ["meal", "blanket", "fodder", "socks", "aata", "ration-kit", "gunny-cover"];
