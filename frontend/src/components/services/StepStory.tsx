"use client";

import { useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn, pad2 } from "@/lib/utils";

export interface StoryStep {
  text: string;
  photo: StaticImageData | string;
  alt: string;
  /** Tailwind object-position class: the part of the photo to keep in view. */
  focus?: string;
}

/**
 * Steps on one side, one pinned photo on the other. As each step reaches the
 * reader the next photo wipes up over the last; scrolling back undoes it.
 */
export function StepStory({ steps }: { steps: StoryStep[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".ss-step", root.current).forEach((step, i) => {
        if (i === 0) return;
        ScrollTrigger.create({
          trigger: step,
          start: "top 62%",
          onEnter: () => setActive(i),
          onLeaveBack: () => setActive(i - 1),
        });
      });
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".ss-line",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: ".ss-list", start: "top 62%", end: "bottom 62%", scrub: 0.4 },
          },
        );
      });
    },
    { scope: root, dependencies: [steps.length] },
  );

  return (
    <div ref={root} className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:gap-14">
      <div className="sticky top-[5.5rem] z-10 self-stretch bg-night pb-3 lg:top-28 lg:self-start lg:pb-0">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl lg:aspect-[4/3]">
          {steps.map((step, i) => (
            <div
              key={i}
              aria-hidden={i !== active}
              className={cn(
                "absolute inset-0 overflow-hidden transition-[clip-path] duration-1000 ease-in-out-quart motion-reduce:transition-none",
                i <= active ? "[clip-path:inset(0%_0%_0%_0%)]" : "[clip-path:inset(100%_0%_0%_0%)]",
              )}
            >
              <Image
                src={step.photo}
                alt={step.alt}
                fill
                sizes="(min-width: 1024px) 46vw, 100vw"
                className={cn(
                  "object-cover transition-transform duration-[1600ms] ease-out-expo motion-reduce:transition-none",
                  i === active ? "scale-100" : "scale-[1.18]",
                  step.focus,
                )}
              />
            </div>
          ))}
          <p
            aria-hidden="true"
            className="absolute bottom-3 left-3 rounded-full bg-night/75 px-3 py-1 text-sm font-bold text-ivory tabular-nums backdrop-blur"
          >
            {pad2(active + 1)} / {pad2(steps.length)}
          </p>
        </div>
      </div>

      <ol className="ss-list relative">
        <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-0.5 rounded-full bg-ivory/15" />
        <span
          aria-hidden="true"
          className="ss-line absolute top-0 bottom-0 left-0 w-0.5 origin-top rounded-full bg-saffron"
        />
        {steps.map((step, i) => (
          <li
            key={i}
            className={cn(
              "ss-step flex min-h-36 items-center gap-5 pl-6 transition-opacity duration-500 lg:min-h-44 lg:gap-7 lg:pl-9",
              i === active ? "opacity-100" : "opacity-55",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "shrink-0 font-serif text-4xl font-medium tabular-nums transition-colors duration-500 lg:text-6xl",
                i <= active ? "text-ember" : "text-ivory/50",
              )}
            >
              {pad2(i + 1)}
            </span>
            <p className="font-serif text-lg leading-snug text-pretty text-ivory lg:text-[1.6rem] hi:leading-[1.5]">
              {step.text}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
