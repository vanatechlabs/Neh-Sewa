import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** Marks development-only demo content. Never rendered for real items. */
export function DemoBadge({ className }: { className?: string }) {
  const t = useTranslations("common");
  return (
    <span
      title={t("demoNote")}
      className={cn(
        "inline-flex items-center rounded-full border border-dashed border-current bg-ivory/90 px-2.5 py-0.5 text-[0.68rem] font-extrabold tracking-[0.14em] text-maroon uppercase",
        className,
      )}
    >
      {t("demo")}
    </span>
  );
}
