import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import mealPhoto from "@/assets/image/a1.webp";
import elderPhoto from "@/assets/image/a2.webp";
import sortingPhoto from "@/assets/image/about1.webp";
import packingPhoto from "@/assets/image/about2.webp";
import talkingPhoto from "@/assets/image/about3.webp";
import scanPhoto from "@/assets/image/direct.webp";
import kapdaPhoto from "@/assets/image/kapdadaan.webp";
import writingPhoto from "@/assets/image/open.webp";
import blanketsPhoto from "@/assets/image/private.webp";
import askingPhoto from "@/assets/image/proof.webp";
import { demoHelpers, helpers } from "@/data/helpers";
import { StoriesGrid } from "@/components/media/StoriesGrid";
import { LightUpText } from "@/components/motion/LightUpText";
import { PhotoReveal } from "@/components/motion/PhotoReveal";
import { PhotoAir } from "@/components/services/PhotoAir";
import { StepStory } from "@/components/services/StepStory";
import { Button } from "@/components/ui/Button";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { tx, whatsappUrl, withDemo } from "@/lib/utils";

const TITLE = "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]";

/** Photos behind the development-only demo cards. Real stories bring their own poster. */
const DEMO_POSTERS = [blanketsPhoto, scanPhoto, writingPhoto, packingPhoto, kapdaPhoto];

/** One photo per step, in order. */
const STEPS = [
  {
    key: "step1",
    photo: talkingPhoto,
    focus: "object-[center_35%]",
    alt: { en: "Sitting and talking with an elder", hi: "एक बुज़ुर्ग के साथ बैठकर बात करते हुए" },
  },
  {
    key: "step2",
    photo: askingPhoto,
    focus: undefined,
    alt: { en: "Taking a photo of an elder in a new blanket", hi: "नया कंबल ओढ़े एक बुज़ुर्ग की फ़ोटो लेते हुए" },
  },
  {
    key: "step3",
    photo: writingPhoto,
    focus: "object-[center_45%]",
    alt: { en: "Writing notes by hand", hi: "हाथ से लिखते हुए" },
  },
  {
    key: "step4",
    photo: elderPhoto,
    focus: undefined,
    alt: { en: "An elder in a woollen cap, smiling", hi: "ऊनी टोपी पहने मुस्कुराते हुए एक बुज़ुर्ग" },
  },
] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/stories">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/stories", page: "stories" });
}

export default async function StoriesPage({ params }: PageProps<"/[locale]/stories">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "storiesPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const items = withDemo(helpers, demoHelpers).map((item, i) =>
    item.demo
      ? { ...item, poster: { ...item.poster, src: DEMO_POSTERS[i % DEMO_POSTERS.length].src } }
      : item,
  );
  const wa = whatsappUrl(t("shareMessage"));

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("stories") }]}
        media={{ src: mealPhoto.src, art: "night", alt: { en: "", hi: "" } }}
        imgClassName="object-[72%_center] lg:object-[center_30%]"
        effect={<PhotoAir kind="dust" className="inset-0 size-full" />}
      />

      {/* The voices */}
      <section className="overflow-hidden bg-ivory py-12 md:py-16">
        <div className="container-x">
          {items.length > 0 ? (
            <>
              <SectionHeading
                eyebrow={t("eyebrow")}
                title={t("voicesTitle")}
                number="01"
                titleClassName={TITLE}
              />
              <div className="mt-6">
                <StoriesGrid items={items} />
              </div>
            </>
          ) : (
            <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-14">
              <div>
                <SectionHeading
                  eyebrow={t("eyebrow")}
                  title={t("voicesTitle")}
                  number="01"
                  titleClassName="sr-only"
                />
                <LightUpText className="mt-4 font-serif text-[clamp(1.35rem,2.4vw,2.1rem)] leading-snug font-medium text-pretty text-ink hi:leading-[1.5]">
                  {t("empty")}
                </LightUpText>
              </div>
              <PhotoReveal
                src={kapdaPhoto}
                alt=""
                sizes="(min-width: 768px) 48vw, 100vw"
                className="aspect-[16/10] rounded-2xl"
              />
            </div>
          )}
        </div>
      </section>

      {/* How a story reaches this page */}
      <section className="bg-night py-12 text-ivory md:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={t("stepsEyebrow")}
            title={t("stepsTitle")}
            number="02"
            tone="dark"
            titleClassName={TITLE}
          />
          <div className="mt-7 md:mt-9">
            <StepStory
              steps={STEPS.map(({ key, photo, alt, focus }) => ({
                text: t(key),
                photo,
                alt: tx(alt, locale),
                focus,
              }))}
            />
          </div>
        </div>
      </section>

      {/* Send your own */}
      <section className="bg-ivory py-12 md:py-16">
        <div className="container-x grid items-center gap-8 md:grid-cols-2 lg:gap-14">
          <PhotoReveal
            src={sortingPhoto}
            alt=""
            sizes="(min-width: 768px) 48vw, 100vw"
            className="aspect-[16/10] rounded-2xl"
            imgClassName="object-[center_72%]"
          />
          <div>
            <SectionHeading
              eyebrow={t("shareEyebrow")}
              title={t("shareTitle")}
              number="03"
              titleClassName={TITLE}
            />
            <p className="mt-4 max-w-lg text-lg text-pretty text-ink-soft">{t("shareText")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {wa && (
                <Button href={wa} external variant="leaf" icon={<WhatsAppIcon className="size-5" />}>
                  {t("shareCta")}
                </Button>
              )}
              <Button href="/volunteer" variant="outline" arrow>
                {t("volunteerCta")}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <DonateCTA compact />
    </>
  );
}
