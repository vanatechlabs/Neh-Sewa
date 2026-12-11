import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { legal } from "@/data/legal";
import { LegalDoc } from "@/components/ui/LegalDoc";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/refund">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/refund", page: "refund" });
}

export default async function RefundPage({ params }: PageProps<"/[locale]/refund">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "meta" });
  return <LegalDoc doc={legal.refund} title={t("refund.title")} description={t("refund.description")} />;
}
