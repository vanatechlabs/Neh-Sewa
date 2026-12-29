"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

/** Words start faint and light up one after another as the text scrolls up the screen. */
export function LightUpText({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const locale = useLocale();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Whole words only, so Hindi matras are never separated.
        const split = SplitText.create(ref.current, { type: "words", aria: "none" });
        gsap.fromTo(
          split.words,
          { opacity: 0.25 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: ref.current, start: "top 92%", end: "bottom 68%", scrub: 0.5 },
          },
        );
        return () => split.revert();
      });
    },
    { scope: ref, dependencies: [locale, children], revertOnUpdate: true },
  );

  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}
