import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

interface SectionHeaderProps {
  number: string;
  eyebrow: string;
  title: string;
  text?: string;
  /** Optional pill link on the right. */
  cta?: { href: string; label: string };
}

/** Compact home page heading, in the same type as the How it works and Gallery sections. */
export function SectionHeader({ number, eyebrow, title, text, cta }: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
      <div className="max-w-2xl">
        <p className="flex items-center gap-2.5 text-[0.78rem] font-bold tracking-[0.2em] text-saffron-deep uppercase hi:text-base hi:tracking-normal">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
          <span className="tabular-nums">{number}</span>
          {eyebrow}
          <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
        </p>
        <h2 className="mt-2 font-serif text-[clamp(1.55rem,2.8vw,2.2rem)] leading-[1.15] font-medium tracking-tight text-balance text-[#3b150b]">
          {title}
        </h2>
        {text && <p className="mt-2 text-[0.92rem] leading-relaxed font-medium text-ink-soft">{text}</p>}
      </div>
      {cta && (
        <Link
          href={cta.href}
          className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white/70 px-4 py-2 text-[0.85rem] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
        >
          {cta.label}
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      )}
    </div>
  );
}
