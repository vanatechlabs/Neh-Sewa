import type { LegalNavItem, NavItem } from "@/types";

export const mainNav: NavItem[] = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "seva", href: "/services" },
  { key: "gallery", href: "/gallery" },
  { key: "stories", href: "/stories" },
  { key: "volunteer", href: "/volunteer" },
  { key: "hisaab", href: "/hisaab" },
  { key: "blog", href: "/blog" },
  { key: "contact", href: "/contact" },
];

export const legalNav: LegalNavItem[] = [
  { key: "privacy", href: "/privacy" },
  { key: "terms", href: "/terms" },
  { key: "refund", href: "/refund" },
];

/** Every static route, used for the sitemap. */
export const staticRoutes = [
  "/",
  "/about",
  "/services",
  "/donate",
  "/gallery",
  "/stories",
  "/volunteer",
  "/hisaab",
  "/blog",
  "/contact",
  "/privacy",
  "/terms",
  "/refund",
] as const;
