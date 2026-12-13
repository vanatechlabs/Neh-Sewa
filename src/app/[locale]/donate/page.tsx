import type { Metadata } from "next";
import { BarChart3, Check, Star } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import heroPhoto from "@/assets/image/a1.webp";
import { donateFaqs } from "@/data/faqs";
import { demoHisaab, hisaabEntries, summarise } from "@/data/hisaab";
import { DonationForm } from "@/components/forms/DonationForm";
import { Accordion } from "@/components/ui/Accordion";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { formatINR, intlLocale, tx, withDemo } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/donate">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/donate", page: "donate" });
}

export default async function DonatePage({ params }: PageProps<"/[locale]/donate">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "donatePage" });
  const tc = await getTranslations({ locale, namespace: "common" });

  // Live numbers come only from the Hisaab (labelled demo data while developing, hidden when empty).
  const entries = withDemo(hisaabEntries, demoHisaab);
  const isDemo = hisaabEntries.length === 0;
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
        <div className="absolute inset-y-0 right-0 -z-10 w-full md:w-[62%]">
          <Image
            src={heroPhoto}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 62vw, 100vw"
            className="[mask-image:linear-gradient(90deg,transparent,black_38%)] object-cover object-center md:[mask-image:linear-gradient(90deg,transparent,black_32%)]"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(43_23_16/0.92)_0%,rgb(43_23_16/0.6)_45%,rgb(43_23_16/0.15)_100%)] md:bg-[linear-gradient(90deg,rgb(43_23_16/0.95)_0%,rgb(43_23_16/0.7)_40%,transparent_72%)]" />

        <div className="container-x pt-32 pb-12 md:pt-36 md:pb-14">
          <Breadcrumb items={[{ label: tc("donate") }]} tone="dark" />
          <p className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-saffron/60 bg-saffron/15 px-3 py-1 text-[0.72rem] font-bold tracking-[0.12em] text-ember uppercase hi:text-[0.85rem] hi:tracking-normal">
            <Star aria-hidden="true" className="size-3.5 fill-current" />
            {t("eyebrow")}
          </p>
          <h1 className="mt-4 font-serif text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.05] font-medium tracking-tight text-balance">
            {t("titleA")}
            <br />
            {t("titleB")}
          </h1>
          <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-sand/85">{t("intro")}</p>

          {live.length > 0 && (
            <p className="mt-5 inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-ivory/15 bg-ivory/[0.06] px-3.5 py-2 text-[0.85rem] text-ivory/90 backdrop-blur-sm">
              <BarChart3 aria-hidden="true" className="size-4 text-ember" />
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
          <ul className="mt-3 flex flex-wrap gap-2">
            {(["chipBank", "chipPhotos", "chipBills"] as const).map((key) => (
              <li
                key={key}
                className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 px-3 py-1 text-[0.78rem] text-ivory/85"
              >
                <Check aria-hidden="true" className="size-3.5 text-ember" />
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Form, summary and questions */}
      <section className="bg-[#fbf7f1] pt-9 pb-12 md:pt-11 md:pb-16">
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
