import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { legal } from "@/data/legal";
import { LegalDoc } from "@/components/ui/LegalDoc";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/privacy", page: "privacy" });
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "meta" });
  return <LegalDoc doc={legal.privacy} title={t("privacy.title")} description={t("privacy.description")} />;
}
