"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

interface Point {
  x: number;
  y: number;
}

/** Builds a woven thread that hugs the left gutter and swings in to each knot. */
function buildPath(points: Point[], gutter: number): string {
  const [first, ...rest] = points;
  let d = `M ${first.x} ${first.y}`;
  let prev = first;

  for (const next of rest) {
    const swingOut = prev.y + 150;
    const swingIn = next.y - 170;
    d += ` C ${prev.x} ${prev.y + 70}, ${gutter} ${prev.y + 40}, ${gutter} ${swingOut}`;

    // Gentle weave down the gutter.
    let y = swingOut;
    let side = 1;
    const step = 260;
    while (swingIn - y > step) {
      d += ` Q ${gutter + 14 * side} ${y + step / 2}, ${gutter} ${y + step}`;
      y += step;
      side *= -1;
    }
    if (swingIn > y) d += ` L ${gutter} ${swingIn}`;

    d += ` C ${gutter} ${next.y - 50}, ${next.x} ${next.y - 90}, ${next.x} ${next.y}`;
    prev = next;
  }
  return d;
}

/** The saffron thread that draws itself down the home page, linking each section's knot. */
export function YarnLine() {
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const wrapEl = wrap.current;
      const pathEl = path.current;
      const svgEl = svg.current;
      if (!wrapEl || !pathEl || !svgEl) return;
      const host = wrapEl.parentElement;
      if (!host) return;

      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        let tween: gsap.core.Tween | null = null;
        let timer = 0;

        const build = () => {
          const box = host.getBoundingClientRect();
          const knots = Array.from(host.querySelectorAll<HTMLElement>("[data-yarn-knot]"));
          const points = knots
            .map((k) => {
              const r = k.getBoundingClientRect();
              return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
            })
            .filter((p) => p.y > 0)
            .sort((a, b) => a.y - b.y)
            // Branch only to knots near the left edge (and the finale), so the
            // thread never cuts across images in right-hand columns.
            .filter((p, i, all) => p.x < box.width * 0.35 || i === all.length - 1);
          if (points.length < 2) return;

          const contentLeft = Math.max(
            Math.min(48, box.width * 0.04),
            (box.width - 1440) / 2 + Math.min(48, box.width * 0.04),
          );
          const gutter = Math.max(10, contentLeft / 2);

          svgEl.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
          svgEl.style.height = `${box.height}px`;
          pathEl.setAttribute("d", buildPath(points, gutter));

          tween?.scrollTrigger?.kill();
          tween?.kill();
          gsap.set(pathEl, { drawSVG: "0% 0%" });
          tween = gsap.to(pathEl, {
            drawSVG: "0% 100%",
            ease: "none",
            scrollTrigger: {
              trigger: host,
              start: `top+=${points[0].y} 65%`,
              end: `top+=${points[points.length - 1].y} 65%`,
              scrub: 0.8,
            },
          });
        };

        const schedule = () => {
          window.clearTimeout(timer);
          timer = window.setTimeout(build, 250);
        };

        schedule();
        const ro = new ResizeObserver(schedule);
        ro.observe(host);

        return () => {
          window.clearTimeout(timer);
          ro.disconnect();
          tween?.scrollTrigger?.kill();
          tween?.kill();
        };
      });
    },
    { scope: wrap },
  );

  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] hidden lg:block">
      <svg ref={svg} className="absolute top-0 left-0 w-full overflow-visible" preserveAspectRatio="none">
        <path
          ref={path}
          d=""
          fill="none"
          stroke="var(--color-saffron)"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeOpacity={0.75}
        />
      </svg>
    </div>
  );
}
