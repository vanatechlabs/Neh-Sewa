"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, HeartHandshake } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { scrollToTarget } from "@/components/motion/SmoothScroll";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { cn, whatsappUrl } from "@/lib/utils";

const RING = 2 * Math.PI * 22;

/** WhatsApp bubble, back-to-top with a progress ring, and the mobile Donate bar. */
export function FloatingActions() {
  const t = useTranslations("floating");
  const pathname = usePathname();
  const ring = useRef<SVGCircleElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [inFooter, setInFooter] = useState(false);
  const wa = whatsappUrl(t("whatsappText"));
  const onHome = pathname === "/";
  const onDonate = pathname.startsWith("/donate");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      const progress = max > 0 ? Math.min(1, y / max) : 0;
      if (ring.current) ring.current.style.strokeDashoffset = String(RING * (1 - progress));
      setAtStart(y < window.innerHeight * 0.35);
      setShowTop(y > 600);
      const nearBottom = max - y < 520;
      setShowBar(y > window.innerHeight * 0.6 && !nearBottom);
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
  }, []);

  // The footer has its own WhatsApp link and up arrow, so step aside once it is in view.
  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    const io = new IntersectionObserver(([entry]) => setInFooter(entry.isIntersecting), {
      rootMargin: "0px 0px -120px 0px",
    });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  const barVisible = showBar && !onDonate;

  return (
    <>
      <div
        className={cn(
          "fixed right-4 z-[55] flex flex-col items-end gap-3 transition-[bottom,opacity,translate,visibility] duration-500 ease-out-expo sm:right-6",
          barVisible ? "bottom-24 md:bottom-6" : "bottom-5 md:bottom-6",
          // On the home page it would cover the hero's slide buttons; the top bar has a WhatsApp link there.
          (inFooter || (onHome && atStart)) && "pointer-events-none invisible translate-y-6 opacity-0",
        )}
      >
        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          aria-label={t("backToTop")}
          tabIndex={showTop ? 0 : -1}
          aria-hidden={!showTop}
          className={cn(
            "relative grid size-13 place-items-center rounded-full bg-ivory text-ink shadow-warm transition-[opacity,translate] duration-500 ease-out-expo hover:text-maroon",
            showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
          )}
        >
          <svg viewBox="0 0 52 52" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
            <circle
              cx="26"
              cy="26"
              r="22"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="2.5"
            />
            <circle
              ref={ring}
              cx="26"
              cy="26"
              r="22"
              fill="none"
              stroke="var(--color-saffron)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING}
            />
          </svg>
          <ArrowUp aria-hidden="true" className="size-5" />
        </button>

        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("whatsapp")}
            className="group grid size-12 place-items-center rounded-full bg-[#1f8f4e] text-white shadow-warm-lg transition-transform duration-300 hover:scale-105 sm:size-14"
          >
            <WhatsAppIcon className="size-7" />
            <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-night px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-ivory opacity-0 transition-opacity group-hover:opacity-100 md:block">
              {t("whatsapp")}
            </span>
          </a>
        )}
      </div>

      {/* Mobile bottom Donate bar */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-[56] border-t border-ivory/10 bg-night/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-ivory backdrop-blur-lg transition-transform duration-500 ease-out-expo md:hidden",
          barVisible ? "translate-y-0" : "translate-y-full",
        )}
        aria-hidden={!barVisible}
        inert={!barVisible}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-sand">
            <HeartHandshake aria-hidden="true" className="size-5 shrink-0 text-ember" />
            <span className="line-clamp-2 leading-tight">{t("donateBarText")}</span>
          </p>
          <Button href="/donate" variant="donate" size="sm" className="shrink-0">
            {t("donateBar")}
          </Button>
        </div>
      </div>
    </>
  );
}
