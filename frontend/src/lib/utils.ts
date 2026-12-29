import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import type { ArtKey, CauseId, CauseTone, L } from "@/types";
import { site } from "@/data/site";

// Teach tailwind-merge our custom type scale, otherwise `text-display` would be
// mistaken for a colour and dropped when merged with `text-ink`.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["hero", "display", "title", "body", "eyebrow"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const isDev = process.env.NODE_ENV === "development";

/** Pick the active language from a bilingual value. */
export function tx(value: L, locale: string): string {
  return locale === "hi" ? value.hi : value.en;
}

/** Real items if there are any; labelled demo items only while developing. */
export function withDemo<T>(real: T[], demo: T[]): T[] {
  if (real.length > 0) return real;
  return isDev ? demo : [];
}

export function intlLocale(locale: string): string {
  return locale === "hi" ? "hi-IN" : "en-IN";
}

/** ₹1,23,456 style formatting. */
export function formatINR(amount: number, locale: string): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 0 }).format(value);
}

/** Dates are stored as "YYYY-MM-DD" and formatted at noon IST so they never shift a day. */
export function formatDate(
  iso: string,
  locale: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" },
): string {
  const date = new Date(`${iso}T12:00:00+05:30`);
  return new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "Asia/Kolkata", ...options }).format(date);
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function artSrc(key: ArtKey): string {
  return `/images/placeholders/${key}.svg`;
}

export const causeTone: Record<CauseId, CauseTone> = {
  ann: "saffron",
  vastra: "maroon",
  gau: "leaf",
};

export const causeSlug: Record<CauseId, "ann-daan" | "kapda-daan" | "gau-sewa"> = {
  ann: "ann-daan",
  vastra: "kapda-daan",
  gau: "gau-sewa",
};

/** Background + text classes for each tone. All pass WCAG AA. */
export const toneClasses: Record<CauseTone, { bg: string; text: string; soft: string; ring: string }> = {
  saffron: { bg: "bg-saffron", text: "text-night", soft: "bg-saffron/12", ring: "ring-saffron" },
  maroon: { bg: "bg-maroon", text: "text-ivory", soft: "bg-maroon/10", ring: "ring-maroon" },
  leaf: { bg: "bg-leaf", text: "text-ivory", soft: "bg-leaf/12", ring: "ring-leaf" },
};

export function whatsappUrl(message: string): string | null {
  if (site.owner.phoneDigits.length < 10) return null;
  return `https://wa.me/${site.owner.phoneDigits}?text=${encodeURIComponent(message)}`;
}

export function telUrl(): string | null {
  if (site.owner.phoneDigits.length < 10) return null;
  return `tel:+${site.owner.phoneDigits}`;
}

/** UPI deep link (NPCI format). Amount in rupees, two decimals. */
export function upiUrl(amount: number, note: string): string | null {
  if (!site.upi.id.includes("@") || !site.upi.payeeName) return null;
  const params = new URLSearchParams({
    pa: site.upi.id,
    pn: site.upi.payeeName,
    am: amount.toFixed(2),
    cu: "INR",
    tn: note.slice(0, 50),
  });
  return `upi://pay?${params.toString().replace(/\+/g, "%20")}`;
}

/** UPI link to the payee with no amount, for a general "scan to give" QR. */
export function upiPayUrl(): string | null {
  if (!site.upi.id.includes("@") || !site.upi.payeeName) return null;
  const params = new URLSearchParams({ pa: site.upi.id, pn: site.upi.payeeName, cu: "INR" });
  return `upi://pay?${params.toString().replace(/\+/g, "%20")}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}
