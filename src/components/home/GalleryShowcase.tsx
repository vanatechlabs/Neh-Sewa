"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, Expand, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { demoGallery, galleryItems } from "@/data/gallery";
import { LazyLightbox as Lightbox } from "@/components/gallery/LazyLightbox";
import { DemoBadge } from "@/components/ui/DemoBadge";
import type { CauseId, GalleryItem } from "@/types";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn, tx, withDemo } from "@/lib/utils";

/** Placement per tile: large first photo; on desktop it fills the left half, four photos beside it. */
const PLACE = [
  "col-span-2 row-span-2 lg:[grid-area:m]",
  "lg:[grid-area:a]",
  "lg:[grid-area:b]",
  "lg:[grid-area:c]",
  "lg:[grid-area:d]",
];
/** Where each tile flies in from on desktop (vw, vh, deg). Hand-tuned, deterministic. */
const FROM = [
  { x: -8, y: 55, r: -4 },
  { x: 55, y: -45, r: 12 },
  { x: 70, y: 10, r: -10 },
  { x: 45, y: 60, r: 8 },
  { x: 75, y: 50, r: -12 },
];
const DESKTOP = `${MOTION_OK} and (min-width: 1024px) and (min-height: 560px)`;
const OTHER = `${MOTION_OK} and (max-width: 1023px), ${MOTION_OK} and (max-height: 559px)`;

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

/** A compact photo grid (one large photo, four beside it) with a pinned scroll animation on desktop. */
function Showcase({ items, number }: { items: GalleryItem[]; number: string }) {
  const t = useTranslations("galleryShowcase");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(-1);
  const shown = items.slice(0, PLACE.length);
  const centre = shown[0];
  const rowA = [...items, ...items].slice(0, 6);
  const rowB = [...items.slice(3), ...items, ...items].slice(0, 6);

  useGSAP(
    () => {
      const scope = root.current;
      if (!scope) return;
      const mm = gsap.matchMedia();

      // Desktop: the grid pins under the navbar. The photos fly in and assemble, the large
      // one opens to fill the grid with its caption, then two rows drift past.
      mm.add(DESKTOP, () => {
        const stage = scope.querySelector<HTMLElement>(".gs-stage");
        const big = scope.querySelector<HTMLElement>(".gs-tile-0");
        const tiles = gsap.utils.toArray<HTMLElement>(".gs-tile", scope);
        if (!stage || !big) return;
        const bigInset = () => {
          const right = stage.offsetWidth - big.offsetLeft - big.offsetWidth;
          const bottom = stage.offsetHeight - big.offsetTop - big.offsetHeight;
          return `inset(${big.offsetTop}px ${right}px ${bottom}px ${big.offsetLeft}px round 16px)`;
        };

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: stage,
            pin: true,
            refreshPriority: 2,
            start: "top top+=100",
            end: "+=180%",
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // 1. The photos fly in and assemble.
        tiles.forEach((tile, i) => {
          const from = FROM[i] ?? FROM[0];
          tl.fromTo(
            tile,
            {
              x: () => (from.x * window.innerWidth) / 100,
              y: () => (from.y * window.innerHeight) / 100,
              rotate: from.r,
              scale: 0.6,
              opacity: 0,
            },
            { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, duration: 1 },
            i * 0.08,
          );
        });
        tl.to({}, { duration: 0.3 });

        // 2. The large photo opens to fill the grid, with its caption.
        tl.set(".gs-full", { autoAlpha: 1, clipPath: bigInset }, ">");
        tl.to(".gs-full", { clipPath: "inset(0px 0px 0px 0px round 16px)", duration: 1 }, ">");
        tl.to(".gs-tile:not(.gs-tile-0)", { scale: 0.88, opacity: 0, duration: 0.7, stagger: 0.03 }, "<");
        tl.fromTo(".gs-caption", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5 }, "-=0.4");
        tl.to({}, { duration: 0.3 });

        // 3. Two rows of photos drift past in opposite directions.
        tl.to(".gs-full", { autoAlpha: 0, scale: 1.05, duration: 0.6 }, ">");
        tl.set(".gs-tile-0", { opacity: 0 }, "<");
        tl.fromTo(".gs-rows", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, "<+0.1");
        tl.fromTo(".gs-row-a", { xPercent: 2 }, { xPercent: -30, ease: "none", duration: 1.5 }, "<");
        tl.fromTo(".gs-row-b", { xPercent: -30 }, { xPercent: 2, ease: "none", duration: 1.5 }, "<");
      });

      // Phones and short windows: each photo rises in as it scrolls into view.
      mm.add(OTHER, () => {
        const tiles = gsap.utils.toArray<HTMLElement>(".gs-tile", scope);
        gsap.set(tiles, { opacity: 0, y: 40 });
        const triggers = ScrollTrigger.batch(tiles, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }),
        });
        return () => triggers.forEach((trigger) => trigger.kill());
      });
    },
    { scope: root },
  );

  return (
    // z-[6] keeps the home page thread (z-[5]) behind this section.
    <section ref={root} className="relative isolate z-[6] overflow-hidden bg-ivory py-9 md:py-11">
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

        {/* Photo grid (pinned and animated on desktop) */}
        <div className="gs-stage relative mt-6">
          <div className="grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] lg:h-[clamp(22rem,52vh,27rem)] lg:auto-rows-auto lg:grid-cols-4 lg:grid-rows-2 lg:gap-4 lg:[grid-template-areas:'m_m_a_b'_'m_m_c_d'] deck:h-[clamp(22rem,calc(100svh_-_8.5rem),36rem)]">
            {shown.map((item, i) => (
              <div key={item.id} className={cn("gs-tile", `gs-tile-${i}`, PLACE[i])}>
                <Tile item={item} big={i === 0} onOpen={() => setOpen(items.indexOf(item))} />
              </div>
            ))}
          </div>

          {/* The large photo, opened to fill the grid */}
          <div className="gs-full invisible absolute inset-0 hidden overflow-hidden rounded-2xl opacity-0 lg:block">
            <button
              type="button"
              onClick={() => setOpen(items.indexOf(centre))}
              data-cursor="view"
              aria-label={t("open", { caption: tx(centre.caption, locale) })}
              className="absolute inset-0 h-full w-full"
            >
              <Image
                src={imageSrc(centre)}
                alt=""
                fill
                sizes="90vw"
                unoptimized={imageSrc(centre).endsWith(".svg")}
                className="object-cover"
              />
              <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(23_16_11/0.75),transparent_55%)]" />
            </button>
            <div className="gs-caption pointer-events-none absolute inset-x-0 bottom-0 px-7 pb-6 text-ivory">
              <p className="text-[0.75rem] font-bold tracking-[0.2em] text-ember uppercase hi:text-sm hi:tracking-normal">
                {t("eyebrow")}
              </p>
              <p className="mt-2 max-w-3xl font-serif text-[clamp(1.6rem,3vw,2.6rem)] leading-tight font-medium">
                {tx(centre.caption, locale)}
              </p>
              {centre.demo && <DemoBadge className="mt-3" />}
            </div>
          </div>

          {/* Two rows that drift past */}
          <div className="gs-rows invisible absolute inset-0 hidden flex-col justify-center gap-4 overflow-hidden opacity-0 lg:flex">
            {[rowA, rowB].map((row, r) => (
              <div
                key={r}
                className={cn("flex h-[calc(50%-0.5rem)] w-max gap-4", r === 0 ? "gs-row-a" : "gs-row-b")}
              >
                {row.map((item, i) => (
                  <div key={`${item.id}-${r}-${i}`} className="aspect-[4/3] h-full shrink-0">
                    <Tile item={item} big={false} onOpen={() => setOpen(items.indexOf(item))} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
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
