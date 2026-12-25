"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export interface DealtPhoto {
  title: string;
  text: string;
  photo: StaticImageData | string;
  alt: string;
  /** Tailwind object-position class: the part of the photo to keep in view. */
  focus?: string;
}

/** How each print lies in the pile, and the small tilt it keeps on the table. */
const PILE_TILT = [-9, 6, -4, 10];
const REST_TILT = [-1.6, 1.1, -0.8, 1.7];

/**
 * Photo prints that start as one pile and are dealt out into place as the
 * section scrolls in. Pointing at a print straightens and lifts it.
 */
export function DealtPhotos({ items }: { items: DealtPhoto[] }) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const list = root.current;
        if (!list) return;
        const prints = gsap.utils.toArray<HTMLElement>(".dp-print", list);
        gsap
          .timeline({
            scrollTrigger: {
              trigger: list,
              start: "top 88%",
              end: "top 38%",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          })
          .from(prints, {
            // Offsets are measured on the untransformed list items, so a resize re-deals correctly.
            x: (_, el: HTMLElement) => {
              const cell = el.parentElement as HTMLElement;
              return list.clientWidth / 2 - (cell.offsetLeft + cell.offsetWidth / 2);
            },
            y: (_, el: HTMLElement) => {
              const cell = el.parentElement as HTMLElement;
              return list.clientHeight / 2 - (cell.offsetTop + cell.offsetHeight / 2);
            },
            rotation: (i: number) => PILE_TILT[i % PILE_TILT.length],
            ease: "power2.out",
            duration: 1,
            stagger: { each: 0.12, from: "end" },
          })
          .from(".dp-text", { opacity: 0, duration: 0.4, stagger: 0.1 }, 0.7);
      });
    },
    { scope: root },
  );

  return (
    <ul ref={root} className="relative grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
      {items.map((item, i) => (
        <li key={item.title} className="relative" style={{ zIndex: items.length - i }}>
          <div className="dp-print h-full">
            <div
              style={{ "--tilt": `${REST_TILT[i % REST_TILT.length]}deg` } as React.CSSProperties}
              className="group h-full rotate-[var(--tilt)] rounded-md bg-white p-2 pb-4 shadow-warm transition-[rotate,translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-2 hover:rotate-0 hover:shadow-warm-lg motion-reduce:transition-none md:p-3 md:pb-5"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-sand">
                <Image
                  src={item.photo}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1024px) 24vw, 48vw"
                  className={cn(
                    "object-cover transition-transform duration-1000 ease-out-expo motion-safe:group-hover:scale-108",
                    item.focus,
                  )}
                />
              </div>
              <div className="dp-text px-1 pt-3 md:pt-4">
                <h3 className="font-serif text-base leading-tight font-medium text-ink md:text-xl hi:leading-[1.4]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-snug text-ink-soft md:text-[0.95rem]">{item.text}</p>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
