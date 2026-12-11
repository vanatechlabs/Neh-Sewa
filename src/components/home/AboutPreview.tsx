import { ArrowUpRight, Quote } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { hasOwnerName, site } from "@/data/site";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import { RangoliDots } from "@/components/ui/Motifs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SetupHint } from "@/components/ui/SetupHint";
import { tx } from "@/lib/utils";

/** Overlapping parallax images and a short note from the founder. */
export function AboutPreview({ number = "01" }: { number?: string }) {
  const t = useTranslations("aboutPreview");
  const locale = useLocale();

  return (
    <section className="relative overflow-x-clip bg-ivory py-24 md:py-36">
      <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Images */}
        <div className="relative lg:col-span-6">
          <RangoliDots className="absolute -top-16 -left-16 size-56 text-saffron/30 md:size-72" />
          <Parallax mode="self" speed={-0.08} className="relative">
            <Parallax className="aspect-[4/5] w-[78%] rounded-[28px] shadow-warm-lg" speed={0.18}>
              <Artwork
                media={{
                  src: site.owner.photo || undefined,
                  art: "warm",
                  alt: { en: "Neh Sewa at work", hi: "काम करती नेह सेवा" },
                }}
                className="h-full w-full"
                sizes="(min-width: 1024px) 38vw, 78vw"
              />
            </Parallax>
          </Parallax>
          <Parallax mode="self" speed={0.22} className="absolute right-0 -bottom-12 w-[52%] md:-bottom-16">
            <div className="rounded-[24px] bg-ivory p-2 shadow-warm-lg">
              <Parallax className="aspect-square w-full rounded-[18px]" speed={0.12}>
                <Artwork
                  media={{ art: "night", alt: { en: "Diyas glowing at dusk", hi: "शाम को जलते दीये" } }}
                  className="h-full w-full"
                  sizes="(min-width: 1024px) 26vw, 52vw"
                />
              </Parallax>
            </div>
          </Parallax>
        </div>

        {/* Copy */}
        <div className="lg:col-span-5 lg:col-start-8">
          <SectionHeading number={number} eyebrow={t("eyebrow")} title={t("title")} text={t("text")} />
          <Reveal delay={0.1} className="mt-10">
            <figure className="relative rounded-[24px] border border-ink/10 bg-sand/50 p-7">
              <Quote
                aria-hidden="true"
                className="absolute -top-4 left-6 size-8 rounded-full bg-saffron p-1.5 text-night"
              />
              <figcaption className="text-xs font-bold tracking-[0.14em] text-saffron-deep uppercase hi:text-sm hi:tracking-normal hi:normal-case">
                {t("founderLabel")}
              </figcaption>
              <blockquote className="mt-3 text-lg leading-relaxed text-ink">
                “{tx(site.owner.note, locale)}”
              </blockquote>
              <p className="mt-4 font-bold text-maroon">
                — {hasOwnerName ? tx(site.owner.name, locale) : <SetupHint label="founder name" />}
                {site.owner.city.en && (
                  <span className="font-medium text-ink-soft">, {tx(site.owner.city, locale)}</span>
                )}
              </p>
            </figure>
          </Reveal>
          <Reveal delay={0.2} className="mt-8">
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 text-lg font-bold text-ink hover:text-maroon"
            >
              <span className="underline decoration-saffron decoration-2 underline-offset-8">{t("cta")}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
