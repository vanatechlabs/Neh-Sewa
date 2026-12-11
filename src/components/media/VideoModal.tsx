"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Helper } from "@/types";
import { useLenis } from "@/components/motion/SmoothScroll";
import { Artwork } from "@/components/ui/Artwork";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { tx } from "@/lib/utils";

interface VideoModalProps {
  helper: Helper | null;
  onClose: () => void;
}

/**
 * Accessible video dialog. Videos start muted with captions on (never
 * autoplay with sound); people unmute with the native controls.
 */
export function VideoModal({ helper, onClose }: VideoModalProps) {
  const t = useTranslations("helpers");
  const tc = useTranslations("common");
  const locale = useLocale();
  const lenis = useLenis();
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const open = helper !== null;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialog.current) {
        const nodes = dialog.current.querySelectorAll<HTMLElement>("button, video, a[href]");
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      lenis?.start();
      previous?.focus();
    };
  }, [open, onClose, lenis]);

  if (!helper || typeof document === "undefined") return null;

  const name = tx(helper.name, locale);
  const captions = helper.captions ?? {};

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={t("dialog", { name })}
      data-lenis-prevent=""
      className="fixed inset-0 z-[130] flex items-center justify-center bg-night/92 p-4 backdrop-blur-sm sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl">
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label={tc("close")}
          className="absolute -top-14 right-0 grid size-11 place-items-center rounded-full bg-ivory text-ink hover:bg-saffron"
        >
          <X aria-hidden="true" className="size-5" />
        </button>

        <div className="relative aspect-video overflow-hidden rounded-[24px] bg-night shadow-warm-lg">
          {helper.video ? (
            <video
              className="h-full w-full object-contain"
              src={helper.video}
              controls
              autoPlay
              muted
              playsInline
              preload="metadata"
              poster={helper.poster.src}
            >
              {captions.en && (
                <track
                  kind="captions"
                  src={captions.en}
                  srcLang="en"
                  label="English"
                  default={locale === "en"}
                />
              )}
              {captions.hi && (
                <track
                  kind="captions"
                  src={captions.hi}
                  srcLang="hi"
                  label="हिंदी"
                  default={locale === "hi"}
                />
              )}
            </video>
          ) : (
            <div className="relative h-full w-full">
              <Artwork
                media={helper.poster}
                className="h-full w-full"
                hideChip
                sizes="(min-width: 1024px) 56rem, 100vw"
              />
              <div className="absolute inset-0 grid place-items-center bg-night/60 p-6 text-center">
                <div>
                  {helper.demo && <DemoBadge />}
                  <p className="mt-3 text-lg font-semibold text-ivory">{t("noVideo")}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 text-ivory">
          <p className="text-xl font-extrabold">{name}</p>
          <p className="mt-1 text-sand/80">“{tx(helper.quote, locale)}”</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
