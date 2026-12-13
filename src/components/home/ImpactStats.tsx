import { ArrowUpRight, IndianRupee, ReceiptText, Shirt, Soup, Sprout } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { demoHisaab, hisaabEntries, summarise } from "@/data/hisaab";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { ItemIcon } from "@/components/ui/Icons";
import { cn, withDemo } from "@/lib/utils";

type StatKey = "meals" | "blankets" | "clothes" | "cowDays" | "spent" | "drives";

/** Icon and chip colour for each counter. */
const look: Record<StatKey, { Icon: LucideIcon | "blanket"; chip: string }> = {
  meals: { Icon: Soup, chip: "bg-saffron/12 text-saffron-deep" },
  blankets: { Icon: "blanket", chip: "bg-maroon/10 text-maroon" },
  clothes: { Icon: Shirt, chip: "bg-maroon/10 text-maroon" },
  cowDays: { Icon: Sprout, chip: "bg-leaf/12 text-leaf-deep" },
  spent: { Icon: IndianRupee, chip: "bg-saffron/12 text-saffron-deep" },
  drives: { Icon: ReceiptText, chip: "bg-ink/[0.07] text-ink" },
};

/**
 * Counters calculated ONLY from the Hisaab entries, in one row. With no real
 * entries the section is hidden in production (and shows labelled demo data
 * while developing).
 */
export function ImpactStats({ number = "03" }: { number?: string }) {
  const t = useTranslations("impact");
  const entries = withDemo(hisaabEntries, demoHisaab);
  if (entries.length === 0) return null;

  const isDemo = hisaabEntries.length === 0;
  const s = summarise(entries);
  const stats = (
    [
      { key: "meals", value: s.impact.meals },
      { key: "blankets", value: s.impact.blankets },
      { key: "clothes", value: s.impact.clothes },
      { key: "cowDays", value: s.impact.cowDays },
      { key: "spent", value: s.spent, currency: true },
      { key: "drives", value: s.drives },
    ] as { key: StatKey; value: number; currency?: boolean }[]
  ).filter((stat) => stat.value > 0 || stat.key === "spent" || stat.key === "drives");

  return (
    <section className="relative isolate overflow-hidden border-y border-ink/[0.06] bg-[linear-gradient(180deg,#fff9f1_0%,#fbf1e4_100%)] py-10 md:py-12">
      {/* faint dotted texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(rgb(232_118_30/0.12)_1px,transparent_1px)] [mask-image:linear-gradient(90deg,transparent,black_30%,black_70%,transparent)] [background-size:18px_18px]"
      />

      <div className="container-x">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2.5 text-[0.78rem] font-bold tracking-[0.2em] text-saffron-deep uppercase hi:text-base hi:tracking-normal">
              <span data-yarn-knot="" aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
              <span className="tabular-nums">{number}</span>
              {t("eyebrow")}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.6rem,2.8vw,2.2rem)] leading-[1.15] font-medium tracking-tight text-[#3b150b]">
              {t("title")}
            </h2>
            <p className="mt-1.5 text-[0.95rem] font-medium text-ink-soft">{t("text")}</p>
          </div>
          <div className="flex items-center gap-3">
            {isDemo && <DemoBadge />}
            <Link
              href="/hisaab"
              className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white/70 px-4 py-2 text-[0.85rem] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
            >
              {t("seeHisaab")}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>

        {/* Counters, one row on desktop */}
        <Reveal
          stagger
          className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-ink/[0.08] shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)] sm:grid-cols-3 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none"
        >
          {stats.map(({ key, value, currency }) => {
            const { Icon, chip } = look[key];
            return (
              <div
                key={key}
                className="flex items-center gap-3 bg-white px-4 py-4 lg:flex-col lg:items-start lg:gap-2.5 lg:px-5 lg:py-5"
              >
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", chip)}>
                  {Icon === "blanket" ? (
                    <ItemIcon name="blanket" className="size-5" />
                  ) : (
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                  )}
                </span>
                <div className="min-w-0">
                  <Counter
                    value={value}
                    format={currency ? "currency" : "number"}
                    className={cn(
                      "block text-[1.55rem] leading-none font-semibold tracking-tight tabular-nums",
                      currency ? "text-saffron-deep" : "text-[#3b150b]",
                    )}
                  />
                  <p className="mt-1 text-[0.72rem] leading-tight font-bold tracking-[0.08em] text-ink-soft uppercase hi:text-[0.82rem] hi:tracking-normal">
                    {t(key)}
                  </p>
                </div>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
