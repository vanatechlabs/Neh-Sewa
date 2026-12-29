export type Locale = "en" | "hi";

/** A piece of content written in both languages. */
export type L = { en: string; hi: string };

export type CauseId = "ann" | "vastra" | "gau";
export type CauseFilter = CauseId | "all";
export type CauseTone = "saffron" | "maroon" | "leaf";

/** Decorative placeholder art shipped in /public/images/placeholders. */
export type ArtKey = "ann" | "vastra" | "gau" | "warm" | "night";

export type IconName =
  "bowl" | "wheat" | "blanket" | "shirt" | "socks" | "coat" | "grass" | "shield" | "heart" | "stethoscope";

export interface Media {
  /** Path inside /public, e.g. "/images/hero/vastra.jpg". Leave empty to use placeholder art. */
  src?: string;
  /** Background video, e.g. "/videos/hero-vastra.mp4". */
  video?: string;
  alt: L;
  art: ArtKey;
  /** Tailwind object-position class: the part of the photo to keep in view. */
  focus?: string;
}

export interface HeroSlide {
  /** A cause, or "intro" for the opening video slide. */
  id: CauseId | "intro";
  /** Show only the media, no heading/text/buttons (e.g. the opening video). */
  textless?: boolean;
  /** Seconds before moving on (defaults to 6). Match a video's length. */
  duration?: number;
  media: Media;
  eyebrow: L;
  title: L;
  text: L;
  href: string;
}

export interface Faq {
  q: L;
  a: L;
}

export interface PriceLine {
  name: L;
  unit: L;
  price: number;
}

export interface Service {
  slug: "ann-daan" | "kapda-daan" | "gau-sewa";
  cause: CauseId;
  tone: CauseTone;
  title: L;
  short: L;
  intro: L;
  problem: L;
  approach: L[];
  moneyGoes: L[];
  media: Media;
  photos: Media[];
  faqs: Faq[];
}

export interface DonationItem {
  id: string;
  cause: CauseId;
  name: L;
  unit: L;
  price: number;
  icon: IconName;
  /** One short line about the item (shown on the Home page cards). */
  blurb?: L;
}

export interface GalleryItem {
  id: string;
  cause: CauseId;
  type: "image" | "video";
  src: string;
  /** For videos: poster image. */
  poster?: string;
  width: number;
  height: number;
  alt: L;
  caption: L;
  date?: string;
  demo?: boolean;
}

export interface WorkItem {
  id: string;
  cause: CauseId;
  date: string;
  place: L;
  title: L;
  media: Media;
  demo?: boolean;
}

export type HelperRole = "volunteer" | "donor" | "receiver" | "partner";

export interface Helper {
  id: string;
  name: L;
  role: HelperRole;
  city: L;
  quote: L;
  /** Path to an mp4 in /public/videos. */
  video?: string;
  poster: Media;
  /** WebVTT caption files per language. */
  captions?: Partial<Record<Locale, string>>;
  /** Must be true: written permission from the person shown. */
  consent: true;
  demo?: boolean;
}

export type BlogBlock =
  | { type: "p"; text: L }
  | { type: "h2"; text: L }
  | { type: "ul"; items: L[] }
  | { type: "quote"; text: L }
  | { type: "tip"; text: L };

export interface BlogPost {
  slug: string;
  date: string;
  readMinutes: number;
  category: L;
  author: L;
  title: L;
  excerpt: L;
  cover: Media;
  /** The article in each language. */
  doc: { en: RichNode; hi: RichNode };
}

/** One part of an article, in the shape the admin's editor saves. */
export interface RichNode {
  type: string;
  text?: string;
  attrs?: Record<string, string | number>;
  marks?: { type: string; attrs?: { href: string } }[];
  content?: RichNode[];
}

export type ImpactKey = "meals" | "blankets" | "clothes" | "cowDays";

export interface HisaabEntry {
  id: string;
  /** ISO date, e.g. "2026-12-04" */
  date: string;
  kind: "in" | "out";
  cause: CauseId | "general";
  title: L;
  amount: number;
  /** For spending: how many items this bought, e.g. 40 blankets. */
  quantity?: number;
  impact?: ImpactKey;
  /** Link to the bill photo/PDF, e.g. "/bills/2026-12-04-blankets.jpg" */
  billUrl?: string;
  demo?: boolean;
}

export interface NavItem {
  key: "home" | "about" | "seva" | "gallery" | "stories" | "volunteer" | "hisaab" | "blog" | "contact";
  href:
    "/" | "/about" | "/services" | "/gallery" | "/stories" | "/volunteer" | "/hisaab" | "/blog" | "/contact";
}

export interface LegalNavItem {
  key: "privacy" | "terms" | "refund";
  href: "/privacy" | "/terms" | "/refund";
}

export type ApiResult =
  | { ok: true }
  | {
      ok: false;
      error: "validation" | "rate_limited" | "file" | "spam" | "server";
      fields?: Record<string, string>;
      whatsapp?: string;
    };
