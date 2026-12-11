import { ArrowUpRight, Quote } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { hasOwnerName, site } from "@/data/site";
import { services } from "@/data/services";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import { CauseIcon } from "@/components/ui/Icons";
import { SetupHint } from "@/components/ui/SetupHint";
import { tx } from "@/lib/utils";

/** A hairline ring with a faint drop shadow (same as the trust cards). */
const ring = "shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(27_31_35/0.15)]";

/** Compact about block: one photo with the three sewa, and a short note from the founder. */
export function AboutPreview({ number = "01" }: { number?: string }) {
  const t = useTranslations("aboutPreview");
  const locale = useLocale();

  return (
    <section className="relative overflow-x-clip bg-ivory py-12 md:py-16">
      <div className="container-x grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Photo */}
        <Reveal className="relative lg:col-span-5">
          <div className={`relative overflow-hidden rounded-3xl bg-white p-2 ${ring}`}>
            <Parallax className="aspect-[5/4] w-full overflow-hidden rounded-[1.1rem]" speed={0.1}>
              <Artwork
                media={{
                  src: site.owner.photo || undefined,
                  art: "warm",
                  alt: { en: "Neh Sewa at work", hi: "काम करती नेह सेवा" },
                }}
                className="h-full w-full"
                sizes="(min-width: 1024px) 34vw, 90vw"
              />
            </Parallax>
            {/* The three sewa, as frosted chips along the top of the photo. */}
            <ul className="absolute inset-x-5 top-5 flex flex-wrap gap-2">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ivory/85 px-3 py-1.5 text-[0.8rem] font-medium text-ink ring-1 ring-white/60 backdrop-blur-md transition-colors hover:bg-ivory hover:text-maroon"
                  >
                    <CauseIcon cause={service.cause} className="size-3.5 text-saffron-deep" />
                    {tx(service.title, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* Copy */}
        <div className="lg:col-span-7">
          <p className="flex items-center gap-2.5 text-sm font-semibold text-saffron-deep">
            <span
              data-yarn-knot=""
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-saffron ring-4 ring-saffron/15"
            />
            <span className="text-ink-soft tabular-nums">{number}</span>
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-balance text-[#3b150b]">
            {t("title")}
          </h2>
          <p className="mt-3 max-w-2xl text-[1.02rem] leading-relaxed text-pretty text-ink-soft">
            {t("text")}
          </p>

          <Reveal delay={0.1} className="mt-6">
            <figure className={`flex gap-4 rounded-2xl bg-white/80 p-5 ${ring}`}>
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[linear-gradient(145deg,#ffe1c2,#fff4e8)] text-[#df6a12]">
                <Quote aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <figcaption className="text-[0.8rem] font-semibold text-saffron-deep">
                  {t("founderLabel")}
                </figcaption>
                <blockquote className="mt-1.5 text-[0.98rem] leading-relaxed text-ink">
                  “{tx(site.owner.note, locale)}”
                </blockquote>
                <p className="mt-3 text-sm font-semibold text-maroon">
                  — {hasOwnerName ? tx(site.owner.name, locale) : <SetupHint label="founder name" />}
                  {site.owner.city.en && (
                    <span className="font-medium text-ink-soft">, {tx(site.owner.city, locale)}</span>
                  )}
                </p>
              </div>
            </figure>
          </Reveal>

          <Link
            href="/about"
            className="group mt-6 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
          >
            {t("cta")}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
