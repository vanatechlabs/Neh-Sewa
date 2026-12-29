"use client";

import { useEffect, useState } from "react";

interface ScrollState {
  direction: "up" | "down";
  /** Scrolled past the threshold from the top. */
  scrolled: boolean;
  /** Distance scrolled in px. */
  y: number;
}

export function useScrollDirection(threshold = 40, tolerance = 6): ScrollState {
  const [state, setState] = useState<ScrollState>({ direction: "up", scrolled: false, y: 0 });

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      setState((prev) => {
        let direction = prev.direction;
        if (Math.abs(delta) > tolerance) direction = delta > 0 ? "down" : "up";
        const scrolled = y > threshold;
        if (direction === prev.direction && scrolled === prev.scrolled && Math.abs(prev.y - y) < 24) {
          return prev;
        }
        return { direction, scrolled, y };
      });
      if (Math.abs(delta) > tolerance) lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [threshold, tolerance]);

  return state;
}
