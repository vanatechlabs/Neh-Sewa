"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { gsap, inContext, MOTION_OK, onceVisible, useGSAP } from "@/lib/gsap";
import { cn, formatINR, formatNumber } from "@/lib/utils";

interface CounterProps {
  value: number;
  format?: "number" | "currency";
  className?: string;
}

/** Counts up when visible. Screen readers and no-JS visitors get the final value. */
export function Counter({ value, format = "number", className }: CounterProps) {
  const locale = useLocale();
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => (format === "currency" ? formatINR(n, locale) : formatNumber(n, locale));

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, (context) => {
        const state = { v: 0 };
        el.textContent = fmt(0);
        let tween: gsap.core.Tween | null = null;
        const stop = onceVisible(
          el,
          inContext(context, () => {
            tween = gsap.to(state, {
              v: value,
              duration: 2.2,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = fmt(Math.round(state.v));
              },
            });
          }),
        );
        return () => {
          stop();
          tween?.kill();
          el.textContent = fmt(value);
        };
      });
    },
    { dependencies: [value, locale, format] },
  );

  return (
    <span className={cn("tabular-nums", className)}>
      <span className="sr-only">{fmt(value)}</span>
      <span ref={ref} aria-hidden="true">
        {fmt(value)}
      </span>
    </span>
  );
}
