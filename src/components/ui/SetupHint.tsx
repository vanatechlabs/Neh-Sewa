import { useTranslations } from "next-intl";
import { cn, isDev } from "@/lib/utils";

interface SetupHintProps {
  label: string;
  className?: string;
  /** "dark" for use on dark bars such as the topbar. */
  tone?: "light" | "dark";
}

/**
 * Development-only marker for details that must be filled in src/data/site.ts.
 * Renders nothing in production, so empty details simply disappear.
 */
export function SetupHint({ label, className, tone = "light" }: SetupHintProps) {
  const t = useTranslations("common");
  if (!isDev) return null;
  return (
    <span
      title={t("setupNeeded")}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-dashed px-1.5 py-0.5 font-mono text-[0.72rem]",
        tone === "dark" ? "border-ember/50 text-ember" : "border-maroon/60 bg-ivory text-maroon",
        className,
      )}
    >
      [{label}]
    </span>
  );
}
