import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { staticRoutes } from "@/data/nav";
import { services } from "@/data/services";
import { getContent } from "@/lib/content";
import { absoluteUrl, languageAlternates, localizedPath } from "@/lib/seo";

/** One entry per language, each listing the other. A date is given only when it is really known. */
function entries(path: string, lastModified?: string): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(languageAlternates(path)).map(([lang, url]) => [lang, absoluteUrl(url)]),
  );
  return routing.locales.map((locale) => ({
    url: absoluteUrl(localizedPath(locale, path)),
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { blog } = await getContent();
  return [
    ...staticRoutes.flatMap((path) => entries(path)),
    ...services.flatMap((s) => entries(`/services/${s.slug}`)),
    ...blog.flatMap((post) => entries(`/blog/${post.slug}`, post.date)),
  ];
}
