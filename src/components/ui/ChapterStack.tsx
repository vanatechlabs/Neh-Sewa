"use client";

import { useRef } from "react";
import { Flame, HandHeart, ReceiptText, Sprout } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { RangoliDots, WovenPattern } from "@/components/ui/Motifs";
import { cn, pad2 } from "@/lib/utils";

export interface Chapter {
  label: string;
  title: string;
  text: string;
}

/** Same condition as the `stack` variant in globals.css: motion allowed and tall enough to pin a card. */
const STACK = "(min-height: 640px) and (prefers-reduced-motion: no-preference)";

/** One look per chapter: why, how, promise, next. */
const LOOKS = [
  { Icon: Flame, card: "bg-maroon text-ivory", soft: "text-sand/90", accent: "text-ember" },
  { Icon: HandHeart, card: "bg-saffron text-night", soft: "text-night/85", accent: "text-night" },
  { Icon: ReceiptText, card: "bg-leaf-deep text-ivory", soft: "text-ivory/90", accent: "text-ember" },
  { Icon: Sprout, card: "bg-sand text-ink", soft: "text-ink-soft", accent: "text-maroon" },
] as const;

/**
 * Story chapters as a deck: each card pins (CSS sticky) while the next one
 * slides over it. As a card arrives its number fills up, its drawing is
 * sketched and the rangoli turns; the card underneath shrinks and dims.
 * With reduced motion, or on very short screens, it is a plain list of cards.
 */
export function ChapterStack({ chapters }: { chapters: Chapter[] }) {
  const root = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const list = root.current;
      if (!list) return;
      const mm = gsap.matchMedia();
      mm.add(STACK, () => {
        const items = gsap.utils.toArray<HTMLElement>(".ch-item", list);

        // A pinned card's own position is unreliable to measure, so work out
        // where it sits in the list from the heights of the cards before it.
        const offset = (i: number) => {
          const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
          return items.slice(0, i).reduce((sum, el) => sum + el.offsetHeight + gap, 0);
        };
        /** From the card's top entering the screen until it pins. */
        const arrival = (i: number) => ({
          trigger: list,
          start: () => `top+=${offset(i)} bottom`,
          end: () => `top+=${offset(i)} ${parseFloat(getComputedStyle(items[i]).top) || 0}px`,
          invalidateOnRefresh: true,
        });

        items.forEach((item, i) => {
          const q = gsap.utils.selector(item);

          gsap
            .timeline({ defaults: { ease: "none" }, scrollTrigger: { ...arrival(i), scrub: 0.6 } })
            .fromTo(
              q(".ch-rangoli"),
              { rotation: -90, scale: 0.7 },
              { rotation: 0, scale: 1, duration: 1 },
              0,
            )
            .fromTo(
              q(".ch-fill"),
              { clipPath: "inset(120% 0% -20% 0%)" },
              { clipPath: "inset(-10% 0% -20% 0%)", duration: 0.6 },
              0.4,
            )
            .fromTo(
              q(".ch-icon > *"),
              { drawSVG: "0%" },
              { drawSVG: "100%", duration: 0.45, stagger: { amount: 0.15 } },
              0.4,
            );

          if (i === items.length - 1) return;
          const depth = items.length - 1 - i;
          gsap
            .timeline({ defaults: { ease: "none" }, scrollTrigger: { ...arrival(i + 1), scrub: true } })
            .fromTo(q(".ch-card"), { scale: 1 }, { scale: 1 - depth * 0.025 }, 0)
            .fromTo(q(".ch-shade"), { opacity: 0 }, { opacity: 0.4 }, 0);
        });
      });
    },
    { scope: root, dependencies: [chapters.length] },
  );

  return (
    <ol ref={root} className="flex flex-col gap-6 stack:gap-[14svh]">
      {chapters.map((chapter, i) => {
        const { Icon, card, soft, accent } = LOOKS[i % LOOKS.length];
        const number = pad2(i + 1);
        return (
          <li
            key={chapter.label}
            className="ch-item stack:sticky stack:top-[calc(5.5rem+var(--i)*0.75rem)] stack:md:top-[calc(6.5rem+var(--i)*1rem)]"
            style={{ "--i": i } as React.CSSProperties}
          >
            <article
              className={cn(
                "ch-card relative isolate flex min-h-[25.5rem] origin-top flex-col justify-between gap-8 overflow-hidden rounded-[28px] p-7 shadow-warm-lg md:min-h-[min(62svh,34rem)] md:p-12 lg:p-16",
                card,
              )}
            >
              <WovenPattern id={`chapter-${i}`} className="-z-10 opacity-[0.05]" />
              <RangoliDots className="ch-rangoli absolute -right-24 -bottom-24 -z-10 size-80 opacity-20 md:-right-20 md:-bottom-32 md:size-[34rem]" />

              <div className="flex items-start justify-between gap-6">
                <div className="flex items-end gap-4 md:gap-6">
                  <span
                    aria-hidden="true"
                    className="relative font-serif text-[clamp(4.5rem,11vw,9rem)] leading-[0.9] font-medium tabular-nums"
                  >
                    <span className="opacity-20">{number}</span>
                    <span className="ch-fill absolute inset-0">{number}</span>
                  </span>
                  <p
                    className={cn(
                      "pb-1 text-sm font-bold tracking-[0.16em] uppercase md:pb-3 hi:text-base hi:tracking-normal hi:normal-case",
                      accent,
                    )}
                  >
                    {chapter.label}
                  </p>
                </div>
                <Icon
                  aria-hidden="true"
                  strokeWidth={1}
                  className={cn("ch-icon size-16 shrink-0 md:size-32 lg:size-40", accent)}
                />
              </div>

              <div>
                <SplitReveal
                  as="h3"
                  className="max-w-4xl font-serif text-[clamp(1.9rem,4.4vw,3.75rem)] leading-[1.08] font-medium tracking-tight text-balance hi:leading-[1.3]"
                >
                  {chapter.title}
                </SplitReveal>
                <Reveal delay={0.2} y={24}>
                  <p className={cn("mt-4 max-w-2xl text-base text-pretty md:mt-5 md:text-xl", soft)}>
                    {chapter.text}
                  </p>
                </Reveal>
              </div>

              <span
                aria-hidden="true"
                className="ch-shade pointer-events-none absolute inset-0 bg-night opacity-0"
              />
            </article>
          </li>
        );
      })}
    </ol>
  );
}
