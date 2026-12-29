import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface DisclaimerProps {
  tone?: "light" | "dark";
  /** Also state that only Indian bank accounts / UPI are accepted. */
  indiaOnly?: boolean;
  className?: string;
}

/** The mandatory honesty notice, always in the active language. */
export function Disclaimer({ tone = "light", indiaOnly = false, className }: DisclaimerProps) {
  const t = useTranslations("disclaimer");
  const dark = tone === "dark";
  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-2xl border p-4 text-sm leading-relaxed",
        dark ? "border-ivory/15 bg-ivory/[0.04] text-sand/85" : "border-ink/12 bg-sand/50 text-ink-soft",
        className,
      )}
    >
      <Info
        aria-hidden="true"
        className={cn("mt-0.5 size-4 shrink-0", dark ? "text-ember" : "text-saffron-deep")}
      />
      <div className="space-y-1.5">
        <p>{t("text")}</p>
        {indiaOnly && <p>{t("indiaOnly")}</p>}
      </div>
    </div>
  );
}
