"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { demoGallery, galleryItems } from "@/data/gallery";
import { LazyLightbox as Lightbox } from "@/components/gallery/LazyLightbox";
import { Reveal } from "@/components/motion/Reveal";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { GalleryItem } from "@/types";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn, tx, withDemo } from "@/lib/utils";

/** Grid area for each of the 7 bento tiles; "m" is the centre tile. */
const AREAS = ["m", "a", "b", "c", "d", "e", "f"] as const;
/** Where each tile flies in from (vw, vh, deg). Hand-tuned, deterministic. */
const FROM = [
  { x: 0, y: 70, r: 0 },
  { x: -60, y: -40, r: -14 },
  { x: 10, y: -70, r: 8 },
  { x: 60, y: -45, r: 12 },
  { x: -70, y: 30, r: 10 },
  { x: 70, y: 35, r: -10 },
  { x: 5, y: 80, r: -6 },
];

function imageSrc(item: GalleryItem) {
  return item.type === "video" ? (item.poster ?? item.src) : item.src;
}

function Tile({
  item,
  onOpen,
  className,
  sizes,
  priority,
}: {
  item: GalleryItem;
  onOpen: () => void;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  const t = useTranslations("galleryShowcase");
  const locale = useLocale();
  const src = imageSrc(item);
  return (
    <button
      type="button"
      onClick={onOpen}
      data-cursor="view"
      aria-label={t("open", { caption: tx(item.caption, locale) })}
      className={cn("group relative block overflow-hidden rounded-[22px] bg-night", className)}
    >
      <Image
        src={src}
        alt={tx(item.alt, locale)}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={src.endsWith(".svg")}
        className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
      />
      {item.type === "video" && (
        <span className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-ivory/90 text-ink">
          <Play aria-hidden="true" className="size-4 fill-current" />
        </span>
      )}
      {item.demo && <DemoBadge className="absolute top-3 left-3" />}
    </button>
  );
}

function Showcase({ items, number }: { items: GalleryItem[]; number: string }) {
  const t = useTranslations("galleryShowcase");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(-1);
  const bento = items.slice(0, 7);
  const canBento = bento.length === 7;
  const rowA = [...items, ...items].slice(0, 6);
  const rowB = [...items.slice(3), ...items, ...items].slice(0, 6);
  const centre = bento[0];

  useGSAP(
    () => {
      const scope = root.current;
      if (!scope || !canBento) return;
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        const pin = scope.querySelector<HTMLElement>(".gs-pin");
        const centreTile = scope.querySelector<HTMLElement>(".gs-tile-m");
        const tiles = gsap.utils.toArray<HTMLElement>(".gs-tile", scope);
        if (!pin || !centreTile) return;

        const tileInset = () => {
          const w = pin.offsetWidth;
          const h = pin.offsetHeight;
          const bentoEl = centreTile.offsetParent as HTMLElement | null;
          const left = centreTile.offsetLeft + (bentoEl?.offsetLeft ?? 0);
          const top = centreTile.offsetTop + (bentoEl?.offsetTop ?? 0);
          const right = w - left - centreTile.offsetWidth;
          const bottom = h - top - centreTile.offsetHeight;
          return `inset(${top}px ${right}px ${bottom}px ${left}px round 22px)`;
        };

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: pin,
            pin: true,
            start: "top top",
            end: "+=320%",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // 1. Seven tiles fly in and assemble.
        tiles.forEach((tile, i) => {
          const from = FROM[i];
          tl.fromTo(
            tile,
            {
              xPercent: 0,
              x: () => (from.x * window.innerWidth) / 100,
              y: () => (from.y * window.innerHeight) / 100,
              rotate: from.r,
              scale: 0.55,
              opacity: 0,
            },
            { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, duration: 1 },
            i === 0 ? 0.35 : (i - 1) * 0.07,
          );
        });
        tl.to({}, { duration: 0.3 });

        // 2. The centre image opens to full screen with its caption.
        tl.set(".gs-full", { autoAlpha: 1, clipPath: tileInset }, ">");
        tl.to(".gs-full", { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 1.1 }, ">");
        tl.to(".gs-tile:not(.gs-tile-m)", { scale: 0.85, opacity: 0, duration: 0.8, stagger: 0.03 }, "<");
        tl.fromTo(".gs-caption", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5 }, "-=0.4");
        tl.to({}, { duration: 0.35 });

        // 3. Two rows drift past in opposite directions.
        tl.to(".gs-full", { autoAlpha: 0, scale: 1.08, duration: 0.7 }, ">");
        tl.set(".gs-tile-m", { opacity: 0 }, "<");
        tl.fromTo(".gs-rows", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, "<+0.15");
        tl.fromTo(".gs-row-a", { xPercent: 4 }, { xPercent: -28, ease: "none", duration: 1.6 }, "<");
        tl.fromTo(".gs-row-b", { xPercent: -28 }, { xPercent: 4, ease: "none", duration: 1.6 }, "<");
      });
    },
    { scope: root, dependencies: [canBento] },
  );

  const openItem = (item: GalleryItem) => setOpen(items.indexOf(item));

  return (
    <section ref={root} className="relative bg-ivory pt-24 md:pt-36">
      <div className="container-x flex flex-wrap items-end justify-between gap-8 pb-12 md:pb-16">
        <SectionHeading number={number} eyebrow={t("eyebrow")} title={t("title")} text={t("text")} />
        <Link
          href="/gallery"
          className="group inline-flex items-center gap-2 font-bold text-ink hover:text-maroon"
        >
          <span className="underline decoration-saffron decoration-2 underline-offset-8">{t("cta")}</span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      </div>

      {/* Desktop: pinned bento */}
      {canBento && (
        <div className="gs-pin relative hidden h-[100svh] overflow-hidden bg-ivory lg:block">
          <div className="container-x absolute inset-0 grid grid-cols-4 grid-rows-[1fr_1.35fr_1fr] gap-4 py-[9svh] [grid-template-areas:'a_b_b_c'_'d_m_m_e'_'d_f_f_e']">
            {bento.map((item, i) => (
              <div
                key={item.id}
                className={cn("gs-tile relative", `gs-tile-${AREAS[i]}`)}
                style={{ gridArea: AREAS[i] }}
              >
                <Tile
                  item={item}
                  onOpen={() => openItem(item)}
                  className="absolute inset-0 h-full w-full"
                  sizes={AREAS[i] === "m" ? "50vw" : "25vw"}
                />
              </div>
            ))}
          </div>

          {/* Full-screen centre image */}
          <div className="gs-full invisible absolute inset-0 opacity-0">
            <button
              type="button"
              onClick={() => openItem(centre)}
              data-cursor="view"
              aria-label={t("open", { caption: tx(centre.caption, locale) })}
              className="absolute inset-0 h-full w-full"
            >
              <Image
                src={imageSrc(centre)}
                alt=""
                fill
                sizes="100vw"
                unoptimized={imageSrc(centre).endsWith(".svg")}
                className="object-cover"
              />
              <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(23_16_11/0.75),transparent_55%)]" />
            </button>
            <div className="gs-caption container-x pointer-events-none absolute inset-x-0 bottom-0 pb-14 text-ivory">
              <p className="eyebrow text-ember">{t("eyebrow")}</p>
              <p className="mt-4 max-w-3xl font-serif text-[clamp(2rem,4.5vw,4rem)] leading-tight font-medium">
                {tx(centre.caption, locale)}
              </p>
              {centre.demo && <DemoBadge className="mt-4" />}
            </div>
          </div>

          {/* Two drifting rows */}
          <div className="gs-rows invisible absolute inset-0 flex flex-col justify-center gap-5 opacity-0">
            {[rowA, rowB].map((row, r) => (
              <div key={r} className={cn("flex w-max gap-5 pl-[6vw]", r === 0 ? "gs-row-a" : "gs-row-b")}>
                {row.map((item, i) => (
                  <Tile
                    key={`${item.id}-${r}-${i}`}
                    item={item}
                    onOpen={() => openItem(item)}
                    className="aspect-[4/3] w-[24vw] shrink-0"
                    sizes="24vw"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mobile and tablet: two-column masonry */}
      <div className={cn("container-x pb-24 md:pb-32", canBento && "lg:hidden")}>
        <Reveal stagger className="columns-2 gap-3 md:gap-4 lg:columns-3 [&>*]:mb-3 md:[&>*]:mb-4">
          {items.slice(0, 8).map((item) => (
            <div
              key={item.id}
              className="break-inside-avoid"
              style={{ aspectRatio: `${item.width} / ${item.height}` }}
            >
              <Tile item={item} onOpen={() => openItem(item)} className="h-full w-full" sizes="50vw" />
            </div>
          ))}
        </Reveal>
      </div>

      <Lightbox items={items} index={open} onClose={() => setOpen(-1)} />
    </section>
  );
}

/** Pinned bento: seven photos assemble, the centre one opens to full screen, then two rows drift past. */
export function GalleryShowcase({ number = "06" }: { number?: string }) {
  const items = withDemo(galleryItems, demoGallery);
  if (items.length === 0) return null;
  return <Showcase items={items} number={number} />;
}
