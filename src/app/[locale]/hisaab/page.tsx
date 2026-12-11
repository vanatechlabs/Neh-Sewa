import type { Metadata } from "next";
import { ReceiptText } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { demoHisaab, hisaabEntries } from "@/data/hisaab";
import { HisaabExplorer } from "@/components/hisaab/HisaabExplorer";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { PageBanner } from "@/components/ui/PageBanner";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { withDemo } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/hisaab">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/hisaab", page: "hisaab" });
}

export default async function HisaabPage({ params }: PageProps<"/[locale]/hisaab">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "hisaabPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const entries = withDemo(hisaabEntries, demoHisaab);

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("hisaab") }]}
        art="warm"
      />
      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x">
          {entries.length > 0 ? (
            <HisaabExplorer entries={entries} isDemo={hisaabEntries.length === 0} />
          ) : (
            <div className="grid place-items-center rounded-[28px] border border-dashed border-ink/20 py-24 text-center">
              <ReceiptText aria-hidden="true" className="size-10 text-ink-soft" />
              <p className="mt-4 max-w-sm text-lg text-ink-soft">{t("empty")}</p>
            </div>
          )}
          <Disclaimer className="mt-10 max-w-3xl" />
        </div>
      </section>
      <DonateCTA />
    </>
  );
}
