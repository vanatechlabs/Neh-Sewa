import type { Metadata } from "next";
import { BookOpen, Clock, HandHeart, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { volunteerFaqs } from "@/data/faqs";
import { VolunteerForm } from "@/components/forms/VolunteerForm";
import { Reveal } from "@/components/motion/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { Card } from "@/components/ui/Card";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { pad2, tx } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/volunteer">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/volunteer", page: "volunteer" });
}

export default async function VolunteerPage({ params }: PageProps<"/[locale]/volunteer">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "volunteerPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });

  const benefits = [
    { key: "real", Icon: HandHeart },
    { key: "flexible", Icon: Clock },
    { key: "people", Icon: Users },
    { key: "learn", Icon: BookOpen },
  ] as const;

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("volunteer") }]}
        art="gau"
      />

      <section className="bg-ivory py-24 md:py-32">
        <div className="container-x">
          <SectionHeading eyebrow={t("benefitsEyebrow")} title={t("benefitsTitle")} number="01" />
          <Reveal stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ key, Icon }, i) => (
              <Card key={key} tilt className="h-full p-7">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-leaf text-ivory">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="text-sm font-bold text-ink-soft tabular-nums">{pad2(i + 1)}</span>
                </div>
                <h3 className="mt-8 text-xl font-extrabold text-ink">{t(`${key}Title`)}</h3>
                <p className="mt-2 text-ink-soft">{t(`${key}Text`)}</p>
              </Card>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="join" className="bg-sand/60 py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow={t("formEyebrow")}
              title={t("formTitle")}
              text={t("formText")}
              number="02"
            />
          </div>
          <div className="rounded-[32px] bg-ivory p-6 shadow-warm-lg sm:p-10 lg:col-span-7 lg:col-start-6">
            <VolunteerForm />
          </div>
        </div>
      </section>

      <section className="bg-ivory py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <SectionHeading
            className="lg:col-span-4"
            eyebrow={t("faqTitle")}
            title={t("faqTitle")}
            number="03"
            titleClassName="text-title"
          />
          <div className="lg:col-span-7 lg:col-start-6">
            <Accordion
              items={volunteerFaqs.map((faq, i) => ({
                id: `v-${i}`,
                title: tx(faq.q, locale),
                content: tx(faq.a, locale),
              }))}
            />
          </div>
        </div>
      </section>

      <DonateCTA />
    </>
  );
}
