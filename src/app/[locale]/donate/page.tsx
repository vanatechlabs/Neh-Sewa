import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { donateFaqs } from "@/data/faqs";
import { DonationForm } from "@/components/forms/DonationForm";
import { Accordion } from "@/components/ui/Accordion";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { tx } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/donate">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/donate", page: "donate" });
}

export default async function DonatePage({ params }: PageProps<"/[locale]/donate">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "donatePage" });
  const tc = await getTranslations({ locale, namespace: "common" });

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tc("donate") }]}
        art="vastra"
        compact
      >
        <Disclaimer tone="dark" indiaOnly className="mt-8 max-w-2xl" />
      </PageBanner>

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x">
          <DonationForm />
        </div>
      </section>

      <section className="border-t border-ink/10 bg-sand/50 py-20 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <SectionHeading className="lg:col-span-4" eyebrow={tc("faqTitle")} title={t("faqTitle")} />
          <div className="lg:col-span-7 lg:col-start-6">
            <Accordion
              items={donateFaqs.map((faq, i) => ({
                id: `d-${i}`,
                title: tx(faq.q, locale),
                content: tx(faq.a, locale),
              }))}
            />
          </div>
        </div>
      </section>
    </>
  );
}
