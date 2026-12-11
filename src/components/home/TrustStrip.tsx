import { ArrowRight, Camera, Coins, HandHeart, ShieldCheck, Smartphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import handsHeart from "@/assets/iconsbg/handbg.png";
import lotus from "@/assets/iconsbg/lotus.png";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import type { Media } from "@/types";
import { cn } from "@/lib/utils";

/*
 * Photos for this section. Put your files in /public/images/trust/ and set `src`,
 * e.g. "/images/trust/feature.jpg", then describe the photo in `alt`.
 * While `src` is empty a soft placeholder pattern is shown.
 */
const featurePhoto: Media = {
  src: "",
  art: "warm",
  alt: { en: "Neh Sewa handing over a warm meal", hi: "गरम भोजन देती नेह सेवा" },
};

type Key = "private" | "accounts" | "proof" | "upi";

const items: { key: Key; Icon: LucideIcon; photo: Media }[] = [
  {
    key: "private",
    Icon: HandHeart,
    photo: {
      src: "",
      art: "warm",
      alt: { en: "A person Neh Sewa helped", hi: "नेह सेवा से मदद पाने वाले व्यक्ति" },
    },
  },
  {
    key: "accounts",
    Icon: Coins,
    photo: { src: "", art: "ann", alt: { en: "Food being cooked for a drive", hi: "सेवा के लिए बनता भोजन" } },
  },
  {
    key: "proof",
    Icon: Camera,
    photo: {
      src: "",
      art: "vastra",
      alt: { en: "Warm blankets ready to give", hi: "बाँटने के लिए तैयार गरम कंबल" },
    },
  },
  {
    key: "upi",
    Icon: Smartphone,
    photo: { src: "", art: "night", alt: { en: "Paying by UPI on a phone", hi: "फ़ोन पर UPI से भुगतान" } },
  },
];

/** A hairline ring with a faint drop shadow, for the cards and the notice bar. */
const ring = "shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(27_31_35/0.15)]";
const heading = "text-[#3b150b]";

/** Two soft, layered waves that fill the bottom of their box. */
function Waves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 900 100" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path d="M0 55C140 20 300 18 450 48S760 92 900 46V100H0Z" fill="currentColor" fillOpacity="0.55" />
      <path d="M0 78C180 50 330 52 480 72S780 96 900 70V100H0Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Who we are and why you can trust us, right under the hero: a short intro,
 * a feature photo with the promise, four promise cards with photos, and the
 * mandatory disclaimer.
 */
export function TrustStrip() {
  const t = useTranslations("trust");
  const td = useTranslations("disclaimer");
  return (
    <section
      aria-labelledby="trust-title"
      className="relative isolate overflow-hidden border-b border-ink/10 bg-[linear-gradient(180deg,#fdf1e4_0%,var(--color-ivory)_60%)] pt-10 pb-8 md:pt-12 md:pb-10"
    >
      <Waves className="pointer-events-none absolute inset-x-0 top-24 -z-10 h-56 w-full [mask-image:linear-gradient(180deg,black_50%,transparent)] text-saffron/[0.09]" />

      {/* Lotus (left) and cupped hands with a heart (right) beside the heading, wide screens only. */}
      <Image
        src={lotus}
        alt=""
        sizes="260px"
        className="pointer-events-none absolute top-4 left-[3%] -z-10 hidden h-auto w-60 opacity-80 xl:block"
      />
      <Image
        src={handsHeart}
        alt=""
        sizes="180px"
        className="pointer-events-none absolute top-3 right-[6%] -z-10 hidden h-auto w-40 xl:block"
      />

      <div className="container-x">
        {/* Intro */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-3 text-sm font-bold tracking-[0.2em] text-saffron-deep uppercase hi:text-base hi:tracking-normal">
            <span aria-hidden="true" className="h-px w-12 bg-saffron/60 sm:w-20" />
            <span aria-hidden="true">·</span>
            {t("eyebrow")}
            <span aria-hidden="true">·</span>
            <span aria-hidden="true" className="h-px w-12 bg-saffron/60 sm:w-20" />
          </p>
          <h2
            id="trust-title"
            className={cn(
              "mt-3 font-serif text-[clamp(1.9rem,4vw,2.65rem)] leading-[1.08] font-medium tracking-tight text-balance",
              heading,
            )}
          >
            {t("titleStart")} <span className="text-saffron">{t("titleAccent")}</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-[1.05rem] leading-relaxed font-semibold text-pretty text-ink-soft">
            {t("subtitle")}
          </p>
        </div>

        {/* Feature photo and the promise */}
        <div className="mt-8 grid items-center gap-8 lg:grid-cols-12 lg:gap-0">
          <Reveal className="relative overflow-hidden rounded-3xl lg:col-span-6">
            <Artwork
              media={featurePhoto}
              className="aspect-[16/9] w-full lg:aspect-[2.3/1]"
              sizes="(min-width: 1024px) 46vw, 92vw"
            />
            <svg
              viewBox="0 0 400 90"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute right-0 bottom-0 h-12 w-2/3"
            >
              <defs>
                <linearGradient id="trust-swoosh" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#f7a552" stopOpacity="0" />
                  <stop offset="0.45" stopColor="#f08a2c" />
                  <stop offset="1" stopColor="#e8761e" />
                </linearGradient>
              </defs>
              <path d="M0 90C140 86 290 62 400 0V90Z" fill="url(#trust-swoosh)" />
            </svg>
          </Reveal>

          <div className="lg:col-span-6 lg:flex lg:items-center">
            <span aria-hidden="true" className="mx-10 hidden h-44 w-px shrink-0 bg-saffron/30 lg:block" />
            <div>
              <p className="inline-flex rounded-full bg-saffron/12 px-3 py-1 text-xs font-bold tracking-[0.2em] text-saffron-deep uppercase hi:text-sm hi:tracking-normal">
                {t("promiseLabel")}
              </p>
              <h3
                className={cn(
                  "mt-3 font-serif text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.08] font-medium tracking-tight",
                  heading,
                )}
              >
                {t("promiseStart")} <span className="text-saffron">{t("promiseAccent")}</span>
              </h3>
              <p className="mt-3 max-w-xl text-[1.02rem] leading-relaxed font-medium text-pretty text-ink-soft">
                {t.rich("promiseText", {
                  b: (chunks) => <strong className="font-semibold text-ink">{chunks}</strong>,
                })}
              </p>
              <Link
                href="/about"
                className="group mt-5 inline-flex items-center gap-2 rounded-full border-[1.5px] border-saffron px-5 py-2.5 text-[0.8rem] font-bold tracking-wider text-saffron-deep uppercase transition-colors duration-300 hover:bg-saffron hover:text-night"
              >
                {t("cta")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Four promises */}
        <Reveal stagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {items.map(({ key, Icon, photo }) => (
            <article
              key={key}
              className={cn(
                "group relative overflow-hidden rounded-3xl bg-white transition-[translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(232_118_30/0.45),0_18px_36px_-22px_rgb(232_118_30/0.55)]",
                ring,
              )}
            >
              <Artwork
                media={photo}
                className="aspect-[16/9] w-full"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
                sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
              />
              <div className="relative -mt-5 flex gap-3.5 rounded-t-3xl bg-[linear-gradient(180deg,#fff,#fff8f0)] px-5 pt-5 pb-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#ffe1c2,#fff4e8)] text-[#df6a12]">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <h3 className={cn("text-[1.05rem] font-bold tracking-[-0.01em]", heading)}>
                    {t(`${key}.title`)}
                  </h3>
                  <p className="mt-1 text-[0.92rem] leading-relaxed font-medium text-ink-soft">
                    {t(`${key}.text`)}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </Reveal>

        <div
          role="note"
          className={cn("mt-5 flex items-center gap-4 rounded-2xl bg-white/75 px-5 py-4", ring)}
        >
          <ShieldCheck aria-hidden="true" className="size-7 shrink-0 text-[#df6a12]" strokeWidth={1.75} />
          <span aria-hidden="true" className="h-8 w-px shrink-0 bg-saffron/50" />
          <p className="text-[0.95rem] leading-relaxed font-medium text-ink">{td("text")}</p>
        </div>
      </div>
    </section>
  );
}
