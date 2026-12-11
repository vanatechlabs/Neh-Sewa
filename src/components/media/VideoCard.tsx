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

/** Poster card for a helper's video or testimonial. */
export function VideoCard({ helper, onPlay, className }: VideoCardProps) {
  const t = useTranslations("helpers");
  const locale = useLocale();
  const name = tx(helper.name, locale);
  const hasCaptions = Boolean(helper.captions?.en || helper.captions?.hi);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[26px] bg-night text-ivory shadow-warm-lg",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onPlay(helper)}
        data-cursor="play"
        aria-label={t("watch", { name })}
        className="relative block aspect-[4/5] w-full overflow-hidden"
      >
        <Artwork
          media={helper.poster}
          className="h-full w-full"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
          sizes="(min-width: 1024px) 30vw, 80vw"
          hideChip
        />
        <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(23_16_11/0.85)_10%,transparent_60%)]" />
        <span className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ivory/90 text-ink shadow-warm transition-transform duration-500 ease-out-expo group-hover:scale-110">
          <Play aria-hidden="true" className="ml-0.5 size-6 fill-current" />
        </span>
        {helper.demo && <DemoBadge className="absolute top-4 left-4" />}
        {hasCaptions && (
          <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-night/70 px-2.5 py-1 text-xs font-semibold">
            <Captions aria-hidden="true" className="size-3.5" />
            {t("captions")}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 p-5 text-left">
          <span className="block text-xl font-extrabold">{name}</span>
          <span className="mt-0.5 block text-sm text-sand/80">
            {t(helper.role)} · {tx(helper.city, locale)}
          </span>
        </span>
      </button>
      <p className="flex-1 p-5 pt-4 text-[0.95rem] leading-relaxed text-sand/85">
        “{tx(helper.quote, locale)}”
      </p>
    </article>
  );
}
