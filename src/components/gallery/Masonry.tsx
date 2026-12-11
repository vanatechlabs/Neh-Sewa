"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { CauseId, GalleryItem } from "@/types";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Flip, gsap, useGSAP } from "@/lib/gsap";
import { cn, tx } from "@/lib/utils";
import { FilterTabs, type FilterOption } from "./FilterTabs";
import { LazyLightbox as Lightbox } from "./LazyLightbox";

type Filter = "all" | CauseId | "videos";

function matches(item: GalleryItem, filter: Filter) {
  if (filter === "all") return true;
  if (filter === "videos") return item.type === "video";
  return item.cause === filter;
}

/** Filterable masonry. Filtering animates with GSAP Flip; clicking opens the lightbox. */
export function Masonry({ items }: { items: GalleryItem[] }) {
  const t = useTranslations("galleryPage");
  const tc = useTranslations("causes");
  const tCommon = useTranslations("common");
  const ts = useTranslations("galleryShowcase");
  const locale = useLocale();
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState(-1);

  const visible = items.filter((item) => matches(item, filter));
  const options: FilterOption<Filter>[] = (["all", "ann", "vastra", "gau", "videos"] as const).map(
    (value) => ({
      value,
      label: value === "all" ? tCommon("all") : value === "videos" ? t("videos") : tc(value),
      count: items.filter((item) => matches(item, value)).length,
    }),
  );

  const changeFilter = (next: Filter) => {
    if (next === filter) return;
    if (grid.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flipState.current = Flip.getState(grid.current.querySelectorAll(".m-item"));
    }
    setFilter(next);
  };

  // After the DOM updates, animate from the recorded positions.
  useGSAP(
    () => {
      const state = flipState.current;
      if (!state) return;
      flipState.current = null;
      Flip.from(state, {
        duration: 0.7,
        ease: "power3.inOut",
        absolute: true,
        stagger: 0.02,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.15 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4 }),
      });
    },
    { scope: grid, dependencies: [filter], revertOnUpdate: false },
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterTabs options={options} value={filter} onChange={changeFilter} label={t("filterLabel")} />
      </div>

      <div ref={grid} className="mt-10 columns-2 gap-3 sm:gap-4 lg:columns-3 xl:columns-4">
        {items.map((item, index) => {
          const show = matches(item, filter);
          const src = item.type === "video" ? (item.poster ?? item.src) : item.src;
          return (
            <div
              key={item.id}
              className={cn("m-item mb-3 break-inside-avoid sm:mb-4", !show && "hidden")}
              aria-hidden={!show}
            >
              <button
                type="button"
                onClick={() => setOpen(index)}
                data-cursor="view"
                aria-label={ts("open", { caption: tx(item.caption, locale) })}
                className="group relative block w-full overflow-hidden rounded-[20px] bg-sand"
                style={{ aspectRatio: `${item.width} / ${item.height}` }}
              >
                <Image
                  src={src}
                  alt={tx(item.alt, locale)}
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw"
                  unoptimized={src.endsWith(".svg")}
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 translate-y-2 bg-[linear-gradient(0deg,rgb(23_16_11/0.8),transparent)] p-4 pt-10 text-left text-sm font-semibold text-ivory opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  {tx(item.caption, locale)}
                </span>
                {item.type === "video" && (
                  <span className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-ivory/90 text-ink">
                    <Play aria-hidden="true" className="size-4 fill-current" />
                  </span>
                )}
                {item.demo && <DemoBadge className="absolute top-3 left-3" />}
              </button>
            </div>
          );
        })}
      </div>

      {visible.length === 0 && <p className="mt-10 text-center text-ink-soft">{t("noMatch")}</p>}

      <Lightbox items={items} index={open} onClose={() => setOpen(-1)} />
    </>
  );
}
