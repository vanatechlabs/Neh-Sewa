"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import type { EmblaCarouselType, EmblaEventType } from "embla-carousel";
import Autoplay from "embla-carousel-autoplay";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { demoHelpers, helpers } from "@/data/helpers";
import { VideoCard } from "@/components/media/VideoCard";
import { VideoModal } from "@/components/media/VideoModal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Helper } from "@/types";
import { clamp, cn, withDemo } from "@/lib/utils";

const TWEEN_BASE = 0.42;

function Carousel({ items }: { items: Helper[] }) {
  const t = useTranslations("helpers");
  const tc = useTranslations("common");
  const [playing, setPlaying] = useState<Helper | null>(null);
  const [selected, setSelected] = useState(0);
  const tweenNodes = useRef<HTMLElement[]>([]);
  const tweenFactor = useRef(0);

  const [viewportRef, api] = useEmblaCarousel(
    { loop: items.length > 2, align: "center", containScroll: false },
    [Autoplay({ delay: 5200, stopOnInteraction: true, stopOnMouseEnter: true, active: true })],
  );

  const setNodes = useCallback((embla: EmblaCarouselType) => {
    tweenNodes.current = embla
      .slideNodes()
      .map((node) => node.querySelector<HTMLElement>(".helper-scale") ?? node);
    tweenFactor.current = TWEEN_BASE * embla.scrollSnapList().length * 0.5;
  }, []);

  // The card nearest the centre is full size; neighbours shrink and dim.
  const tween = useCallback((embla: EmblaCarouselType, event?: EmblaEventType) => {
    const engine = embla.internalEngine();
    const progress = embla.scrollProgress();
    const inView = embla.slidesInView();
    const isScroll = event === "scroll";

    embla.scrollSnapList().forEach((snap, snapIndex) => {
      let diff = snap - progress;
      engine.slideRegistry[snapIndex].forEach((slideIndex) => {
        if (isScroll && !inView.includes(slideIndex)) return;
        if (engine.options.loop) {
          engine.slideLooper.loopPoints.forEach((loopItem) => {
            const target = loopItem.target();
            if (slideIndex === loopItem.index && target !== 0) {
              const sign = Math.sign(target);
              if (sign === -1) diff = snap - (1 + progress);
              if (sign === 1) diff = snap + (1 - progress);
            }
          });
        }
        const value = 1 - Math.abs(diff * tweenFactor.current);
        const node = tweenNodes.current[slideIndex];
        if (!node) return;
        node.style.transform = `scale(${clamp(value, 0.84, 1)})`;
        node.style.opacity = String(clamp(value, 0.55, 1));
      });
    });
  }, []);

  useEffect(() => {
    if (!api) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      api.plugins().autoplay?.stop();
    }
    setNodes(api);
    tween(api);
    const onSelect = () => setSelected(api.selectedScrollSnap());
    api
      .on("reInit", setNodes)
      .on("reInit", tween)
      .on("scroll", tween)
      .on("slideFocus", tween)
      .on("select", onSelect);
    return () => {
      api
        .off("reInit", setNodes)
        .off("reInit", tween)
        .off("scroll", tween)
        .off("slideFocus", tween)
        .off("select", onSelect);
    };
  }, [api, setNodes, tween]);

  const onPlay = (helper: Helper) => {
    api?.plugins().autoplay?.stop();
    setPlaying(helper);
  };

  return (
    <>
      <div
        ref={viewportRef}
        className="mt-14 overflow-hidden md:mt-20"
        data-cursor="drag"
        aria-roledescription="carousel"
      >
        <div className="flex touch-pan-y">
          {items.map((helper, i) => (
            <div
              key={helper.id}
              className="min-w-0 shrink-0 grow-0 basis-[78%] px-2 sm:basis-[46%] md:px-3 lg:basis-[30%]"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${items.length}`}
            >
              <div className="helper-scale h-full origin-center transition-[filter] duration-300">
                <VideoCard helper={helper} onPlay={onPlay} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-x mt-10 flex items-center justify-between gap-6">
        <div className="flex gap-2" role="group" aria-label={t("eyebrow")}>
          {items.map((helper, i) => (
            <button
              key={helper.id}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`${i + 1} / ${items.length}`}
              aria-current={selected === i ? "true" : undefined}
              className={cn(
                "h-2 rounded-full transition-[width,background-color] duration-500",
                selected === i ? "w-8 bg-saffron" : "w-2 bg-ivory/30 hover:bg-ivory/60",
              )}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => api?.scrollPrev()}
            aria-label={tc("previous")}
            className="grid size-12 place-items-center rounded-full border border-ivory/25 text-ivory hover:bg-ivory hover:text-ink"
          >
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => api?.scrollNext()}
            aria-label={tc("next")}
            className="grid size-12 place-items-center rounded-full bg-ivory text-ink hover:bg-saffron"
          >
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <VideoModal helper={playing} onClose={() => setPlaying(null)} />
    </>
  );
}

/** Video testimonials from helpers. Hidden in production until real, consented videos are added. */
export function HelpersCarousel({ number = "07" }: { number?: string }) {
  const t = useTranslations("helpers");
  const items = withDemo(helpers, demoHelpers);
  if (items.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-night py-24 text-ivory md:py-36">
      <div className="container-x">
        <SectionHeading
          number={number}
          eyebrow={t("eyebrow")}
          title={t("title")}
          text={t("text")}
          tone="dark"
        />
      </div>
      <Carousel items={items} />
    </section>
  );
}
