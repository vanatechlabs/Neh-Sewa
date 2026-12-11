import { useTranslations } from "next-intl";
import { Marquee } from "@/components/motion/Marquee";
import { cn } from "@/lib/utils";

/** Search phrases that the trust cards above do not already say. */
const KEYS = ["ann", "kapda", "gau", "winter", "birthday", "memory", "elders", "warmth"] as const;

/**
 * Global-charity palette (navy, teal, coral, sunflower), filled and outlined in turn.
 * 8 phrases ÷ 4 styles keeps the rhythm across repeats.
 */
const STYLES = [
  "bg-[linear-gradient(90deg,#1b4b7a,#12355b)] bg-clip-text text-transparent",
  "text-transparent [-webkit-text-stroke:1px_#0e8a7d]",
  "bg-[linear-gradient(90deg,#f46a3c,#e0441f)] bg-clip-text text-transparent",
  "text-transparent [-webkit-text-stroke:1px_#d48a00]",
];

function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 shrink-0 text-[#f5a623] md:size-4">
      <path
        d="M12 2c1.2 4.6 5.4 8.8 10 10-4.6 1.2-8.8 5.4-10 10-1.2-4.6-5.4-8.8-10-10 4.6-1.2 8.8-5.4 10-10Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * One straight marquee on a white band, drifting left to right. Phrases
 * cycle through navy, teal, coral and sunflower, filled and outlined in turn. Scrolling speeds it up.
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
                "px-5 font-serif text-[clamp(1.2rem,1.9vw,1.65rem)] leading-[1.35] font-medium tracking-tight whitespace-nowrap md:px-7 hi:leading-[1.5]",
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
