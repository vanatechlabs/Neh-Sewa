import { cn } from "@/lib/utils";

interface RollTextProps {
  text: string;
  /** Colour of the copy that rolls in on hover. */
  hoverClassName: string;
  /** Roll letter by letter (Latin) or as one word (Devanagari, whose letters join up). */
  perLetter?: boolean;
}

/**
 * Hover effect for nav links (the parent needs the `group/nav` class): the label
 * rolls up and out, letter by letter, while a coloured copy rolls in from below.
 * Screen readers get the plain text once.
 */
export function RollText({ text, hoverClassName, perLetter = true }: RollTextProps) {
  const parts = perLetter ? Array.from(text) : [text];
  const letters = (incoming: boolean) =>
    parts.map((part, i) => (
      <span
        key={i}
        className={cn(
          "inline-block whitespace-pre transition-transform duration-500 ease-out-expo",
          incoming
            ? "translate-y-full group-hover/nav:translate-y-0 group-focus-visible/nav:translate-y-0"
            : "group-hover/nav:-translate-y-full group-focus-visible/nav:-translate-y-full",
        )}
        style={{ transitionDelay: `${i * 22}ms` }}
      >
        {part}
      </span>
    ));

  return (
    <span className="relative block overflow-hidden">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="block">
        {letters(false)}
      </span>
      <span aria-hidden="true" className={cn("absolute inset-0 block", hoverClassName)}>
        {letters(true)}
      </span>
    </span>
  );
}
