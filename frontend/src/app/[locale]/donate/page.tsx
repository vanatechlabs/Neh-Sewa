import type { Metadata } from "next";
import { BarChart3, Check, Star } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import heroPhoto from "@/assets/banner/donate.webp";
import { donateFaqs } from "@/data/faqs";
import { summarise } from "@/data/hisaab";
import { DonationForm } from "@/components/forms/DonationForm";
import { Accordion } from "@/components/ui/Accordion";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { getContent } from "@/lib/content";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { formatINR, intlLocale, tx } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/donate">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/donate", page: "donate" });
}

export default async function DonatePage({ params }: PageProps<"/[locale]/donate">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "donatePage" });
  const tc = await getTranslations({ locale, namespace: "common" });

  // Live numbers come only from the Hisaab (labelled demo data while developing, hidden when empty).
  const { hisaab: entries } = await getContent();
  const isDemo = entries.some((entry) => entry.demo);
  const s = summarise(entries);
  const nf = new Intl.NumberFormat(intlLocale(locale));
  const live = [
    s.spent > 0 && t("liveSpent", { amount: formatINR(s.spent, locale) }),
    s.impact.meals > 0 && t("liveMeals", { count: nf.format(s.impact.meals) }),
    s.impact.blankets > 0 && t("liveBlankets", { count: nf.format(s.impact.blankets) }),
    s.impact.cowDays > 0 && t("liveCow", { count: nf.format(s.impact.cowDays) }),
  ].filter(Boolean) as string[];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#2b1710] text-ivory">
        {/* Banner photo (src/assets/banner/donate.webp). */}
        <Image
          src={heroPhoto}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[center_60%]"
        />
        {/* Dark only on the left, behind the text; the right of the photo stays clear.
            On phones the text spans the full width, so the shade does too. */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(43_23_16/0.92)_0%,rgb(43_23_16/0.75)_55%,rgb(43_23_16/0.5)_100%)] md:bg-[linear-gradient(90deg,rgb(43_23_16/0.95)_0%,rgb(43_23_16/0.82)_30%,rgb(43_23_16/0.4)_46%,transparent_60%)]" />

        <div className="container-x pt-34 pb-8 md:pt-32 md:pb-10">
          <Breadcrumb items={[{ label: tc("donate") }]} tone="dark" />
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-saffron/60 bg-saffron/15 px-2.5 py-0.5 text-[0.66rem] font-bold tracking-[0.12em] text-ember uppercase hi:text-[0.85rem] hi:tracking-normal">
            <Star aria-hidden="true" className="size-3 fill-current" />
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 font-serif text-[clamp(1.7rem,3.2vw,2.6rem)] leading-[1.08] font-medium tracking-tight text-balance">
            {t("titleA")}
            <br />
            {t("titleB")}
          </h1>
          <p className="mt-3 max-w-lg text-[0.88rem] leading-relaxed text-sand/85">{t("intro")}</p>

          {live.length > 0 && (
            <p className="mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-ivory/15 bg-night/30 px-3 py-1.5 text-[0.76rem] text-ivory/90 backdrop-blur-sm">
              <BarChart3 aria-hidden="true" className="size-3.5 text-ember" />
              <span className="font-bold tracking-[0.08em] text-ember uppercase">{t("liveLabel")}</span>
              {live.map((item, i) => (
                <span key={item} className="flex items-center gap-2.5">
                  {i > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-ivory/40" />}
                  {item}
                </span>
              ))}
              {isDemo && <DemoBadge className="ml-1" />}
            </p>
          )}
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {(["chipBank", "chipPhotos", "chipBills"] as const).map((key) => (
              <li
                key={key}
                className="inline-flex items-center gap-1 rounded-full border border-ivory/20 bg-night/20 px-2.5 py-0.5 text-[0.7rem] text-ivory/85"
              >
                <Check aria-hidden="true" className="size-3 text-ember" />
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Form, summary and questions */}
      <section className="bg-white pt-9 pb-12 md:pt-11 md:pb-16">
        <div className="container-x">
          <DonationForm
            aside={
              <div>
                <p className="text-[0.78rem] font-bold tracking-[0.14em] text-[#c9471a] uppercase hi:text-[0.9rem] hi:tracking-normal">
                  {t("faqTitle")}
                </p>
                <div className="mt-3">
                  <Accordion
                    compact
                    defaultOpen={null}
                    items={donateFaqs.map((faq, i) => ({
                      id: `d-${i}`,
                      title: tx(faq.q, locale),
                      content: tx(faq.a, locale),
                    }))}
                  />
                </div>
              </div>
            }
          />
        </div>
      </section>
    </>
  );
}
