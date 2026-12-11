import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The round emblem cut from /public/logo.webp (cow in a gunny-bag cover, grain,
 * folded clothes and giving hands) with a transparent background, so it sits
 * on dark and light surfaces alike. Regenerate it if the logo changes (see README).
 */
export const LOGO_MARK_SRC = "/brand/logo-mark.png";

interface BrandMarkProps {
  className?: string;
  /** Rendered size in px (the image is square). */
  size?: number;
  priority?: boolean;
  /** Empty when the brand name is written next to it. */
  alt?: string;
}

export function BrandMark({ className, size = 44, priority, alt = "" }: BrandMarkProps) {
  return (
    <Image
      src={LOGO_MARK_SRC}
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      className={cn("shrink-0 rounded-full", className)}
    />
  );
}

/**
 * The logo lockup (emblem + "NEH SEWA / नेह सेवा", without the small tagline row)
 * with a transparent background, built from /public/logo.webp by `npm run logo`.
 * - colour: original colours, for light backgrounds
 * - light:  the same logo with light text, for dark backgrounds
 */
export const LOGO_FULL_SRC = "/brand/logo-lockup-color.png";
export const LOGO_FULL_LIGHT_SRC = "/brand/logo-lockup-light.png";
const FULL_RATIO = 908 / 336;

interface FullLogoProps {
  locale: string;
  /** "light" = sits on a dark background (light text); "dark" = sits on a light one. */
  tone?: "light" | "dark";
  className?: string;
  priority?: boolean;
  height?: number;
}

/**
 * Both versions are stacked and crossfade, so the logo follows the navbar as it
 * morphs. The images fill the box, so a changing height animates smoothly.
 */
export function FullLogo({ locale, tone = "light", className, priority, height = 48 }: FullLogoProps) {
  const width = Math.round(height * FULL_RATIO);
  const alt = locale === "hi" ? "नेह सेवा" : "Neh Sewa";
  const shared = { fill: true, sizes: "220px", quality: 80 } as const;
  return (
    <span className={cn("relative block shrink-0", className)} style={{ width, height }}>
      <Image
        {...shared}
        src={LOGO_FULL_LIGHT_SRC}
        alt={tone === "light" ? alt : ""}
        priority={priority}
        className={cn(
          "object-contain drop-shadow-[0_1px_8px_rgb(0_0_0/0.35)] transition-opacity duration-500",
          tone === "light" ? "opacity-100" : "opacity-0",
        )}
      />
      <Image
        {...shared}
        src={LOGO_FULL_SRC}
        alt={tone === "dark" ? alt : ""}
        className={cn(
          "object-contain transition-opacity duration-500",
          tone === "dark" ? "opacity-100" : "opacity-0",
        )}
      />
    </span>
  );
}

interface LogoProps {
  locale: string;
  className?: string;
  tone?: "dark" | "light";
  priority?: boolean;
}

/** Emblem + bilingual wordmark. The active language leads. */
export function Logo({ locale, className, tone = "dark", priority }: LogoProps) {
  const primary = locale === "hi" ? "नेह सेवा" : "Neh Sewa";
  const secondary = locale === "hi" ? "Neh Sewa" : "नेह सेवा";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark
        size={44}
        priority={priority}
        className={cn(
          "size-11 shadow-[0_2px_10px_rgb(23_16_11/0.35)] ring-2",
          tone === "light" ? "ring-ember/40" : "ring-maroon/15",
        )}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[1.15rem] font-extrabold tracking-tight",
            tone === "light" ? "text-ivory" : "text-ink",
          )}
        >
          {primary}
        </span>
        <span
          lang={locale === "hi" ? "en" : "hi"}
          className={cn(
            "mt-0.5 text-[0.72rem] font-semibold",
            tone === "light" ? "text-sand/75" : "text-ink-soft",
          )}
        >
          {secondary}
        </span>
      </span>
    </span>
  );
}
