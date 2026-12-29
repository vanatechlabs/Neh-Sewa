"use client";

import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionHeader } from "@/components/home/SectionHeader";
import { VideoCard } from "@/components/media/VideoCard";
import { VideoModal } from "@/components/media/VideoModal";
import type { Helper } from "@/types";

const arrow =
  "grid size-10 place-items-center rounded-full border border-ink/20 bg-white/70 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory disabled:pointer-events-none disabled:opacity-35";

function Carousel({ items }: { items: Helper[] }) {
  const t = useTranslations("helpers");
  const tc = useTranslations("common");
  const [playing, setPlaying] = useState<Helper | null>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });
  const [viewportRef, api] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps" });

  useEffect(() => {
    if (!api) return;
    const update = () => setEdges({ prev: api.canScrollPrev(), next: api.canScrollNext() });
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  return (
    <>
      <div
        ref={viewportRef}
        className="-mx-2 mt-6 overflow-hidden pb-1"
        role="region"
        aria-roledescription="carousel"
        aria-label={t("eyebrow")}
      >
        <div className="flex touch-pan-y">
          {items.map((helper, i) => (
            <div
              key={helper.id}
              className="min-w-0 shrink-0 grow-0 basis-[82%] px-2 sm:basis-1/2 lg:basis-1/4"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${items.length}`}
            >
              <VideoCard helper={helper} onPlay={setPlaying} />
            </div>
          ))}
        </div>
      </div>

      {(edges.prev || edges.next) && (
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => api?.scrollPrev()}
            disabled={!edges.prev}
            aria-label={tc("previous")}
            className={arrow}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => api?.scrollNext()}
            disabled={!edges.next}
            aria-label={tc("next")}
            className={arrow}
          >
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      <VideoModal helper={playing} onClose={() => setPlaying(null)} />
    </>
  );
}

/** Words from helpers. Hidden in production until real people have agreed to be shown. */
export function HelpersCarousel({ number = "07", items }: { number?: string; items: Helper[] }) {
  const t = useTranslations("helpers");
  if (items.length === 0) return null;

  return (
    // z-[6] keeps the home page thread (z-[5]) behind this section.
    <section className="relative isolate z-[6] bg-[linear-gradient(180deg,#fdf6ec_0%,#fbf1e4_100%)] py-9 md:py-11">
      <div className="container-x">
        <SectionHeader number={number} eyebrow={t("eyebrow")} title={t("title")} text={t("text")} />
        <Carousel items={items} />
      </div>
    </section>
  );
}
