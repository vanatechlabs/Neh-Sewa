import { useTranslations } from "next-intl";
import { Marquee } from "@/components/motion/Marquee";
import { cn } from "@/lib/utils";

/** Search phrases people use, each answered somewhere on the site. */
const KEYS = ["food", "blankets", "gau", "upi", "clothes", "hungry", "fodder", "open"] as const;

/** Brand colours in turn, filled and outlined alternately. 8 phrases ÷ 4 styles keeps the rhythm across repeats. */
const STYLES = [
  "bg-[linear-gradient(90deg,#f39a45,#d9661a)] bg-clip-text text-transparent",
  "text-transparent [-webkit-text-stroke:1px_var(--color-maroon)]",
  "bg-[linear-gradient(90deg,#4f8f47,#2f5f2b)] bg-clip-text text-transparent",
  "text-transparent [-webkit-text-stroke:1px_var(--color-saffron-deep)]",
];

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
 * One straight marquee on the page background, drifting left to right. Phrases
 * cycle through saffron, maroon and green, filled and outlined in turn. Scrolling speeds it up.
 */
export function RibbonMarquee() {
  const t = useTranslations("marquee");
  const phrases = KEYS.map((key) => t(key));
  const loop = [...phrases, ...phrases, ...phrases];

  return (
    <section aria-label={phrases.join(", ")} className="relative overflow-hidden bg-ivory py-2 md:py-3">
      <Marquee speed={40} direction={-1} steady>
        {loop.map((phrase, i) => (
          <span key={i} aria-hidden="true" className="flex items-center">
            <span
              className={cn(
                "px-5 font-serif text-[clamp(1.35rem,2.4vw,2.1rem)] leading-[1.3] font-medium tracking-tight whitespace-nowrap md:px-8 hi:leading-[1.45]",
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
