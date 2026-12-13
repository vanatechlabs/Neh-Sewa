"use client";

import { useRef } from "react";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { demoWork, recentWork } from "@/data/gallery";
import { Artwork } from "@/components/ui/Artwork";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { WorkItem } from "@/types";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { causeTone, cn, formatDate, toneClasses, tx, withDemo } from "@/lib/utils";

function WorkCard({ item }: { item: WorkItem }) {
  const locale = useLocale();
  const tc = useTranslations("causes");
  const tone = toneClasses[causeTone[item.cause]];
  return (
    <article className="group relative flex w-[78vw] shrink-0 snap-start flex-col sm:w-[46vw] lg:w-[28vw]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[24px]">
        <Artwork
          media={item.media}
          className="h-full w-full"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
          sizes="(min-width: 1024px) 28vw, 78vw"
          hideChip
        />
        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-3 py-1.5 text-sm font-bold text-ink">
          <CalendarDays aria-hidden="true" className="size-4 text-saffron-deep" />
          <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
        </span>
        {item.demo && <DemoBadge className="absolute top-4 right-4" />}
      </div>
      <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-ink-soft">
        <span className={cn("size-2 rounded-full", tone.bg)} aria-hidden="true" />
        {tc(item.cause)}
      </div>
      <h3 className="mt-2 text-2xl font-bold text-ink">{tx(item.title, locale)}</h3>
      <p className="mt-1 inline-flex items-center gap-1.5 text-ink-soft">
        <MapPin aria-hidden="true" className="size-4" />
        {tx(item.place, locale)}
      </p>
    </article>
  );
}

function Track({ items, number }: { items: WorkItem[]; number: string }) {
  const t = useTranslations("recentWork");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        const track = root.current?.querySelector<HTMLElement>(".rw-track");
        const pin = root.current?.querySelector<HTMLElement>(".rw-pin");
        if (!track || !pin) return;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            pin: true,
            refreshPriority: 1,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });
        gsap.fromTo(
          ".rw-progress",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: pin,
              refreshPriority: 1,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-sand">
      <div className="rw-pin flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 lg:py-0">
        <div className="container-x flex flex-wrap items-end justify-between gap-8">
          <SectionHeading number={number} eyebrow={t("eyebrow")} title={t("title")} text={t("text")} />
          <Link
            href="/gallery"
            className="group inline-flex items-center gap-2 font-bold text-ink hover:text-maroon"
          >
            <span className="underline decoration-saffron decoration-2 underline-offset-8">
              {t("seeGallery")}
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
        <div
          className="rw-track mt-12 flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,3rem)] [scrollbar-width:none] gap-5 overflow-x-auto px-[clamp(1rem,4vw,3rem)] pb-4 lg:mt-14 lg:snap-none lg:overflow-visible lg:pr-[20vw] [&::-webkit-scrollbar]:hidden"
          tabIndex={0}
          aria-label={t("eyebrow")}
          data-cursor="drag"
        >
          {items.map((item) => (
            <WorkCard key={item.id} item={item} />
          ))}
        </div>
        <div className="container-x mt-8 hidden lg:block">
          <div className="h-0.5 w-full overflow-hidden rounded-full bg-ink/10">
            <div className="rw-progress h-full origin-left bg-maroon" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pinned horizontal scroll of recent drives with date and place. */
export function RecentWork({ number = "09" }: { number?: string }) {
  const items = withDemo(recentWork, demoWork);
  if (items.length === 0) return null;
  return <Track items={items} number={number} />;
}
