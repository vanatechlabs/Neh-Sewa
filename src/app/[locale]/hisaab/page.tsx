import type { Metadata } from "next";
import { ReceiptText } from "lucide-react";
import { getTranslations } from "next-intl/server";
import writingPhoto from "@/assets/image/open.webp";
import { demoHisaab, hisaabEntries } from "@/data/hisaab";
import { HisaabExplorer } from "@/components/hisaab/HisaabExplorer";
import { HisaabOverview } from "@/components/hisaab/HisaabOverview";
import { PhotoAir } from "@/components/services/PhotoAir";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { RangoliDots } from "@/components/ui/Motifs";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ValuesBento } from "@/components/ui/ValuesBento";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { withDemo } from "@/lib/utils";

/** Smaller section titles, same as the About page. */
const TITLE = "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]";

export async function generateMetadata({ params }: PageProps<"/[locale]/hisaab">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/hisaab", page: "hisaab" });
}

export default async function HisaabPage({ params }: PageProps<"/[locale]/hisaab">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "hisaabPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const entries = withDemo(hisaabEntries, demoHisaab);

  const isDemo = hisaabEntries.length === 0;
  const hasEntries = entries.length > 0;

  const rules = (["received", "bought", "given", "shown"] as const).map((key) => ({
    key,
    title: t(`${key}Title`),
    text: t(`${key}Text`),
  }));

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("hisaab") }]}
        media={{ src: writingPhoto.src, art: "warm", alt: { en: "", hi: "" } }}
        imgClassName="object-[center_45%]"
        effect={<PhotoAir kind="dust" className="inset-0 size-full" />}
        compact
      />

      {/* Totals so far */}
      {hasEntries && (
        <section className="relative isolate overflow-hidden bg-night py-12 text-ivory md:py-16">
          <RangoliDots className="absolute -top-24 -right-24 -z-10 size-96 text-saffron/10" />
          <div className="container-x">
            <SectionHeading
              eyebrow={t("sumEyebrow")}
              title={t("sumTitle")}
              tone="dark"
              number="01"
              titleClassName={TITLE}
            />
            {isDemo && <DemoBadge className="mt-4" />}
            <HisaabOverview entries={entries} />
          </div>
        </section>
      )}

      {/* Ledger */}
      <section className="bg-ivory py-12 md:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={t("ledgerEyebrow")}
            title={t("ledgerTitle")}
            number={hasEntries ? "02" : "01"}
            titleClassName={TITLE}
          />
          {hasEntries ? (
            <HisaabExplorer entries={entries} isDemo={isDemo} />
          ) : (
            <div className="mt-7 grid place-items-center rounded-3xl border border-dashed border-ink/20 px-6 py-16 text-center md:mt-9">
              <ReceiptText aria-hidden="true" className="size-10 text-saffron-deep" />
              <p className="mt-4 max-w-sm text-lg text-ink-soft">{t("empty")}</p>
            </div>
          )}
        </div>
      </section>

      {/* How the accounts are kept */}
      <section className="bg-ivory pb-12 md:pb-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={t("howEyebrow")}
            title={t("howTitle")}
            number={hasEntries ? "03" : "02"}
            titleClassName={TITLE}
          />
          <ValuesBento values={rules} />
          <Disclaimer className="mt-8 max-w-3xl" />
        </div>
      </section>

      <DonateCTA compact />
    </>
  );
}
