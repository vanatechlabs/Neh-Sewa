import type { ArtKey, Media } from "@/types";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Artwork } from "@/components/ui/Artwork";
import { Breadcrumb, type Crumb } from "@/components/ui/Breadcrumb";
import { RangoliDots } from "@/components/ui/Motifs";
import { cn } from "@/lib/utils";

interface PageBannerProps {
  eyebrow: string;
  title: string;
  intro?: string;
  crumbs: Crumb[];
  art?: ArtKey;
  media?: Media;
  /** Extra classes for the photo, e.g. "object-top" to choose which part stays in view. */
  imgClassName?: string;
  /** Moving layer over the photo and behind the text, e.g. steam. */
  effect?: React.ReactNode;
  children?: React.ReactNode;
  compact?: boolean;
  /** Show more of the photo: no rangoli, and shade only behind the menu and the text. */
  clear?: boolean;
}

/** Dark parallax banner at the top of every inner page. */
export function PageBanner({
  eyebrow,
  title,
  intro,
  crumbs,
  art = "night",
  media,
  imgClassName,
  effect,
  children,
  compact,
  clear,
}: PageBannerProps) {
  const bannerMedia: Media = media ?? { art, alt: { en: "", hi: "" } };

  return (
    <section className="relative isolate overflow-hidden bg-night text-ivory">
      <Parallax className="absolute inset-0 -z-20" speed={0.35}>
        <Artwork
          media={bannerMedia}
          className="h-full w-full bg-night"
          imgClassName={imgClassName}
          hideChip
          priority
          sizes="100vw"
        />
      </Parallax>
      <div
        className={cn(
          "absolute inset-0 -z-10",
          clear
            ? "bg-[linear-gradient(180deg,rgb(23_16_11/0.6)_0%,rgb(23_16_11/0.3)_28%,rgb(23_16_11/0.72)_60%,rgb(23_16_11/0.8)_100%)] md:bg-[linear-gradient(180deg,rgb(23_16_11/0.6)_0%,transparent_30%),linear-gradient(90deg,rgb(23_16_11/0.78)_0%,rgb(23_16_11/0.6)_38%,rgb(23_16_11/0.08)_72%)]"
            : "bg-[linear-gradient(180deg,rgb(23_16_11/0.78)_0%,rgb(23_16_11/0.55)_45%,rgb(23_16_11/0.96)_100%)]",
        )}
      />
      {effect && <div className="absolute inset-0 -z-10 overflow-hidden">{effect}</div>}
      {!clear && (
        <RangoliDots className="absolute -right-24 -bottom-24 -z-10 size-[26rem] text-saffron/25 md:size-[34rem]" />
      )}

      <div
        className={cn(
          "container-x flex flex-col justify-end pt-36 pb-14 md:pb-20",
          compact ? "min-h-[56svh]" : "min-h-[74svh]",
        )}
      >
        <Reveal y={16}>
          <Breadcrumb items={crumbs} tone="dark" />
        </Reveal>
        <div className="mt-10 flex items-end gap-3">
          <span
            aria-hidden="true"
            className="mb-[0.2rem] size-2.5 rounded-full bg-saffron ring-4 ring-saffron/25"
          />
          <p className="eyebrow text-ember">{eyebrow}</p>
        </div>
        <SplitReveal
          as="h1"
          immediate
          className="mt-6 max-w-5xl font-serif text-[clamp(2.5rem,6.4vw,5.75rem)] leading-[1] font-medium tracking-tight text-balance hi:leading-[1.2]"
        >
          {title}
        </SplitReveal>
        {intro && (
          <Reveal delay={0.1} y={16}>
            <p className="mt-7 max-w-2xl text-lg text-pretty text-sand/85 md:text-xl">{intro}</p>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
