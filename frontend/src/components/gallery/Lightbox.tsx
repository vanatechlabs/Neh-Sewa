"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import YetAnotherLightbox, { type Slide } from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Video from "yet-another-react-lightbox/plugins/video";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import type { GalleryItem } from "@/types";
import { useLenis } from "@/components/motion/SmoothScroll";
import { tx } from "@/lib/utils";

interface LightboxProps {
  items: GalleryItem[];
  /** -1 = closed */
  index: number;
  onClose: () => void;
}

export function toSlides(items: GalleryItem[], locale: string): Slide[] {
  return items.map((item) => {
    const description = `${tx(item.caption, locale)}${item.demo ? " · DEMO" : ""}`;
    if (item.type === "video" && item.src) {
      return {
        type: "video" as const,
        sources: [{ src: item.src, type: "video/mp4" }],
        poster: item.poster,
        width: item.width,
        height: item.height,
        description,
      };
    }
    return {
      src: item.type === "video" ? (item.poster ?? item.src) : item.src,
      alt: tx(item.alt, locale),
      width: item.width,
      height: item.height,
      description,
    };
  });
}

export function Lightbox({ items, index, onClose }: LightboxProps) {
  const locale = useLocale();
  const t = useTranslations("common");
  const lenis = useLenis();
  const open = index >= 0;

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [open, lenis]);

  return (
    <YetAnotherLightbox
      open={open}
      index={Math.max(index, 0)}
      close={onClose}
      slides={toSlides(items, locale)}
      plugins={[Captions, Video, Zoom]}
      captions={{ descriptionTextAlign: "center", descriptionMaxLines: 3 }}
      video={{ controls: true, playsInline: true, muted: true }}
      controller={{ closeOnBackdropClick: true }}
      labels={{ Previous: t("previous"), Next: t("next"), Close: t("close") }}
      styles={{ container: { backgroundColor: "rgba(23, 16, 11, 0.96)" } }}
    />
  );
}
