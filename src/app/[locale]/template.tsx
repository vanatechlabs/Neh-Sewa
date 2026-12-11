"use client";

import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/ui/Logo";
import { gsap, useGSAP } from "@/lib/gsap";

// False until the first page has hydrated; later templates are client navigations.
let hasNavigated = false;

/**
 * Curved curtain wipe on every client-side navigation. The first page load is
 * handled by the Preloader instead, and nothing renders on the server, so the
 * page is never covered if scripts fail.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const [cover] = useState(
    () =>
      typeof window !== "undefined" &&
      hasNavigated &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [done, setDone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    hasNavigated = true;
  }, []);

  useGSAP(
    () => {
      const el = path.current;
      if (!cover || !el) return;
      const edge = { y: 100, c: 100 };
      const draw = () => el.setAttribute("d", `M0 0 H100 V${edge.y} Q50 ${edge.c} 0 ${edge.y} Z`);
      const tl = gsap.timeline({ onComplete: () => setDone(true) });
      tl.to(".pt-mark", { opacity: 0, scale: 0.8, duration: 0.25, ease: "power2.in" }, 0.1).to(
        edge,
        { y: -6, c: -32, duration: 0.85, ease: "power3.inOut", onUpdate: draw },
        0.12,
      );
    },
    { scope: root, dependencies: [cover] },
  );

  return (
    <>
      {cover && !done && (
        <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[140]">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path ref={path} d="M0 0 H100 V100 Q50 100 0 100 Z" fill="var(--color-night)" />
          </svg>
          <div className="pt-mark absolute inset-0 grid place-items-center text-ember">
            <BrandMark size={64} className="size-16" />
          </div>
        </div>
      )}
      {children}
    </>
  );
}
