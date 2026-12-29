import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { site } from "@/data/site";

export type PageKey =
  | "home"
  | "about"
  | "services"
  | "donate"
  | "gallery"
  | "stories"
  | "volunteer"
  | "hisaab"
  | "blog"
  | "contact"
  | "privacy"
  | "terms"
  | "refund";

export function localizedPath(locale: string, path: string): string {
  return `/${locale}${path === "/" ? "" : path}`;
}

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[`${locale}-IN`] = localizedPath(locale, path);
  }
  languages["x-default"] = localizedPath(routing.defaultLocale, path);
  return languages;
}

/** Links the structured data of every page to the one Organization in the layout. */
export const ORGANIZATION_ID = absoluteUrl("/#organization");

interface PageMetaInput {
  locale: string;
  path: string;
  page?: PageKey;
  title?: string;
  description?: string;
  type?: "website" | "article";
  publishedTime?: string;
  /** Photo for link previews; without one the logo card is used. */
  image?: string;
}

export async function pageMetadata({
  locale,
  path,
  page,
  title,
  description,
  type = "website",
  publishedTime,
  image,
}: PageMetaInput): Promise<Metadata> {
  const t = await getTranslations({ locale: locale as "en" | "hi", namespace: "meta" });
  const resolvedTitle = title ?? (page ? t(`${page}.title`) : t("siteName"));
  const resolvedDescription = description ?? (page ? t(`${page}.description`) : t("description"));
  const isHome = page === "home";
  const previews = image
    ? [{ url: image, alt: resolvedTitle }]
    : [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: t("siteName") }];

  return {
    title: isHome ? { absolute: resolvedTitle } : resolvedTitle,
    description: resolvedDescription,
    alternates: {
      canonical: localizedPath(locale, path),
      languages: languageAlternates(path),
    },
    openGraph: {
      type,
      siteName: t("siteName"),
      locale: locale === "hi" ? "hi_IN" : "en_IN",
      alternateLocale: locale === "hi" ? ["en_IN"] : ["hi_IN"],
      url: localizedPath(locale, path),
      title: isHome ? resolvedTitle : `${resolvedTitle} | ${t("siteName")}`,
      description: resolvedDescription,
      ...(publishedTime ? { publishedTime } : {}),
      images: previews,
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      images: previews,
    },
  };
}
