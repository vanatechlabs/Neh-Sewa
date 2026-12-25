"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import packingPhoto from "@/assets/image/about2.webp";
import scanPhoto from "@/assets/image/direct.webp";
import givePhoto from "@/assets/image/proof.webp";
import localPhoto from "@/assets/image/private.webp";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

/** About page values, then the Hisaab page rules. */
export type ValueKey = "honesty" | "dignity" | "local" | "warmth" | "received" | "bought" | "given" | "shown";

export interface ValueItem {
  key: ValueKey;
  title: string;
  text: string;
}

interface Look {
  src: string | StaticImageData;
  /** Which part of the photo stays in view when it is cropped. */
  focus: string;
}

const LOOKS: Record<ValueKey, Look> = {
  honesty: { src: "/about/i3.png", focus: "object-top" },
  dignity: { src: "/about/i4.png", focus: "object-[center_45%]" },
  local: { src: localPhoto, focus: "object-[62%_center]" },
  warmth: { src: "/about/i2.png", focus: "object-center" },
  received: { src: scanPhoto, focus: "object-[45%_center]" },
  bought: { src: localPhoto, focus: "object-[62%_center]" },
  given: { src: givePhoto, focus: "object-right" },
  shown: { src: packingPhoto, focus: "object-center" },
};

/** Four value cards with background photos that settle into place when first seen. */
export function ValuesBento({ values }: { values: ValueItem[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".v-img", root.current).forEach((photo) => {
          gsap.from(photo, {
            scale: 1.3,
            duration: 1.8,
            ease: "power2.out",
            scrollTrigger: { trigger: photo, start: "top 70%", once: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mt-7 md:mt-9">
      <Reveal stagger={0.12} className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {values.map(({ key, title, text }) => {
          const { src, focus } = LOOKS[key];
          return (
            <article
              key={key}
              className="group relative isolate flex min-h-[17rem] flex-col justify-end overflow-hidden rounded-3xl bg-night p-4 text-ivory shadow-warm md:min-h-[22rem] md:p-6 lg:min-h-[24rem]"
            >
              <div aria-hidden="true" className="absolute inset-0 -z-20 overflow-hidden">
                <div className="v-img absolute inset-0">
                  <Image
                    src={src}
                    alt=""
                    fill
                    quality={80}
                    sizes="(min-width: 1024px) 40vw, 80vw"
                    className={cn(
                      "scale-[1.04] object-cover transition-transform duration-1000 ease-out-expo motion-safe:group-hover:scale-110",
                      focus,
                    )}
                  />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_40%,rgb(23_16_11/0.78)_66%,rgb(23_16_11/0.95)_100%)]"
              />
              <h3 className="font-serif text-xl leading-tight font-medium md:text-[1.75rem]">{title}</h3>
              <p className="mt-1 text-sm leading-snug text-pretty text-sand/90 md:text-base">{text}</p>
            </article>
          );
        })}
      </Reveal>
    </div>
  );
}
