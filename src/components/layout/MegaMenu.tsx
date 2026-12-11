"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { services } from "@/data/services";
import { Button } from "@/components/ui/Button";
import { CauseIcon } from "@/components/ui/Icons";
import type { CauseTone } from "@/types";
import { cn, tx } from "@/lib/utils";

interface MegaMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  active: boolean;
  /** Dark text on the ivory pill; light text over the hero at the top. */
  solid: boolean;
}

const chip: Record<CauseTone, string> = {
  saffron: "bg-saffron/12 text-saffron-deep",
  maroon: "bg-maroon/10 text-maroon",
  leaf: "bg-leaf/12 text-leaf-deep",
};

/** "Seva" item with a compact dropdown: the three services and a donate card. */
export function MegaMenu({ open, onOpenChange, active, solid }: MegaMenuProps) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const locale = useLocale();
  const timer = useRef<number>(0);
  const panelId = "mega-seva";

  const openNow = () => {
    window.clearTimeout(timer.current);
    onOpenChange(true);
  };
  const closeSoon = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onOpenChange(false), 140);
  };
  const close = () => onOpenChange(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <li
      className="relative"
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onOpenChange(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
        className={cn(
          "group/link relative inline-flex items-center gap-1 px-3 py-2 text-[0.92rem] font-medium tracking-[-0.01em] transition-colors duration-300",
          solid
            ? "text-ink/75 hover:text-saffron-deep"
            : "text-ivory/90 [text-shadow:0_1px_12px_rgb(0_0_0/0.55)] hover:text-ember",
          (active || open) && (solid ? "text-ink" : "text-ivory"),
        )}
      >
        {t("seva")}
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-x-3 -bottom-0.5 h-0.5 origin-center rounded-full bg-saffron transition-transform duration-300 ease-out-expo",
            active || open ? "scale-x-100" : "scale-x-0 group-hover/link:scale-x-100",
          )}
        />
        <ChevronDown
          aria-hidden="true"
          className={cn("size-3.5 transition-transform duration-300", open && "rotate-180")}
        />
      </button>

      {/* The padded wrapper bridges the gap, so the menu stays open while the mouse moves down. */}
      <div
        id={panelId}
        inert={!open}
        className={cn(
          "absolute top-full left-1/2 w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2 pt-7 transition-[opacity,translate,visibility] duration-300 ease-out-expo",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1.5 opacity-0",
        )}
      >
        <div className="grid grid-cols-[1fr_15rem] gap-2 rounded-2xl border border-ink/10 bg-ivory p-2 text-ink shadow-[0_24px_60px_-20px_rgb(23_16_11/0.45)]">
          <ul className="p-1">
            {services.map((service) => (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  onClick={close}
                  className="group flex items-start gap-3.5 rounded-xl p-3 transition-colors duration-200 hover:bg-sand/60 focus-visible:bg-sand/60"
                >
                  <span
                    className={cn("grid size-10 shrink-0 place-items-center rounded-lg", chip[service.tone])}
                  >
                    <CauseIcon cause={service.cause} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[0.95rem] font-semibold">
                      {tx(service.title, locale)}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                      />
                    </span>
                    <span className="mt-0.5 block text-[0.84rem] leading-snug text-ink-soft">
                      {tx(service.short, locale)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-col justify-between rounded-xl bg-night p-5 text-ivory">
            <div>
              <p className="text-[0.78rem] font-medium text-sand/70">{t("megaEyebrow")}</p>
              <p className="mt-2 text-[1.05rem] leading-snug font-semibold">{t("megaTitle")}</p>
            </div>
            <div className="mt-6 space-y-3">
              <Button href="/donate" size="sm" variant="donate" className="w-full" onClick={close}>
                {tc("donate")}
              </Button>
              <Link
                href="/services"
                onClick={close}
                className="flex items-center justify-center gap-1.5 text-[0.85rem] font-medium text-sand/85 transition-colors hover:text-ivory"
              >
                {t("allServices")}
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
