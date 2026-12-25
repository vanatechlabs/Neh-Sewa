"use client";

import { useRef, useState } from "react";
import { Captions, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Helper, HelperRole } from "@/types";
import { FilterTabs, type FilterOption } from "@/components/gallery/FilterTabs";
import { Artwork } from "@/components/ui/Artwork";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn, tx } from "@/lib/utils";
import { VideoModal } from "./VideoModal";

type RoleFilter = HelperRole | "all";

/** Panels side by side on a large screen; more stories start a new row. */
const PER_ROW = 5;

/**
 * Stories with a role filter. On large screens each row is a set of tall
 * photos and the one being pointed at opens to show the person's words.
 * On small screens they are cards to swipe through.
 */
export function StoriesGrid({ items }: { items: Helper[] }) {
  const t = useTranslations("storiesPage");
  const th = useTranslations("helpers");
  const tc = useTranslations("common");
  const [role, setRole] = useState<RoleFilter>("all");
  const [playing, setPlaying] = useState<Helper | null>(null);

  const roles: HelperRole[] = ["volunteer", "donor", "partner", "receiver"];
  const options: FilterOption<RoleFilter>[] = [
    { value: "all", label: tc("all"), count: items.length },
    ...roles
      .map((r) => ({ value: r as RoleFilter, label: th(r), count: items.filter((i) => i.role === r).length }))
      .filter((o) => o.count > 0),
  ];
  const visible = role === "all" ? items : items.filter((item) => item.role === role);
  const rows = Array.from({ length: Math.ceil(visible.length / PER_ROW) }, (_, i) =>
    visible.slice(i * PER_ROW, (i + 1) * PER_ROW),
  );

  return (
    <>
      <FilterTabs options={options} value={role} onChange={setRole} label={t("filterLabel")} />
      <div className="-mx-[var(--sg-bleed)] mt-6 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-[var(--sg-bleed)] pb-3 [--sg-bleed:1rem] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {rows.map((row, i) => (
          <StoryRow key={`${role}-${i}`} row={row} onPlay={setPlaying} />
        ))}
      </div>
      <VideoModal helper={playing} onClose={() => setPlaying(null)} />
    </>
  );
}

function StoryRow({ row, onPlay }: { row: Helper[]; onPlay: (helper: Helper) => void }) {
  const t = useTranslations("helpers");
  const locale = useLocale();
  const root = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const once = { trigger: root.current, start: "top 85%", once: true };
        gsap.from(".sg-panel", {
          clipPath: "inset(100% 0% 0% 0% round 24px)",
          duration: 1.1,
          ease: "power3.inOut",
          stagger: 0.1,
          clearProps: "clipPath",
          scrollTrigger: once,
        });
        gsap.from(".sg-photo", {
          scale: 1.3,
          duration: 1.8,
          ease: "power2.out",
          stagger: 0.1,
          clearProps: "transform",
          scrollTrigger: once,
        });
      });
    },
    { scope: root },
  );

  return (
    <ul ref={root} className="flex shrink-0 gap-3 lg:h-[27rem]">
      {row.map((helper, i) => {
        const name = tx(helper.name, locale);
        const active = i === open;
        return (
          <li
            key={helper.id}
            onPointerEnter={() => setOpen(i)}
            className={cn(
              "sg-panel group relative isolate h-[25rem] w-[min(78vw,20rem)] shrink-0 snap-center overflow-hidden rounded-3xl bg-night text-ivory lg:h-full lg:w-auto lg:shrink lg:basis-0",
              "transition-[flex-grow] duration-[900ms] ease-out-expo motion-reduce:transition-none",
              active ? "lg:grow-[3.4]" : "lg:grow",
            )}
          >
            <div className="sg-photo absolute inset-0 -z-20">
              <Artwork
                media={helper.poster}
                className="h-full w-full"
                imgClassName={cn(
                  "transition-transform duration-[1400ms] ease-out-expo motion-reduce:transition-none",
                  active ? "lg:scale-100" : "lg:scale-110",
                )}
                sizes="(min-width: 1024px) 45vw, 78vw"
                hideChip
              />
            </div>
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(23_16_11/0.94)_8%,rgb(23_16_11/0.55)_42%,transparent_72%)]"
            />
            <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
              <span className="grid size-11 place-items-center rounded-full bg-ivory/90 text-ink transition-colors duration-500 group-hover:bg-saffron">
                <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
              </span>
              <span className="flex items-center gap-2">
                {(helper.captions?.en || helper.captions?.hi) && (
                  <Captions aria-label={t("captions")} className="size-5" />
                )}
                {helper.demo && <DemoBadge />}
              </span>
            </div>
            <div className="absolute inset-x-5 bottom-5">
              {/* Grid rows animate the height, the fixed width keeps lines from re-wrapping as the panel opens. */}
              <div
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-700 ease-out-expo motion-reduce:transition-none",
                  active ? "lg:grid-rows-[1fr] lg:opacity-100" : "lg:grid-rows-[0fr] lg:opacity-0",
                )}
              >
                <blockquote className="overflow-hidden font-serif text-lg leading-snug text-ivory lg:w-[24rem] lg:text-2xl hi:leading-[1.5]">
                  “{tx(helper.quote, locale)}”<span className="block h-4" />
                </blockquote>
              </div>
              <p className="text-lg leading-tight font-bold">{name}</p>
              <p className="mt-1 text-sm text-sand/85">
                {t(helper.role)} · {tx(helper.city, locale)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onPlay(helper)}
              onFocus={() => setOpen(i)}
              data-cursor="play"
              aria-label={t("watch", { name })}
              className="absolute inset-0 rounded-3xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-saffron"
            />
          </li>
        );
      })}
    </ul>
  );
}
