"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const queries = [window.matchMedia(FINE), window.matchMedia(REDUCE)];
  queries.forEach((q) => q.addEventListener("change", callback));
  return () => queries.forEach((q) => q.removeEventListener("change", callback));
}

function useCursorEnabled(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FINE).matches && !window.matchMedia(REDUCE).matches,
    () => false,
  );
}

/**
 * Simple desktop cursor: a transparent circle with a dot in its centre that
 * follows the mouse exactly, with no effects. A dark ring with a thin light edge
 * stays visible on both dark and light sections. Text fields keep the normal
 * caret. Off on touch screens and for reduced-motion visitors.
 */
export function Cursor() {
  const enabled = useCursorEnabled();
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cursor.current;
    if (!enabled || !el) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    let frame = 0;
    let x = 0;
    let y = 0;
    const render = () => {
      frame = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      const overText = Boolean(
        (e.target as Element | null)?.closest("input, textarea, select, [contenteditable='true']"),
      );
      el.style.opacity = overText ? "0" : "1";
      if (!frame) frame = requestAnimationFrame(render);
    };
    // Leaving the window or entering an iframe (e.g. the map).
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) el.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onOut);
    return () => {
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onOut);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursor}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[10001]"
      style={{ opacity: 0 }}
    >
      <span className="absolute top-0 left-0 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-ink/85 shadow-[0_0_0_1px_rgb(255_255_255/0.65)]">
        <span className="size-1.5 rounded-full bg-ink shadow-[0_0_0_1px_rgb(255_255_255/0.65)]" />
      </span>
    </div>
  );
}
