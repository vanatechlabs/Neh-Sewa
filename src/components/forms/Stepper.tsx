"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface StepperProps {
  steps: string[];
  current: number;
  onStepClick?: (index: number) => void;
}

/** Numbered steps with a filling line. Completed steps can be revisited. */
export function Stepper({ steps, current, onStepClick }: StepperProps) {
  const t = useTranslations("donation");
  return (
    <div>
      <p className="sr-only" aria-live="polite">
        {t("stepOf", { current: current + 1, total: steps.length })}: {steps[current]}
      </p>
      <ol className="relative flex items-start justify-between gap-2">
        <span
          aria-hidden="true"
          className="absolute top-5 right-[8%] left-[8%] h-0.5 rounded-full bg-ink/10"
        />
        <span
          aria-hidden="true"
          className="absolute top-5 left-[8%] h-0.5 origin-left rounded-full bg-maroon transition-transform duration-700 ease-out-expo"
          style={{
            width: "84%",
            transform: `scaleX(${steps.length > 1 ? current / (steps.length - 1) : 1})`,
          }}
        />
        {steps.map((label, i) => {
          const done = i < current;
          const active = i === current;
          const clickable = done && onStepClick;
          return (
            <li key={label} className="relative z-10 flex flex-1 flex-col items-center gap-2 text-center">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(i)}
                aria-current={active ? "step" : undefined}
                aria-label={`${i + 1}. ${label}`}
                className={cn(
                  "grid size-10 place-items-center rounded-full border-2 font-extrabold tabular-nums transition-colors duration-500",
                  done && "border-maroon bg-maroon text-ivory hover:bg-maroon-deep",
                  active && "border-maroon bg-ivory text-maroon shadow-glow",
                  !done && !active && "border-ink/15 bg-ivory text-ink-soft",
                  clickable ? "cursor-pointer" : "cursor-default",
                )}
              >
                {done ? <Check aria-hidden="true" className="size-4" /> : i + 1}
              </button>
              <span className={cn("text-sm font-bold", active ? "text-ink" : "text-ink-soft")}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
