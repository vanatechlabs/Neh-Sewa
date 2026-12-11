"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn, pad2 } from "@/lib/utils";

export interface TimelineStep {
  title: string;
  text: string;
}

/** Vertical timeline whose line draws down as you scroll; steps alternate on desktop. */
export function DrawTimeline({ steps }: { steps: TimelineStep[] }) {
  const root = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".tl-line",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 60%", scrub: 0.6 },
          },
        );
        gsap.utils.toArray<HTMLElement>(".tl-step", root.current).forEach((step) => {
          gsap.fromTo(
            step.querySelector(".tl-dot"),
            { scale: 0.4, backgroundColor: "#f1e3cc", color: "#8c2f1b" },
            {
              scale: 1,
              backgroundColor: "#8c2f1b",
              color: "#fbf6ee",
              duration: 0.5,
              scrollTrigger: { trigger: step, start: "top 65%", toggleActions: "play none none reverse" },
            },
          );
          gsap.fromTo(
            step.querySelector(".tl-body"),
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              scrollTrigger: { trigger: step, start: "top 80%", once: true },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <ol ref={root} className="relative mx-auto max-w-5xl">
      <span aria-hidden="true" className="absolute top-0 bottom-0 left-5 w-px bg-ink/15 md:left-1/2" />
      <span
        aria-hidden="true"
        className="tl-line absolute top-0 bottom-0 left-5 w-0.5 origin-top bg-maroon md:left-1/2 md:-ml-px"
        style={{ transform: "scaleY(1)" }}
      />
      {steps.map((step, i) => (
        <li key={step.title} className="tl-step relative grid pb-14 pl-16 last:pb-0 md:grid-cols-2 md:pl-0">
          <span
            aria-hidden="true"
            className="tl-dot absolute top-1 left-5 grid size-10 -translate-x-1/2 place-items-center rounded-full bg-maroon text-sm font-extrabold text-ivory tabular-nums ring-8 ring-sand md:left-1/2"
          >
            {pad2(i + 1)}
          </span>
          <div
            className={cn(
              "tl-body",
              i % 2 === 0 ? "md:col-start-1 md:pr-16 md:text-right" : "md:col-start-2 md:pl-16",
            )}
          >
            <h3 className="text-2xl font-extrabold text-ink">{step.title}</h3>
            <p className="mt-2 text-ink-soft">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
