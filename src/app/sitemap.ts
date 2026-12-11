import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { blogs } from "@/data/blogs";
import { staticRoutes } from "@/data/nav";
import { services } from "@/data/services";
import { absoluteUrl, localizedPath } from "@/lib/seo";

function entry(path: string, priority: number, lastModified?: string): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) languages[`${locale}-IN`] = absoluteUrl(localizedPath(locale, path));
  return {
    url: absoluteUrl(localizedPath(routing.defaultLocale, path)),
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    changeFrequency: path === "/hisaab" || path === "/" ? "weekly" : "monthly",
    priority,
    alternates: { languages },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticRoutes.map((path) => entry(path, path === "/" ? 1 : path === "/donate" ? 0.9 : 0.7)),
    ...services.map((s) => entry(`/services/${s.slug}`, 0.8)),
    ...blogs.map((post) => entry(`/blog/${post.slug}`, 0.6, post.date)),
  ];
}
