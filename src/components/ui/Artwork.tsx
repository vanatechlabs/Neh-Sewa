import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ImageIcon } from "lucide-react";
import type { Media } from "@/types";
import { artSrc, cn, isDev, tx } from "@/lib/utils";

interface ArtworkProps {
  media: Media;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Hide the development-only "photo placeholder" chip. */
  hideChip?: boolean;
  imgClassName?: string;
}

/**
 * Shows a real photo when `media.src` is set, otherwise the matching original
 * placeholder art. In development a small chip marks placeholders so they are
 * never mistaken for real photos.
 */
export function Artwork({
  media,
  className,
  sizes = "100vw",
  priority,
  hideChip,
  imgClassName,
}: ArtworkProps) {
  const locale = useLocale();
  const t = useTranslations("common");
  const src = media.src || artSrc(media.art);
  const isPlaceholder = !media.src;

  return (
    <div className={cn("relative overflow-hidden bg-sand", className)}>
      <Image
        src={src}
        alt={tx(media.alt, locale)}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={src.endsWith(".svg")}
        className={cn("object-cover", media.focus, imgClassName)}
      />
      {isPlaceholder && isDev && !hideChip && (
        <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-night/70 px-2.5 py-1 text-[0.7rem] font-semibold text-ivory backdrop-blur">
          <ImageIcon aria-hidden="true" className="size-3" />
          {t("photoPlaceholder")}
        </span>
      )}
    </div>
  );
}
