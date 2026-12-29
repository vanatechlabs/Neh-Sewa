import { CalendarDays, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SectionHeader } from "@/components/home/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import { DemoBadge } from "@/components/ui/DemoBadge";
import type { WorkItem } from "@/types";
import { causeTone, cn, formatDate, toneClasses, tx } from "@/lib/utils";

/** How many drives the home page shows; the gallery has the rest. */
const SHOWN = 4;

function WorkCard({ item }: { item: WorkItem }) {
  const locale = useLocale();
  const tc = useTranslations("causes");
  return (
    <article className="group flex flex-col rounded-2xl border border-ink/[0.07] bg-white p-3 shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <Artwork
          media={item.media}
          className="h-full w-full"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
          sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 92vw"
          hideChip
        />
        {item.demo && <DemoBadge className="absolute top-2.5 left-2.5" />}
      </div>
      <p className="mt-3 flex items-center gap-1.5 px-1 text-[0.75rem] font-semibold text-ink-soft">
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", toneClasses[causeTone[item.cause]].bg)}
        />
        {tc(item.cause)}
      </p>
      <h3 className="mt-1 px-1 font-serif text-[1.2rem] leading-tight font-medium tracking-tight text-[#3b150b]">
        {tx(item.title, locale)}
      </h3>
      <div className="mt-auto space-y-1 px-1 pt-2.5 pb-1 text-[0.8rem] text-ink-soft">
        <p className="flex items-center gap-1.5">
          <CalendarDays aria-hidden="true" className="size-3.5 shrink-0 text-saffron-deep" />
          <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
        </p>
        <p className="flex items-center gap-1.5">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-saffron-deep" />
          {tx(item.place, locale)}
        </p>
      </div>
    </article>
  );
}

/** The latest drives with date and place. Hidden in production until real drives are added. */
export function RecentWork({ number = "09", items }: { number?: string; items: WorkItem[] }) {
  const t = useTranslations("recentWork");
  if (items.length === 0) return null;

  return (
    <section className="relative isolate z-[6] bg-[linear-gradient(180deg,#fbf6ee_0%,#f8efe2_100%)] py-9 md:py-11">
      <div className="container-x">
        <SectionHeader
          number={number}
          eyebrow={t("eyebrow")}
          title={t("title")}
          text={t("text")}
          cta={{ href: "/gallery", label: t("seeGallery") }}
        />
        <Reveal stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, SHOWN).map((item) => (
            <WorkCard key={item.id} item={item} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
