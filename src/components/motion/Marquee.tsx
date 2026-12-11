"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  children: React.ReactNode;
  className?: string;
  /** Base speed in px per second. */
  speed?: number;
  /** 1 = moves left, -1 = moves right. */
  direction?: 1 | -1;
  /** Speeds up with scroll velocity and flips with scroll direction. */
  velocity?: boolean;
  /** Keep the direction when the visitor scrolls up (scrolling still speeds it up). */
  steady?: boolean;
  label?: string;
}

export function Marquee({
  children,
  className,
  speed = 50,
  direction = 1,
  velocity = true,
  steady = false,
  label,
}: MarqueeProps) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const rootEl = root.current;
      const trackEl = track.current;
      if (!rootEl || !trackEl) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        let x = 0;
        let half = trackEl.scrollWidth / 2;
        let boost = 0;
        let dir: number = direction;
        let visible = true;

        const ro = new ResizeObserver(() => {
          half = trackEl.scrollWidth / 2;
        });
        ro.observe(trackEl);

        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
        });
        io.observe(rootEl);

        const trigger = velocity
          ? ScrollTrigger.create({
              trigger: rootEl,
              start: "top bottom",
              end: "bottom top",
              onUpdate(self) {
                const v = Math.abs(self.getVelocity());
                boost = Math.max(boost, Math.min(v * 0.18, 900));
                if (!steady) dir = self.direction === -1 ? -direction : direction;
              },
            })
          : null;

        const setX = gsap.quickSetter(trackEl, "x", "px");
        const tick = (_time: number, deltaMs: number) => {
          if (!visible || half === 0) return;
          const dt = Math.min(deltaMs, 64) / 1000;
          boost *= 0.94;
          x -= (speed + boost) * dir * dt;
          if (x <= -half) x += half;
          if (x > 0) x -= half;
          setX(x);
        };
        gsap.ticker.add(tick);

        return () => {
          gsap.ticker.remove(tick);
          ro.disconnect();
          io.disconnect();
          trigger?.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className={cn("overflow-hidden", className)}
      role={label ? "marquee" : undefined}
      aria-label={label}
    >
      <div ref={track} className="flex w-max will-change-transform">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
