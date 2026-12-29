"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

interface AccordionProps {
  items: AccordionItem[];
  tone?: "light" | "dark";
  defaultOpen?: string | null;
  /** Small separate cards (for sidebars) instead of the large divided list. */
  compact?: boolean;
  className?: string;
}

export function Accordion({
  items,
  tone = "light",
  defaultOpen,
  compact = false,
  className,
}: AccordionProps) {
  const uid = useId();
  const [open, setOpen] = useState<string | null>(
    defaultOpen === undefined ? (items[0]?.id ?? null) : defaultOpen,
  );
  const dark = tone === "dark";

  return (
    <div
      className={cn(
        compact ? "space-y-2" : "divide-y border-y",
        !compact && (dark ? "divide-ivory/15 border-ivory/15" : "hairline divide-ink/12"),
        className,
      )}
    >
      {items.map((item) => {
        const isOpen = open === item.id;
        const btnId = `${uid}-${item.id}-btn`;
        const panelId = `${uid}-${item.id}-panel`;
        return (
          <div
            key={item.id}
            className={cn(
              compact &&
                "rounded-xl bg-white px-4 shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(27_31_35/0.15)]",
            )}
          >
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.id)}
                className={cn(
                  compact
                    ? "flex w-full items-center justify-between gap-4 py-3 text-left text-[0.92rem] font-semibold transition-colors"
                    : "flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-bold transition-colors md:text-xl",
                  dark ? "text-ivory hover:text-ember" : "text-ink hover:text-maroon",
                )}
              >
                <span>{item.title}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid shrink-0 place-items-center rounded-full border transition-[transform,background-color,color] duration-500 ease-out-expo",
                    compact ? "size-7" : "size-9",
                    dark ? "border-ivory/25" : "border-ink/15",
                    isOpen && "rotate-45 border-transparent bg-saffron text-night",
                  )}
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              inert={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows] duration-500 ease-out-expo",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <p
                  className={cn(
                    compact ? "pb-3.5 text-[0.85rem] leading-relaxed" : "max-w-2xl pb-7",
                    dark ? "text-sand/85" : "text-ink-soft",
                  )}
                >
                  {item.content}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
