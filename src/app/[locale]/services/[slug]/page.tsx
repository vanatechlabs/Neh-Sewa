import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { getService, services } from "@/data/services";
import { ServiceStoryPage } from "@/components/services/ServiceStoryPage";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { tx } from "@/lib/utils";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => services.map((s) => ({ locale, slug: s.slug })));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({
    locale,
    path: `/services/${slug}`,
    title: tx(service.title, locale),
    description: tx(service.intro, locale),
  });
}

export default async function ServiceDetailPage({ params }: PageProps<"/[locale]/services/[slug]">) {
  const locale = await initLocale(params);
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return <ServiceStoryPage service={service} locale={locale} />;
}
