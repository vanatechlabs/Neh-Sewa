import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getService, services } from "@/data/services";
import { serviceStories } from "@/components/services/stories";
import { ServiceStoryPage } from "@/components/services/ServiceStoryPage";
import { initLocale, toLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => services.map((s) => ({ locale, slug: s.slug })));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  const t = await getTranslations({ locale: toLocale(locale), namespace: "meta" });
  return pageMetadata({
    locale,
    path: `/services/${slug}`,
    title: t(`service.${service.slug}.title`),
    description: t(`service.${service.slug}.description`),
    image: serviceStories[service.slug].hero.src,
  });
}

export default async function ServiceDetailPage({ params }: PageProps<"/[locale]/services/[slug]">) {
  const locale = await initLocale(params);
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return <ServiceStoryPage service={service} locale={locale} />;
}
