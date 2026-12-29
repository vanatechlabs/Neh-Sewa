"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface PhotoRevealProps {
  src: StaticImageData | string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  delay?: number;
}

/** A photo that is uncovered from the bottom up and settles into place when first seen. */
export function PhotoReveal({ src, alt, sizes, className, imgClassName, delay = 0 }: PhotoRevealProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ delay, scrollTrigger: { trigger: root.current, start: "top 82%", once: true } })
          .from(".pr-mask", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "power3.inOut" }, 0)
          .from(".pr-zoom", { scale: 1.35, duration: 1.8, ease: "power2.out" }, 0);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={cn("relative overflow-hidden", className)}>
      <div className="pr-mask absolute inset-0 overflow-hidden">
        <div className="pr-zoom absolute inset-0">
          <Image src={src} alt={alt} fill sizes={sizes} className={cn("object-cover", imgClassName)} />
        </div>
      </div>
    </div>
  );
}
