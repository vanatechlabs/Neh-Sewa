"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface FilterTabsProps<T extends string> {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  tone?: "light" | "dark";
}

/** Accessible tab-style filter (radio group semantics with arrow-key support). */
export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  tone = "light",
}: FilterTabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const dark = tone === "dark";

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length;
    refs.current[next]?.focus();
    onChange(options[next].value);
  };

  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((opt, i) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold transition-colors duration-300",
              active
                ? dark
                  ? "border-ivory bg-ivory text-ink"
                  : "border-ink bg-ink text-ivory"
                : dark
                  ? "border-ivory/20 text-sand hover:border-ivory/60"
                  : "border-ink/15 text-ink hover:border-ink/50",
            )}
          >
            {opt.label}
            {opt.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  active ? "bg-saffron text-night" : "bg-ink/8",
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
