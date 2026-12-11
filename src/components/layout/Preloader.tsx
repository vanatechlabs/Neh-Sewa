"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/ui/Logo";
import { gsap, useGSAP } from "@/lib/gsap";

export const PRELOADED_KEY = "neh-preloaded";
export const PRELOADED_EVENT = "neh:preloaded";

/**
 * Once per session: a ring line-draws around the emblem, "Neh" turns into "नेह",
 * and a curved curtain lifts. Under 1.5s. Hidden by CSS when already seen,
 * when motion is reduced, or (failsafe) after 3s if scripts never run.
 */
export function Preloader() {
  const t = useTranslations("preloader");
  const root = useRef<HTMLDivElement>(null);
  const curtain = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const path = curtain.current;
      const html = document.documentElement;
      if (!el || !path) return;
      if (html.classList.contains("preloaded") || !html.classList.contains("motion-ok")) {
        window.dispatchEvent(new Event(PRELOADED_EVENT));
        return;
      }

      const previousOverflow = html.style.overflow;
      html.style.overflow = "hidden";
      const edge = { y: 100, c: 100 };
      const draw = () => path.setAttribute("d", `M0 0 H100 V${edge.y} Q50 ${edge.c} 0 ${edge.y} Z`);

      const finish = () => {
        try {
          sessionStorage.setItem(PRELOADED_KEY, "1");
        } catch {
          /* private mode: fine, it will simply play again next time */
        }
        html.classList.add("preloaded");
        html.style.overflow = previousOverflow;
      };

      const tl = gsap.timeline({ onComplete: finish });
      tl.to(".pl-path", { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 0)
        .fromTo(
          ".pl-mark",
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.6)" },
          0.12,
        )
        .fromTo(
          ".pl-en",
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.3, ease: "power3.out" },
          0.2,
        )
        .to(".pl-en", { yPercent: -100, opacity: 0, duration: 0.25, ease: "power3.in" }, 0.62)
        .fromTo(
          ".pl-hi",
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.3, ease: "power3.out" },
          0.7,
        )
        .to(".pl-content", { opacity: 0, y: -24, duration: 0.25, ease: "power2.in" }, 1.0)
        // Let the hero start its intro as the curtain begins to lift.
        .call(() => window.dispatchEvent(new Event(PRELOADED_EVENT)), [], 0.95)
        .to(edge, { y: -6, c: -30, duration: 0.5, ease: "power3.inOut", onUpdate: draw }, 1.0);

      return () => {
        tl.kill();
        html.style.overflow = previousOverflow;
      };
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      data-preloader=""
      role="status"
      aria-label={t("label")}
      className="pointer-events-none fixed inset-0 z-[150]"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path ref={curtain} d="M0 0 H100 V100 Q50 100 0 100 Z" fill="var(--color-night)" />
      </svg>
      <div className="pl-content relative flex h-full flex-col items-center justify-center gap-5 text-ember">
        <div className="relative grid size-28 place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
            <circle
              className="pl-path"
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              pathLength={1}
              style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
            />
          </svg>
          <BrandMark size={96} priority className="pl-mark size-24 opacity-0" />
        </div>
        <div className="relative h-12 w-48 overflow-hidden text-center text-4xl font-extrabold text-ivory">
          <span className="pl-en absolute inset-0 opacity-0" lang="en">
            Neh
          </span>
          <span className="pl-hi absolute inset-0 opacity-0" lang="hi">
            नेह
          </span>
        </div>
      </div>
    </div>
  );
}
