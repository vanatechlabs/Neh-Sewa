"use client";

import { useRef, type ElementType } from "react";
import { gsap, inContext, MOTION_OK, onceVisible, useGSAP } from "@/lib/gsap";

interface RevealProps {
  children: React.ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  y?: number;
  /** Animate direct children one after another instead of the whole block. */
  stagger?: boolean | number;
  id?: string;
}

/** Fades and lifts content in when it scrolls into view. Visible without JS. */
export function Reveal({
  children,
  as: Tag = "div",
  className,
  delay = 0,
  y = 24,
  stagger = false,
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, (context) => {
        const targets = stagger ? Array.from(el.children) : [el];
        if (stagger) gsap.set(el, { opacity: 1 });
        gsap.set(targets, { opacity: 0, y });
        const play = inContext(context, () => {
          gsap.to(targets, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            delay,
            ease: "power3.out",
            stagger: typeof stagger === "number" ? stagger : stagger ? 0.06 : 0,
            clearProps: "transform",
          });
        });
        return onceVisible(el, play);
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} data-animate="" className={className}>
      {children}
    </Tag>
  );
}
