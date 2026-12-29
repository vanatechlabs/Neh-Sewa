"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { gsap, inContext, MOTION_OK, onceVisible, SplitText, useGSAP } from "@/lib/gsap";

interface SplitRevealProps {
  children: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  delay?: number;
  /** Play right away (hero, page banners) instead of on scroll. */
  immediate?: boolean;
  id?: string;
}

/**
 * Word-by-word reveal. Text is only split when it is about to be seen.
 * Hindi is split by WORDS ONLY and never masked, so matras are never cut.
 */
export function SplitReveal({
  children,
  as: Tag = "h2",
  className,
  delay = 0,
  immediate = false,
  id,
}: SplitRevealProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const locale = useLocale();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, (context) => {
        const hindi = locale === "hi";
        let split: SplitText | null = null;
        let tween: gsap.core.Tween | null = null;

        const play = inContext(context, () => {
          split = SplitText.create(el, {
            type: "words",
            wordsClass: "split-word",
            // aria-label is only valid on headings; plain text stays readable as is.
            aria: /^H\d$/.test(el.tagName) ? "auto" : "none",
            ...(hindi ? {} : { mask: "words" as const }),
          });
          gsap.set(el, { opacity: 1 });
          tween = gsap.from(split.words, {
            ...(hindi ? { y: "0.5em", opacity: 0 } : { yPercent: 115 }),
            // Titles at the top of a page appear quickly; the ones met while scrolling take their time.
            duration: immediate ? 0.5 : hindi ? 0.7 : 0.8,
            ease: "power4.out",
            stagger: immediate ? 0.025 : hindi ? 0.06 : 0.04,
            delay,
            onComplete: () => split?.revert(),
          });
        });

        let stop: () => void = () => undefined;
        if (immediate) play();
        else stop = onceVisible(el, play);

        return () => {
          stop();
          tween?.kill();
          split?.revert();
        };
      });
    },
    { scope: ref, dependencies: [locale, children] },
  );

  return (
    <Tag ref={ref} id={id} data-animate="" className={className}>
      {children}
    </Tag>
  );
}
