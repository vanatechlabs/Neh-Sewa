import { useTranslations } from "next-intl";
import { Marquee } from "@/components/motion/Marquee";
import { cn } from "@/lib/utils";

/** Search phrases that the trust cards above do not already say. */
const KEYS = ["ann", "kapda", "gau", "winter", "birthday", "memory", "elders", "warmth"] as const;

/** One colour: filled and outlined in turn (an even phrase count keeps the rhythm). */
const STYLES = ["text-[#3b150b]", "text-transparent [-webkit-text-stroke:1.2px_#3b150b]"];

function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0 text-saffron md:size-5">
      <path
        d="M12 2c1.2 4.6 5.4 8.8 10 10-4.6 1.2-8.8 5.4-10 10-1.2-4.6-5.4-8.8-10-10 4.6-1.2 8.8-5.4 10-10Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * One straight marquee on a white band, drifting left to right. Phrases
 * alternate between filled and outlined text in one colour. Scrolling speeds it up.
 */
export function RibbonMarquee() {
  const t = useTranslations("marquee");
  const phrases = KEYS.map((key) => t(key));
  const loop = [...phrases, ...phrases, ...phrases];

  return (
    <section
      aria-label={phrases.join(", ")}
      className="relative overflow-hidden border-y border-ink/[0.06] bg-white py-2.5 md:py-3"
    >
      <Marquee speed={40} direction={-1} steady>
        {loop.map((phrase, i) => (
          <span key={i} aria-hidden="true" className="flex items-center">
            <span
              className={cn(
                "px-6 font-serif text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.3] font-medium tracking-tight whitespace-nowrap md:px-9 hi:leading-[1.5]",
                STYLES[i % STYLES.length],
              )}
            >
              {phrase}
            </span>
            <Star />
          </span>
        ))}
      </Marquee>
    </section>
  );
}
