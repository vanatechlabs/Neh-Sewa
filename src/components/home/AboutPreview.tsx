import { ArrowRight, HandHeart, HeartHandshake, ReceiptText, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import type { Media } from "@/types";
import { cn } from "@/lib/utils";

/*
 * Photos for this section. Put your files in /public/images/about/ and set `src`,
 * e.g. "/images/about/journey.jpg", then describe the photo in `alt`.
 * While `src` is empty a soft placeholder pattern is shown.
 */
const photos: { key: "journey" | "preparation" | "sneh"; media: Media; className: string }[] = [
  {
    key: "journey",
    media: {
      src: "",
      art: "vastra",
      alt: { en: "A Neh Sewa drive on the street", hi: "सड़क पर नेह सेवा की ड्राइव" },
    },
    className: "row-span-2",
  },
  {
    key: "preparation",
    media: { src: "", art: "ann", alt: { en: "Packing food for a drive", hi: "ड्राइव के लिए भोजन पैक करते हुए" } },
    className: "",
  },
  {
    key: "sneh",
    media: {
      src: "",
      art: "warm",
      alt: { en: "Sitting and talking with an elder", hi: "एक बुज़ुर्ग के साथ बैठकर बात करते हुए" },
    },
    className: "",
  },
];

const points: { key: "direct" | "hisaab" | "sneh" | "volunteers"; Icon: LucideIcon }[] = [
  { key: "direct", Icon: HandHeart },
  { key: "hisaab", Icon: ReceiptText },
  { key: "sneh", Icon: HeartHandshake },
  { key: "volunteers", Icon: Users },
];

/** A hairline ring with a faint drop shadow (same as the trust cards). */
const ring = "shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(27_31_35/0.15)]";

/** About Neh Sewa: a three-photo collage, the story, four principles, a Gita verse and two links. */
export function AboutPreview({ number = "01" }: { number?: string }) {
  const t = useTranslations("aboutPreview");
  const bold = (chunks: React.ReactNode) => <strong className="font-semibold text-ink">{chunks}</strong>;

  return (
    <section
      aria-labelledby="about-title"
      className="relative overflow-x-clip bg-ivory pt-12 pb-6 md:pt-16 md:pb-8"
    >
      <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        {/* Photo collage: one tall photo and two stacked */}
        <Reveal className="grid h-[28rem] grid-cols-2 grid-rows-2 gap-3 sm:h-[36rem] sm:gap-4 lg:h-full lg:min-h-[38rem]">
          {photos.map(({ key, media, className }) => (
            <figure key={key} className={cn("group relative overflow-hidden rounded-3xl", className)}>
              <Artwork
                media={media}
                hideChip
                className="h-full w-full"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
                sizes="(min-width: 1024px) 24vw, 50vw"
              />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-night/35 px-3 py-1.5 text-[0.75rem] font-medium text-ivory ring-1 ring-ivory/30 backdrop-blur-md sm:bottom-4 sm:left-4 sm:text-[0.8rem]">
                {t(`photos.${key}`)}
              </figcaption>
            </figure>
          ))}
        </Reveal>

        {/* Story */}
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-saffron/10 px-3.5 py-1.5 text-xs font-semibold tracking-[0.12em] text-saffron-deep uppercase ring-1 ring-saffron/25 hi:text-sm hi:tracking-normal">
            <span data-yarn-knot="" aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
            <span className="tabular-nums">{number}</span>
            <span aria-hidden="true">·</span>
            {t("eyebrow")}
          </p>
          <h2
            id="about-title"
            className="mt-4 font-serif text-[clamp(1.9rem,3.6vw,2.65rem)] leading-[1.08] font-medium tracking-tight text-balance text-[#3b150b]"
          >
            {t("title")}
          </h2>
          <div className="mt-4 space-y-3 text-[1rem] leading-relaxed text-pretty text-ink-soft">
            <p>{t("p1")}</p>
            <p>{t("p2")}</p>
            <p>{t.rich("p3", { b: bold })}</p>
          </div>

          <ul className="mt-6 space-y-3">
            {points.map(({ key, Icon }) => (
              <li
                key={key}
                className={cn("flex items-center gap-4 rounded-2xl bg-white/80 px-5 py-3.5", ring)}
              >
                <Icon aria-hidden="true" className="size-7 shrink-0 text-[#df6a12]" strokeWidth={1.5} />
                <div>
                  <p className="text-[0.98rem] font-semibold text-[#3b150b]">{t(`points.${key}.title`)}</p>
                  <p className="mt-0.5 text-[0.88rem] leading-snug text-ink-soft">
                    {t(`points.${key}.text`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <figure className="mt-6 rounded-2xl border-l-[3px] border-saffron-deep bg-sand/50 px-5 py-4">
            <blockquote>
              <p lang="sa" className="font-hindi text-lg font-semibold text-[#3b150b]">
                कर्मण्येवाधिकारस्ते मा फलेषु कदाचन
              </p>
              <p lang="sa-Latn" className="mt-1 text-[0.95rem] text-ink-soft italic">
                “Karmanye Vadhikaraste, Ma Phaleshu Kadachana”
              </p>
            </blockquote>
            <figcaption className="mt-1.5 text-[0.9rem] text-ink-soft">
              {t("verseMeaning")}{" "}
              <span className="whitespace-nowrap text-ink-soft/75">— {t("verseSource")}</span>
            </figcaption>
          </figure>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 rounded-full bg-[#c9471a] px-6 py-3 text-[0.95rem] font-semibold text-ivory shadow-[0_10px_24px_-12px_rgb(201_71_26/0.8)] transition-colors duration-300 hover:bg-maroon"
            >
              {t("ctaStory")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/hisaab"
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink/80 px-6 py-3 text-[0.95rem] font-semibold text-ink transition-colors duration-300 hover:bg-ink hover:text-ivory"
            >
              {t("ctaHisaab")}
              <ReceiptText aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
