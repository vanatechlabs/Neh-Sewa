"use client";

import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, DrawSVGPlugin, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  ScrollTrigger.config({ ignoreMobileResize: true });
  // Tells the CSS failsafe that animations are in charge of [data-animate] now.
  document.documentElement.classList.add("gsap-ready");
}

/** Media query for users who are fine with motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const MOTION_REDUCED = "(prefers-reduced-motion: reduce)";
/** Desktop-ish devices with a precise pointer. */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * Runs `callback` once, the first time `el` comes near the viewport.
 * Cheaper than a ScrollTrigger for one-shot reveals: no layout reads on load.
 */
export function onceVisible(el: Element, callback: () => void, rootMargin = "0px 0px -10% 0px"): () => void {
  if (typeof IntersectionObserver === "undefined") {
    callback();
    return () => undefined;
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        callback();
      }
    },
    { rootMargin },
  );
  io.observe(el);
  return () => io.disconnect();
}

/**
 * Wraps `fn` so anything it animates belongs to `context` (e.g. a matchMedia
 * context), whether it runs right away or later from an observer.
 * Use this instead of the outer useGSAP `contextSafe` inside `mm.add()`:
 * calling an outer-context function synchronously inside a nested context makes
 * GSAP link the two contexts in a cycle, which overflows the stack on traversal.
 */
export function inContext<T extends unknown[]>(context: gsap.Context, fn: (...args: T) => void) {
  return context.add("run", fn) as (...args: T) => void;
}

export { gsap, ScrollTrigger, SplitText, Flip, DrawSVGPlugin, useGSAP };
