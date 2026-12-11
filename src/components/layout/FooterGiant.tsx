"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/** Giant "NEH SEWA / नेह सेवा" that rises into place as the footer scrolls in. */
export function FooterGiant() {
  const locale = useLocale();
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          el.querySelectorAll(".fg-line"),
          { yPercent: 70, opacity: 0.2 },
          {
            yPercent: 0,
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.6 },
          },
        );
      });
    },
    { scope: ref },
  );

  const en = "NEH SEWA";
  const hi = "नेह सेवा";
  const [first, second] = locale === "hi" ? [hi, en] : [en, hi];

  // Pure decoration: the words are drawn with CSS `content`, so they stay out of
  // the accessibility tree and contrast checks (the brand name is already in the footer).
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none overflow-hidden select-none">
      <div className="container-x flex flex-col pb-4">
        <span
          data-text={first}
          className="fg-line block font-serif text-[clamp(4rem,17vw,17rem)] leading-[0.85] font-medium tracking-tight whitespace-nowrap text-ivory/[0.07] before:content-[attr(data-text)] hi:leading-[1.05]"
        />
        <span
          lang={locale === "hi" ? "en" : "hi"}
          data-text={second}
          className="fg-line -mt-[0.1em] block self-end font-serif text-[clamp(3rem,12vw,12rem)] leading-[1.05] font-medium whitespace-nowrap text-saffron/[0.16] before:content-[attr(data-text)]"
        />
      </div>
    </div>
  );
}
