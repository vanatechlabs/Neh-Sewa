import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { legal } from "@/data/legal";
import { LegalDoc } from "@/components/ui/LegalDoc";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/terms", page: "terms" });
}

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "meta" });
  return <LegalDoc doc={legal.terms} title={t("terms.title")} description={t("terms.description")} />;
}
