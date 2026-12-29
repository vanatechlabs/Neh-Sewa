"use client";

import { Captions, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Helper } from "@/types";
import { Artwork } from "@/components/ui/Artwork";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { cn, tx } from "@/lib/utils";

interface VideoCardProps {
  helper: Helper;
  onPlay: (helper: Helper) => void;
  className?: string;
}

/** A helper's photo and words. The photo plays their video when there is one. */
export function VideoCard({ helper, onPlay, className }: VideoCardProps) {
  const t = useTranslations("helpers");
  const locale = useLocale();
  const name = tx(helper.name, locale);
  const hasCaptions = Boolean(helper.captions?.en || helper.captions?.hi);

  const photo = (
    <Artwork
      media={helper.poster}
      className="h-full w-full"
      imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
      sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 80vw"
      hideChip
    />
  );

  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-ink/[0.07] bg-white p-3 shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)]",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        {helper.video ? (
          <button
            type="button"
            onClick={() => onPlay(helper)}
            data-cursor="play"
            aria-label={t("watch", { name })}
            className="block h-full w-full"
          >
            {photo}
            <span className="absolute right-2.5 bottom-2.5 grid size-10 place-items-center rounded-full bg-ivory/95 text-[#c9471a]">
              <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
            </span>
          </button>
        ) : (
          photo
        )}
        {helper.demo && <DemoBadge className="absolute top-2.5 left-2.5" />}
        {hasCaptions && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-night/70 px-2 py-0.5 text-[0.68rem] font-semibold text-ivory">
            <Captions aria-hidden="true" className="size-3.5" />
            {t("captions")}
          </span>
        )}
      </div>
      <p className="mt-3 flex-1 px-1 text-[0.88rem] leading-relaxed text-ink-soft">
        “{tx(helper.quote, locale)}”
      </p>
      <div className="mt-3 border-t border-ink/10 px-1 pt-2.5 pb-1">
        <h3 className="font-serif text-[1.1rem] leading-tight font-medium text-[#3b150b]">{name}</h3>
        <p className="mt-0.5 text-[0.78rem] font-medium text-saffron-deep">
          {t(helper.role)} · {tx(helper.city, locale)}
        </p>
      </div>
    </article>
  );
}
