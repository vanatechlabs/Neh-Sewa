import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  text?: string;
  /** Section number, e.g. "03". */
  number?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  id?: string;
  className?: string;
  titleClassName?: string;
  immediate?: boolean;
}

/**
 * Eyebrow with a thin line above, an optional section number, a split-text
 * title and an optional lead. The dot is a "knot" for the home page yarn line.
 */
export function SectionHeading({
  eyebrow,
  title,
  text,
  number,
  align = "left",
  tone = "light",
  as = "h2",
  id,
  className,
  titleClassName,
  immediate = false,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className={cn("relative max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <div className={cn("flex items-end gap-3", align === "center" && "justify-center")}>
        <span
          data-yarn-knot=""
          aria-hidden="true"
          className={cn(
            "mb-[0.2rem] size-2.5 shrink-0 rounded-full bg-saffron ring-4",
            dark ? "ring-saffron/25" : "ring-saffron/15",
          )}
        />
        <p className={cn("eyebrow", dark ? "text-ember" : "text-saffron-deep")}>
          <span>
            {number && (
              <span className={cn("mr-2 tabular-nums", dark ? "text-sand/75" : "text-ink-soft")}>
                {number}
              </span>
            )}
            {eyebrow}
          </span>
        </p>
      </div>
      <SplitReveal
        as={as}
        id={id}
        immediate={immediate}
        className={cn(
          "mt-6 font-serif text-display font-medium text-balance",
          dark ? "text-ivory" : "text-ink",
          titleClassName,
        )}
      >
        {title}
      </SplitReveal>
      {text && (
        <Reveal delay={0.15}>
          <p
            className={cn(
              "mt-6 max-w-2xl text-lg text-pretty",
              dark ? "text-sand/85" : "text-ink-soft",
              align === "center" && "mx-auto",
            )}
          >
            {text}
          </p>
        </Reveal>
      )}
    </div>
  );
}
