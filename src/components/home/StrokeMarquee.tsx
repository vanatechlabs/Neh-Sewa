import { useTranslations } from "next-intl";
import { Marquee } from "@/components/motion/Marquee";
import { cn } from "@/lib/utils";

function Row({ words, filledEvery }: { words: string[]; filledEvery?: number }) {
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="flex items-center">
          <span
            className={cn(
              "px-6 font-serif text-[clamp(3.5rem,11vw,10rem)] leading-[1.15] font-medium tracking-tight whitespace-nowrap md:px-10",
              filledEvery && i % filledEvery === 1 ? "text-maroon" : "text-stroke-ink",
            )}
          >
            {word}
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8 shrink-0 text-saffron md:size-12">
            <path
              d="M12 2c1.2 4.6 5.4 8.8 10 10-4.6 1.2-8.8 5.4-10 10-1.2-4.6-5.4-8.8-10-10 4.6-1.2 8.8-5.4 10-10Z"
              fill="currentColor"
            />
          </svg>
        </span>
      ))}
    </>
  );
}

/** Giant outlined words drifting in two directions; scroll speeds them up. */
export function StrokeMarquee() {
  const c = useTranslations("causes");
  const m = useTranslations("marquee");
  const causes = [c("ann"), c("vastra"), c("gau")];
  const values = [m("warmth"), m("dignity"), m("sneh"), m("honesty")];

  return (
    <section
      aria-label={`${causes.join(", ")}. ${values.join(", ")}.`}
      className="overflow-hidden bg-ivory py-12 md:py-20"
    >
      <div aria-hidden="true" className="-rotate-2">
        <Marquee speed={45} direction={1}>
          <Row words={causes} />
        </Marquee>
        <Marquee speed={40} direction={-1} className="mt-2">
          <Row words={values} filledEvery={2} />
        </Marquee>
      </div>
    </section>
  );
}
