import type { Metadata } from "next";
import { MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { hasOwnerName, site } from "@/data/site";
import { LightUpText } from "@/components/motion/LightUpText";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import { ChapterStack } from "@/components/ui/ChapterStack";
import { DiyaScene } from "@/components/ui/DiyaScene";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { JourneyTimeline } from "@/components/ui/JourneyTimeline";
import { RangoliDots } from "@/components/ui/Motifs";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SetupHint } from "@/components/ui/SetupHint";
import { ValuesBento } from "@/components/ui/ValuesBento";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { isDev, telUrl, tx } from "@/lib/utils";

/** Smaller section titles, to keep this long page compact. */
const TITLE = "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/about", page: "about" });
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const tel = telUrl();

  const chapters = (["one", "two", "three", "four"] as const).map((key) => ({
    label: t(`${key}Label`),
    title: t(`${key}Title`),
    text: t(`${key}Text`),
  }));

  const values = (["honesty", "dignity", "local", "warmth"] as const).map((key) => ({
    key,
    title: t(`${key}Title`),
    text: t(`${key}Text`),
  }));

  const timeline = (["plan", "collect", "buy", "give", "report"] as const).map((key) => ({
    title: t(`${key}Title`),
    text: t(`${key}Text`),
  }));

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("about") }]}
        media={{ src: "/about/i1.png", art: "warm", alt: { en: "", hi: "" } }}
        imgClassName="object-top"
      />

      {/* Story chapters */}
      <section className="bg-ivory py-24 md:py-36">
        <div className="container-x">
          <SectionHeading eyebrow={t("storyEyebrow")} title={t("storyTitle")} number="01" />
          <div className="mt-14 md:mt-20">
            <ChapterStack chapters={chapters} />
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="relative overflow-hidden bg-night py-12 text-ivory md:py-16">
        <RangoliDots className="absolute -top-24 -right-24 size-96 text-saffron/10" />
        <div className="container-x grid items-center gap-8 md:grid-cols-12 lg:gap-12">
          <div className="md:col-span-5 lg:col-span-4">
            {site.owner.photo ? (
              <Parallax className="aspect-square w-full rounded-3xl" speed={0.15}>
                <Artwork
                  media={{
                    src: site.owner.photo,
                    art: "night",
                    alt: { en: "The founder of Neh Sewa", hi: "नेह सेवा के संस्थापक" },
                  }}
                  className="h-full w-full"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                />
              </Parallax>
            ) : (
              <DiyaScene className="mx-auto aspect-square w-full max-w-72 rounded-3xl ring-1 ring-ember/20 md:max-w-none" />
            )}
          </div>
          <div className="md:col-span-7 lg:col-span-8">
            <SectionHeading
              eyebrow={t("founderEyebrow")}
              title={t("founderTitle")}
              tone="dark"
              number="02"
              titleClassName={TITLE}
            />
            {(hasOwnerName || isDev) && (
              <Reveal className="mt-4">
                <p className="font-serif text-[clamp(1.4rem,2.2vw,1.8rem)] font-medium text-ember">
                  {hasOwnerName ? tx(site.owner.name, locale) : <SetupHint label="founder name" />}
                </p>
              </Reveal>
            )}
            <figure className="relative mt-5 border-l-2 border-saffron pl-5">
              <figcaption className="text-sm font-bold text-ember">{t("inTheirWords")}</figcaption>
              <blockquote className="mt-1.5">
                <LightUpText className="font-serif text-[clamp(1.1rem,1.6vw,1.35rem)] leading-relaxed text-pretty text-ivory hi:leading-[1.7]">
                  {`“${tx(site.owner.note, locale)}”`}
                </LightUpText>
              </blockquote>
            </figure>
            <Reveal
              stagger={0.15}
              className="mt-6 flex flex-col gap-3 sm:flex-row md:flex-col lg:max-w-2xl lg:flex-row"
            >
              {tel ? (
                <a
                  href={tel}
                  className="group flex flex-1 items-center gap-4 rounded-2xl bg-saffron p-3.5 text-night transition-colors hover:bg-ember"
                >
                  <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-night text-ember">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-night/50 motion-safe:animate-ping motion-safe:[animation-duration:2.2s]"
                    />
                    <Phone
                      aria-hidden="true"
                      className="relative size-5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12"
                    />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{t("phone")}</span>
                    <span className="block text-lg font-bold whitespace-nowrap tabular-nums">
                      {site.owner.phoneDisplay}
                    </span>
                  </span>
                </a>
              ) : (
                <SetupHint label="phone" />
              )}
              {(site.owner.city.en || isDev) && (
                <div className="flex flex-1 items-center gap-4 rounded-2xl border border-ivory/15 p-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ivory/10 text-ember">
                    <MapPin aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm text-sand/75">{t("basedIn")}</p>
                    <p className="text-lg font-bold">
                      {site.owner.city.en ? tx(site.owner.city, locale) : <SetupHint label="city" />}
                    </p>
                  </div>
                </div>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values bento */}
      <section className="bg-ivory py-12 md:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={t("valuesEyebrow")}
            title={t("valuesTitle")}
            number="03"
            titleClassName={TITLE}
          />
          <ValuesBento values={values} />
        </div>
      </section>

      {/* How a drive happens, from day to night */}
      <JourneyTimeline
        steps={timeline}
        heading={
          <SectionHeading
            eyebrow={t("timelineEyebrow")}
            title={t("timelineTitle")}
            align="center"
            number="04"
            titleClassName={TITLE}
          />
        }
      />

      <DonateCTA compact />
    </>
  );
}
