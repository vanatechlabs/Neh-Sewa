"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { RangoliDots } from "@/components/ui/Motifs";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

/** Two statements whose words light up one by one as you scroll. */
export function VisionMission({ number = "08" }: { number?: string }) {
  const t = useTranslations("vision");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".vm-text", root.current).forEach((el) => {
          const split = SplitText.create(el, { type: "words", aria: "none" });
          // Words start in a muted tone that still meets the 3:1 large-text contrast, then light up.
          const lit = getComputedStyle(el).color;
          gsap.fromTo(
            split.words,
            { color: "#9a8b7f" },
            {
              color: lit,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 45%", scrub: true },
            },
          );
        });
      });
    },
    { scope: root },
  );

  const blocks = [
    { label: t("visionLabel"), text: t("vision") },
    { label: t("missionLabel"), text: t("mission") },
  ];

  return (
    <section ref={root} className="relative overflow-hidden bg-ivory py-24 md:py-40">
      <RangoliDots className="absolute top-20 -right-40 size-[34rem] text-saffron/15" />
      <div className="container-x relative">
        <div className="flex items-end gap-3">
          <span
            data-yarn-knot=""
            aria-hidden="true"
            className="mb-[0.2rem] size-2.5 rounded-full bg-saffron ring-4 ring-saffron/15"
          />
          <p className="eyebrow text-saffron-deep">
            <span>
              <span className="mr-2 text-ink-soft tabular-nums">{number}</span>
              {t("eyebrow")}
            </span>
          </p>
        </div>
        <div className="mt-14 space-y-20 md:space-y-28">
          {blocks.map((block, i) => (
            <div key={block.label} className="grid gap-6 lg:grid-cols-12">
              <h2 className="text-sm font-bold tracking-[0.16em] text-maroon uppercase lg:col-span-2 lg:pt-4 hi:text-lg hi:tracking-normal hi:normal-case">
                {block.label}
              </h2>
              <p
                className={
                  i === 0
                    ? "vm-text font-serif text-[clamp(1.9rem,4.6vw,4.25rem)] leading-[1.12] font-medium tracking-tight text-ink lg:col-span-10 hi:leading-[1.35]"
                    : "vm-text font-serif text-[clamp(1.9rem,4.6vw,4.25rem)] leading-[1.12] font-medium tracking-tight text-maroon lg:col-span-10 lg:col-start-3 hi:leading-[1.35]"
                }
              >
                {block.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
