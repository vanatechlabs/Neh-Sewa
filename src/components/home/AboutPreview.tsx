import { ArrowRight, ClipboardList, HeartHandshake, ReceiptText, Store } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import about1 from "@/assets/image/about1.webp";
import about2 from "@/assets/image/about2.webp";
import about3 from "@/assets/image/about3.webp";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import type { Media } from "@/types";
import { cn } from "@/lib/utils";

/*
 * Photos for this section: about1 (tall), about2 and about3 from src/assets/image.
 * To change one, import another photo the same way and describe it in `alt`.
 */
const photos: { key: "journey" | "preparation" | "sneh"; media: Media; className: string }[] = [
  {
    key: "journey",
    media: {
      src: about1.src,
      art: "vastra",
      alt: {
        en: "Unloading blankets and food from a car for a street drive",
        hi: "सड़क पर ड्राइव के लिए कार से कंबल और खाना उतारते हुए",
      },
    },
    className: "row-span-2",
  },
  {
    key: "preparation",
    media: {
      src: about2.src,
      art: "ann",
      alt: { en: "Packing food kits into boxes for a drive", hi: "ड्राइव के लिए डिब्बों में खाने की किट पैक करते हुए" },
    },
    className: "",
  },
  {
    key: "sneh",
    media: {
      src: about3.src,
      art: "warm",
      alt: { en: "Sitting and talking with an elder", hi: "एक बुज़ुर्ग के साथ बैठकर बात करते हुए" },
    },
    className: "",
  },
];

const points: { key: "planned" | "local" | "dignity" | "shown"; Icon: LucideIcon }[] = [
  { key: "planned", Icon: ClipboardList },
  { key: "local", Icon: Store },
  { key: "dignity", Icon: HeartHandshake },
  { key: "shown", Icon: ReceiptText },
];

/** A hairline ring with a faint drop shadow (same as the trust cards). */
const ring = "shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(27_31_35/0.15)]";

/** About Neh Sewa, compact: a three-photo collage, a short story, four principles, a Gita verse and two links. */
export function AboutPreview({ number = "01" }: { number?: string }) {
  const t = useTranslations("aboutPreview");

  return (
    <section
      aria-labelledby="about-title"
      className="relative overflow-x-clip bg-ivory pt-3 pb-4 md:pt-4 md:pb-5"
    >
      <div className="container-x grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        {/* Photo collage: one tall photo and two stacked */}
        <Reveal className="grid h-[20rem] grid-cols-2 grid-rows-2 gap-3 sm:h-[26rem] lg:h-[30rem]">
          {photos.map(({ key, media, className }) => (
            <figure key={key} className={cn("group relative overflow-hidden rounded-2xl", className)}>
              <Artwork
                media={media}
                hideChip
                className="h-full w-full"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
                sizes="(min-width: 1024px) 24vw, 50vw"
              />
              <figcaption className="absolute bottom-2.5 left-2.5 rounded-full bg-night/35 px-2.5 py-1 text-[0.7rem] font-medium text-ivory ring-1 ring-ivory/30 backdrop-blur-md sm:text-[0.75rem]">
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
            className="mt-3 font-serif text-[clamp(1.7rem,3vw,2.3rem)] leading-[1.1] font-medium tracking-tight text-balance text-[#3b150b]"
          >
            {t("title")}
          </h2>
          <p className="mt-3 max-w-2xl text-[0.98rem] leading-relaxed text-pretty text-ink-soft">
            {t("text")}
          </p>

          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {points.map(({ key, Icon }) => (
              <li key={key} className={cn("flex items-start gap-3 rounded-xl bg-white/80 px-4 py-3", ring)}>
                <Icon
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-[#df6a12]"
                  strokeWidth={1.75}
                />
                <div>
                  <p className="text-[0.92rem] font-semibold text-[#3b150b]">{t(`points.${key}.title`)}</p>
                  <p className="mt-0.5 text-[0.82rem] leading-snug text-ink-soft">
                    {t(`points.${key}.text`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <figure className="mt-5 rounded-xl border-l-[3px] border-saffron-deep bg-sand/50 px-4 py-3">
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

          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 rounded-lg bg-[#c9471a] px-4 py-2 text-[0.85rem] font-semibold text-ivory shadow-[0_10px_24px_-12px_rgb(201_71_26/0.8)] transition-colors duration-300 hover:bg-maroon"
            >
              {t("ctaStory")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/hisaab"
              className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-ink/80 px-4 py-2 text-[0.85rem] font-semibold text-ink transition-colors duration-300 hover:bg-ink hover:text-ivory"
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
