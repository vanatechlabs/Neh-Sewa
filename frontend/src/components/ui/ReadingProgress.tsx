"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

/** Thin saffron bar at the very top that fills as the article is read. */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const t = useTranslations("blogPage");
  const bar = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const target = document.getElementById(targetId);
      if (!target || !bar.current || !wrap.current) return;
      const rect = target.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)));
      bar.current.style.transform = `scaleX(${progress})`;
      wrap.current.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetId]);

  return (
    <div
      ref={wrap}
      role="progressbar"
      aria-label={t("readingProgress")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="fixed inset-x-0 top-0 z-[65] h-1 bg-transparent"
    >
      <div ref={bar} className="h-full origin-left bg-saffron" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
