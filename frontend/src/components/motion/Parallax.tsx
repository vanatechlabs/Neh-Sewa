"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface ParallaxProps {
  children: React.ReactNode;
  className?: string;
  /** 0.1 = subtle, 0.4 = strong. Negative moves the other way. */
  speed?: number;
  /**
   * "inner": children fill an oversized layer that drifts inside a clipped frame
   * (for images). "self": the element itself drifts (for floating shapes).
   */
  mode?: "inner" | "self";
  innerClassName?: string;
}

export function Parallax({
  children,
  className,
  speed = 0.15,
  mode = "inner",
  innerClassName,
}: ParallaxProps) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const target = mode === "inner" ? inner.current : outer.current;
      if (!target || !outer.current) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const amount = speed * 100;
        gsap.fromTo(
          target,
          { yPercent: -amount / 2 },
          {
            yPercent: amount / 2,
            ease: "none",
            scrollTrigger: {
              trigger: outer.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: outer },
  );

  if (mode === "self") {
    return (
      <div ref={outer} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={outer} className={cn("relative overflow-hidden", className)}>
      <div
        ref={inner}
        className={cn("absolute inset-x-0 -top-[12%] h-[124%] will-change-transform", innerClassName)}
      >
        {children}
      </div>
    </div>
  );
}
