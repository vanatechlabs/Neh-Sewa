"use client";

import { useEffect } from "react";

/**
 * Moves the light inside liquid-glass buttons to wherever the pointer is
 * (or where a finger taps). One listener for the whole page.
 */
export function GlassLight() {
  useEffect(() => {
    let frame = 0;
    let target: HTMLElement | null = null;
    let x = 0;
    let y = 0;

    const paint = () => {
      frame = 0;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${x - rect.left}px`);
      target.style.setProperty("--my", `${y - rect.top}px`);
    };

    const onPointer = (e: PointerEvent) => {
      const glass = (e.target as Element | null)?.closest<HTMLElement>(".liquid-glass");
      if (!glass) return;
      target = glass;
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    document.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerdown", onPointer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
