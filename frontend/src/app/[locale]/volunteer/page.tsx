import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import cookingPhoto from "@/assets/banner/donate.webp";
import mealPhoto from "@/assets/image/a1.webp";
import sortingPhoto from "@/assets/image/about1.webp";
import packingPhoto from "@/assets/image/about2.webp";
import talkingPhoto from "@/assets/image/about3.webp";
import gauPhoto from "@/assets/image/gausewa.webp";
import kapdaPhoto from "@/assets/image/kapdadaan.webp";
import billsPhoto from "@/assets/image/open.webp";
import blanketsPhoto from "@/assets/image/private.webp";
import cameraPhoto from "@/assets/image/proof.webp";
import { volunteerFaqs } from "@/data/faqs";
import { PhotoReveal } from "@/components/motion/PhotoReveal";
import { PhotoAir } from "@/components/services/PhotoAir";
import { Accordion } from "@/components/ui/Accordion";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DealtPhotos } from "@/components/volunteer/DealtPhotos";
import { JoinPanel, type JoinPhoto } from "@/components/volunteer/JoinPanel";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { tx } from "@/lib/utils";

const TITLE = "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]";

const BENEFITS = [
  {
    key: "real",
    photo: cookingPhoto,
    focus: "object-[18%_100%]",
    alt: { en: "Cooking and serving fresh food", hi: "ताज़ा खाना बनाते और परोसते हुए" },
  },
  {
    key: "flexible",
    photo: blanketsPhoto,
    focus: "object-[70%_center]",
    alt: { en: "Loading blankets into a car", hi: "गाड़ी में कंबल रखते हुए" },
  },
  {
    key: "people",
    photo: sortingPhoto,
    focus: "object-[center_70%]",
    alt: { en: "A group sorting blankets together", hi: "मिलकर कंबल छाँटते हुए लोग" },
  },
  {
    key: "learn",
    photo: billsPhoto,
    focus: "object-[center_45%]",
    alt: { en: "Writing down the bills of a drive", hi: "ड्राइव के बिल लिखते हुए" },
  },
] as const;

/** Photos beside the form. Ids match the interests in the form; the first is the starting photo. */
const JOIN_PHOTOS: JoinPhoto[] = [
  { id: "start", photo: "/images/hero/v1-poster.jpg", focus: "object-[62%_center]" },
  { id: "ann", photo: mealPhoto, focus: "object-[82%_center]" },
  { id: "vastra", photo: kapdaPhoto, focus: "object-[36%_center]" },
  { id: "gau", photo: gauPhoto, focus: "object-[52%_center]" },
  { id: "packing", photo: packingPhoto },
  { id: "media", photo: cameraPhoto, focus: "object-[48%_center]" },
];

export async function generateMetadata({ params }: PageProps<"/[locale]/volunteer">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/volunteer", page: "volunteer" });
}

export default async function VolunteerPage({ params }: PageProps<"/[locale]/volunteer">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "volunteerPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("volunteer") }]}
        media={{ src: packingPhoto.src, art: "gau", alt: { en: "", hi: "" } }}
        effect={<PhotoAir kind="dust" className="inset-0 size-full" />}
      />

      {/* What you will find */}
      <section className="overflow-hidden bg-ivory py-12 md:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={t("benefitsEyebrow")}
            title={t("benefitsTitle")}
            number="01"
            titleClassName={TITLE}
          />
          <div className="mt-7 md:mt-9">
            <DealtPhotos
              items={BENEFITS.map(({ key, photo, focus, alt }) => ({
                title: t(`${key}Title`),
                text: t(`${key}Text`),
                photo,
                focus,
                alt: tx(alt, locale),
              }))}
            />
          </div>
        </div>
      </section>

      {/* The form */}
      <section id="join" className="scroll-mt-20 bg-sand/60 py-12 md:py-16">
        <div className="container-x">
          <JoinPanel photos={JOIN_PHOTOS}>
            <SectionHeading
              eyebrow={t("formEyebrow")}
              title={t("formTitle")}
              number="02"
              tone="dark"
              titleClassName={TITLE}
            />
            <p className="mt-3 max-w-md text-pretty text-sand/90">{t("formText")}</p>
          </JoinPanel>
        </div>
      </section>

      {/* Questions */}
      <section className="bg-ivory py-12 md:py-16">
        <div className="container-x grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow={t("eyebrow")} title={t("faqTitle")} number="03" titleClassName={TITLE} />
            <Accordion
              compact
              className="mt-6"
              items={volunteerFaqs.map((faq, i) => ({
                id: `v-${i}`,
                title: tx(faq.q, locale),
                content: tx(faq.a, locale),
              }))}
            />
          </div>
          <PhotoReveal
            src={talkingPhoto}
            alt={tx({ en: "Sitting and talking with an elder", hi: "एक बुज़ुर्ग के साथ बैठकर बात करते हुए" }, locale)}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[16/10] rounded-2xl lg:col-span-5 lg:aspect-[5/4]"
            imgClassName="object-[center_35%]"
          />
        </div>
      </section>

      <DonateCTA compact />
    </>
  );
}
