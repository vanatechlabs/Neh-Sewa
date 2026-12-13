"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, Expand, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { demoGallery, galleryItems } from "@/data/gallery";
import { LazyLightbox as Lightbox } from "@/components/gallery/LazyLightbox";
import { Reveal } from "@/components/motion/Reveal";
import { DemoBadge } from "@/components/ui/DemoBadge";
import type { CauseId, GalleryItem } from "@/types";
import { cn, tx, withDemo } from "@/lib/utils";

/** Placement per tile: large first photo; on desktop it fills the left half, four photos beside it. */
const PLACE = [
  "col-span-2 row-span-2 lg:[grid-area:m]",
  "lg:[grid-area:a]",
  "lg:[grid-area:b]",
  "lg:[grid-area:c]",
  "lg:[grid-area:d]",
];
const tag: Record<CauseId, string> = {
  ann: "bg-saffron text-night",
  vastra: "bg-maroon text-ivory",
  gau: "bg-leaf text-ivory",
};

function imageSrc(item: GalleryItem) {
  return item.type === "video" ? (item.poster ?? item.src) : item.src;
}

function Tile({ item, big, onOpen }: { item: GalleryItem; big: boolean; onOpen: () => void }) {
  const t = useTranslations("galleryShowcase");
  const tc = useTranslations("causes");
  const locale = useLocale();
  const src = imageSrc(item);
  return (
    <button
      type="button"
      onClick={onOpen}
      data-cursor="view"
      aria-label={t("open", { caption: tx(item.caption, locale) })}
      className="group relative block h-full w-full overflow-hidden rounded-2xl bg-night text-left shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)]"
    >
      <Image
        src={src}
        alt={tx(item.alt, locale)}
        fill
        sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
        unoptimized={src.endsWith(".svg")}
        className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(23_16_11/0.72)_0%,rgb(23_16_11/0.15)_45%,transparent_70%)]" />
      <span className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
        <span className={cn("rounded-full px-2 py-0.5 text-[0.62rem] font-bold", tag[item.cause])}>
          {tc(item.cause)}
        </span>
        {item.demo && <DemoBadge />}
      </span>
      <span className="absolute top-2.5 right-2.5 grid size-8 scale-90 place-items-center rounded-full bg-ivory/90 text-ink opacity-0 transition-[opacity,scale] duration-300 group-hover:scale-100 group-hover:opacity-100">
        {item.type === "video" ? (
          <Play aria-hidden="true" className="size-3.5 fill-current" />
        ) : (
          <Expand aria-hidden="true" className="size-3.5" />
        )}
      </span>
      <span
        className={cn(
          "absolute inset-x-3 bottom-2.5 font-medium text-ivory",
          big
            ? "text-[1.05rem] md:inset-x-4 md:bottom-4 md:font-serif md:text-[1.35rem]"
            : "text-[0.8rem] leading-snug",
        )}
      >
        {tx(item.caption, locale)}
      </span>
    </button>
  );
}

/** A compact photo grid: one large photo with four beside it; each opens the lightbox. */
function Showcase({ items, number }: { items: GalleryItem[]; number: string }) {
  const t = useTranslations("galleryShowcase");
  const [open, setOpen] = useState(-1);
  const shown = items.slice(0, PLACE.length);

  return (
    // z-[6] keeps the home page thread (z-[5]) behind this section.
    <section className="relative isolate z-[6] bg-ivory py-9 md:py-11">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2.5 text-[0.78rem] font-bold tracking-[0.2em] text-saffron-deep uppercase hi:text-base hi:tracking-normal">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
              <span className="tabular-nums">{number}</span>
              {t("eyebrow")}
              <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.55rem,2.8vw,2.2rem)] leading-[1.15] font-medium tracking-tight text-[#3b150b]">
              {t("title")}
            </h2>
            <p className="mt-2 text-[0.92rem] leading-relaxed font-medium text-ink-soft">{t("text")}</p>
          </div>
          <Link
            href="/gallery"
            className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white/70 px-4 py-2 text-[0.85rem] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
          >
            {t("cta")}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {/* Photo grid */}
        <Reveal
          stagger
          className="mt-6 grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] lg:h-[clamp(22rem,52vh,27rem)] lg:auto-rows-auto lg:grid-cols-4 lg:grid-rows-2 lg:gap-4 lg:[grid-template-areas:'m_m_a_b'_'m_m_c_d']"
        >
          {shown.map((item, i) => (
            <div key={item.id} className={PLACE[i]}>
              <Tile item={item} big={i === 0} onOpen={() => setOpen(items.indexOf(item))} />
            </div>
          ))}
        </Reveal>
      </div>

      <Lightbox items={items} index={open} onClose={() => setOpen(-1)} />
    </section>
  );
}

/** Photos from the drives. Hidden in production until real photos are added to src/data/gallery.ts. */
export function GalleryShowcase({ number = "06" }: { number?: string }) {
  const items = withDemo(galleryItems, demoGallery);
  if (items.length === 0) return null;
  return <Showcase items={items} number={number} />;
}
