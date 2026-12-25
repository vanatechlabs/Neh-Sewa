"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Media } from "@/types";
import { Link } from "@/i18n/navigation";
import { Artwork } from "@/components/ui/Artwork";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export interface Issue {
  href: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  dateLabel: string;
  minutes: string;
  cover: Media;
}

interface MagazineShelfProps {
  issues: Issue[];
  /** Tag on the newest post. */
  newest?: string;
  readMore: string;
}

/**
 * Posts as thin magazines. Their covers swing shut one by one as the shelf
 * scrolls in, and a cover opens on its spine when pointed at.
 */
export function MagazineShelf({ issues, newest, readMore }: MagazineShelfProps) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".ms-issue", root.current).forEach((issue, i) => {
          gsap.from(issue.querySelector(".ms-swing"), {
            rotationY: -105,
            duration: 1.5,
            delay: (i % 3) * 0.18,
            ease: "power3.inOut",
            clearProps: "transform",
            scrollTrigger: { trigger: issue, start: "top 82%", once: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <ul ref={root} className="grid gap-6 md:grid-cols-3 md:gap-6 lg:gap-9">
      {issues.map((issue, i) => (
        <li key={issue.href} className="ms-issue relative hover:z-10">
          <Link
            href={issue.href}
            className="group grid grid-cols-[38%_1fr] items-center gap-4 md:block"
            data-cursor="view"
          >
            <span className="relative block aspect-[3/4] [perspective:4200px] md:aspect-[4/5]">
              {/* The pages under the cover */}
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-r-lg bg-sand shadow-warm"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-x-0.5 translate-y-0.5 rounded-r-lg bg-[#efe4d2]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 flex flex-col justify-center rounded-r-lg bg-white bg-[linear-gradient(90deg,rgb(23_16_11/0.16),transparent_14%)] py-5 pr-6 pl-[30%]"
              >
                <span className="hidden font-serif text-lg leading-snug text-ink md:line-clamp-[8] lg:text-xl hi:leading-[1.5]">
                  {issue.excerpt}
                </span>
                <span className="mt-5 hidden items-center gap-1.5 font-bold text-maroon md:inline-flex">
                  {readMore}
                  <ArrowUpRight className="size-4" />
                </span>
              </span>
              {/* The cover, hinged on the left. The outer layer belongs to the scroll animation. */}
              <span className="ms-swing absolute inset-0 origin-left [transform-style:preserve-3d]">
                <span
                  className={cn(
                    "absolute inset-0 origin-left overflow-hidden rounded-r-lg shadow-warm transition-transform duration-[1100ms] ease-out-expo",
                    "motion-safe:md:group-focus-visible:[transform:rotateY(-78deg)] motion-safe:pointer-fine:md:group-hover:[transform:rotateY(-78deg)]",
                  )}
                >
                  <Artwork
                    media={issue.cover}
                    className="h-full w-full"
                    sizes="(min-width: 768px) 32vw, 40vw"
                    hideChip
                  />
                  {/* Fold beside the spine */}
                  <span className="absolute inset-0 bg-[linear-gradient(90deg,rgb(23_16_11/0.45),rgb(255_255_255/0.16)_3%,rgb(23_16_11/0.2)_6%,transparent_11%)]" />
                  {i === 0 && newest && (
                    <span className="absolute top-3 right-3 rounded-full bg-saffron px-2.5 py-1 text-xs font-bold text-night md:top-4 md:right-4 md:px-3">
                      {newest}
                    </span>
                  )}
                </span>
              </span>
            </span>

            <span className="block md:mt-6">
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-ink-soft md:text-sm">
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-maroon">{issue.category}</span>
                <time dateTime={issue.date}>{issue.dateLabel}</time>
                <span>{issue.minutes}</span>
              </span>
              <span className="mt-2 block font-serif text-lg leading-snug font-medium text-pretty text-ink transition-colors group-hover:text-maroon md:text-2xl hi:leading-[1.4]">
                {issue.title}
              </span>
              <span className="mt-1.5 line-clamp-3 text-sm text-ink-soft md:sr-only">{issue.excerpt}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
