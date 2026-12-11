import type { Metadata } from "next";
import { HandHeart, Leaf, Phone, ReceiptText, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { hasOwnerName, site } from "@/data/site";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { DrawTimeline } from "@/components/ui/DrawTimeline";
import { RangoliDots, WovenPattern } from "@/components/ui/Motifs";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SetupHint } from "@/components/ui/SetupHint";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { cn, pad2, telUrl, tx } from "@/lib/utils";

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

  const values = [
    {
      key: "honesty",
      Icon: ReceiptText,
      className: "bg-maroon text-ivory md:col-span-4 md:row-span-2",
      soft: "text-sand/85",
    },
    {
      key: "dignity",
      Icon: ShieldCheck,
      className: "bg-saffron text-night md:col-span-2",
      soft: "text-night/75",
    },
    { key: "local", Icon: Leaf, className: "bg-leaf text-ivory md:col-span-2", soft: "text-ivory/85" },
    { key: "warmth", Icon: HandHeart, className: "bg-sand text-ink md:col-span-6", soft: "text-ink-soft" },
  ] as const;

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
        art="warm"
      />

      {/* Story chapters */}
      <section className="bg-ivory py-24 md:py-36">
        <div className="container-x">
          <SectionHeading eyebrow={t("storyEyebrow")} title={t("storyTitle")} number="01" />
          <div className="mt-16 divide-y divide-ink/10 border-y border-ink/10 md:mt-24">
            {chapters.map((chapter, i) => (
              <Reveal key={chapter.label} className="grid gap-6 py-12 md:grid-cols-12 md:py-16">
                <div className="md:col-span-3">
                  <p className="flex items-baseline gap-3">
                    <span className="text-5xl font-bold text-saffron-deep tabular-nums md:text-6xl">
                      {pad2(i + 1)}
                    </span>
                    <span className="text-sm font-bold tracking-[0.16em] text-maroon uppercase hi:text-base hi:tracking-normal hi:normal-case">
                      {chapter.label}
                    </span>
                  </p>
                </div>
                <div className="md:col-span-8 md:col-start-5">
                  <h3 className="font-serif text-title font-medium text-ink">{chapter.title}</h3>
                  <p className="mt-4 max-w-2xl text-lg text-ink-soft">{chapter.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="relative overflow-hidden bg-night py-24 text-ivory md:py-36">
        <RangoliDots className="absolute -top-24 -right-24 size-96 text-saffron/10" />
        <div className="container-x grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Parallax className="aspect-[4/5] w-full rounded-[28px]" speed={0.15}>
              <Artwork
                media={{
                  src: site.owner.photo || undefined,
                  art: "night",
                  alt: { en: "The founder of Neh Sewa", hi: "नेह सेवा के संस्थापक" },
                }}
                className="h-full w-full"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </Parallax>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionHeading eyebrow={t("founderEyebrow")} title={t("founderTitle")} tone="dark" number="02" />
            <Reveal className="mt-10 space-y-6">
              <p className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] font-medium text-ember">
                {hasOwnerName ? tx(site.owner.name, locale) : <SetupHint label="founder name" />}
              </p>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-ivory/15 p-5">
                  <dt className="text-sm text-sand/70">{t("basedIn")}</dt>
                  <dd className="mt-1 text-lg font-bold">
                    {site.owner.city.en ? tx(site.owner.city, locale) : <SetupHint label="city" />}
                  </dd>
                </div>
                <div className="rounded-2xl border border-ivory/15 p-5">
                  <dt className="text-sm text-sand/70">{t("phone")}</dt>
                  <dd className="mt-1 text-lg font-bold">
                    {tel ? (
                      <a href={tel} className="inline-flex items-center gap-2 tabular-nums hover:text-ember">
                        <Phone aria-hidden="true" className="size-4" />
                        {site.owner.phoneDisplay}
                      </a>
                    ) : (
                      <SetupHint label="phone" />
                    )}
                  </dd>
                </div>
              </dl>
              <figure className="rounded-2xl bg-ivory/[0.05] p-6">
                <figcaption className="text-sm font-bold text-ember">{t("inTheirWords")}</figcaption>
                <blockquote className="mt-3 text-lg leading-relaxed text-sand/90">
                  “{tx(site.owner.note, locale)}”
                </blockquote>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values bento */}
      <section className="bg-ivory py-24 md:py-36">
        <div className="container-x">
          <SectionHeading eyebrow={t("valuesEyebrow")} title={t("valuesTitle")} number="03" />
          <Reveal stagger className="mt-14 grid auto-rows-[minmax(13rem,auto)] gap-4 md:mt-20 md:grid-cols-6">
            {values.map(({ key, Icon, className, soft }) => (
              <article
                key={key}
                className={cn(
                  "relative isolate flex flex-col justify-between overflow-hidden rounded-[26px] p-8 md:p-10",
                  className,
                )}
              >
                <WovenPattern id={`value-${key}`} className="-z-10 opacity-[0.06]" />
                <Icon aria-hidden="true" className="size-8" />
                <div className="mt-10">
                  <h3 className="font-serif text-[clamp(1.75rem,3vw,2.75rem)] leading-tight font-medium">
                    {t(`${key}Title`)}
                  </h3>
                  <p className={cn("mt-3 max-w-md text-lg", soft)}>{t(`${key}Text`)}</p>
                </div>
              </article>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Drawing timeline */}
      <section className="bg-sand py-24 md:py-36">
        <div className="container-x">
          <SectionHeading
            eyebrow={t("timelineEyebrow")}
            title={t("timelineTitle")}
            align="center"
            number="04"
          />
          <div className="mt-16 md:mt-24">
            <DrawTimeline steps={timeline} />
          </div>
        </div>
      </section>

      <DonateCTA />
    </>
  );
}
