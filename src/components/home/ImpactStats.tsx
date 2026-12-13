import { ArrowRight, ArrowUpRight, CircleCheck, Shirt, Soup, Sprout } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import handsArt from "@/assets/iconsbg/hand.png";
import { Link } from "@/i18n/navigation";
import { demoHisaab, hisaabEntries, summarise } from "@/data/hisaab";
import { services } from "@/data/services";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { ItemIcon } from "@/components/ui/Icons";
import type { CauseId, ImpactKey } from "@/types";
import { cn, tx, withDemo } from "@/lib/utils";

/** Icon, colours and the sewa tag for each impact card. */
const look: Record<ImpactKey, { Icon: LucideIcon | "blanket"; icon: string; tag: string; cause?: CauseId }> =
  {
    meals: {
      Icon: Soup,
      icon: "bg-saffron/12 text-saffron-deep",
      tag: "border-saffron/30 bg-saffron/10 text-saffron-deep",
      cause: "ann",
    },
    blankets: {
      Icon: "blanket",
      icon: "bg-maroon/10 text-maroon",
      tag: "border-maroon/25 bg-maroon/[0.07] text-maroon",
      cause: "vastra",
    },
    clothes: {
      Icon: Shirt,
      icon: "bg-maroon/10 text-maroon",
      tag: "border-maroon/25 bg-maroon/[0.07] text-maroon",
    },
    cowDays: {
      Icon: Sprout,
      icon: "bg-leaf/12 text-leaf-deep",
      tag: "border-leaf/30 bg-leaf/10 text-leaf-deep",
      cause: "gau",
    },
  };

/** Desktop columns: the wider summary card, then one column per impact card. */
const columns: Record<number, string> = {
  0: "lg:grid-cols-1",
  1: "lg:grid-cols-[1.75fr_minmax(0,1fr)]",
  2: "lg:grid-cols-[1.75fr_repeat(2,minmax(0,1fr))]",
  3: "lg:grid-cols-[1.75fr_repeat(3,minmax(0,1fr))]",
  4: "lg:grid-cols-[1.75fr_repeat(4,minmax(0,1fr))]",
};

/** The user's card shadow, used across the home page. */
const shadow = "shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)]";

/**
 * Counters calculated ONLY from the Hisaab entries: a summary card with the
 * amount spent and the bills, then one card per kind of impact. With no real
 * entries the section is hidden in production (labelled demo data while developing).
 */
export function ImpactStats({ number = "03" }: { number?: string }) {
  const t = useTranslations("impact");
  const locale = useLocale();
  const entries = withDemo(hisaabEntries, demoHisaab);
  if (entries.length === 0) return null;

  const isDemo = hisaabEntries.length === 0;
  const s = summarise(entries);
  const purchases = entries.filter((e) => e.kind === "out");
  const billed = purchases.filter((e) => e.billUrl).length;
  const allBilled = purchases.length > 0 && billed === purchases.length;
  const cards = (["meals", "blankets", "clothes", "cowDays"] as const).filter((key) => s.impact[key] > 0);
  const causeName = (cause: CauseId) => tx(services.find((sv) => sv.cause === cause)!.title, locale);

  // z-[6] keeps the home page thread (z-[5]) behind this white section.
  return (
    <section className="relative isolate z-[6] border-y border-ink/[0.06] bg-white py-7 md:py-8">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2.5 text-[0.78rem] font-bold tracking-[0.2em] text-[#c9471a] uppercase hi:text-base hi:tracking-normal">
              <span aria-hidden="true" className="size-2 rounded-full bg-[#c9471a]" />
              <span className="tabular-nums">{number}</span>
              {t("eyebrow")}
              {isDemo && <DemoBadge className="ml-1" />}
            </p>
            <h2 className="mt-1.5 font-serif text-[clamp(1.55rem,2.6vw,2.1rem)] leading-[1.12] font-medium tracking-tight text-[#2b1710]">
              {t("title")}
            </h2>
            <p className="mt-1.5 text-[0.92rem] leading-relaxed font-medium text-ink-soft">
              {t("text")}
              {allBilled && <> {t("billsAll")}</>}
            </p>
          </div>
          <div className="relative flex flex-wrap items-center gap-3">
            {/* Hands giving food, cloth and a sprout, resting just above the buttons (wide screens). */}
            <Image
              src={handsArt}
              alt=""
              sizes="96px"
              className="pointer-events-none absolute right-4 bottom-full mb-1 hidden h-auto w-20 lg:block"
            />
            {allBilled && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/80 px-3 py-1.5 text-[0.78rem] font-semibold text-ink-soft">
                <CircleCheck aria-hidden="true" className="size-3.5 text-leaf-deep" />
                {t("allBilled")}
              </span>
            )}
            <Link
              href="/hisaab"
              className="group inline-flex items-center gap-2 rounded-full bg-[#c9471a] px-5 py-2.5 text-[0.9rem] font-semibold text-ivory shadow-[0_10px_22px_-12px_rgb(201_71_26/0.85)] transition-colors duration-300 hover:bg-maroon"
            >
              {t("seeHisaab")}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>

        {/* Summary card + one card per kind of impact */}
        <Reveal stagger className={cn("mt-5 grid grid-cols-2 gap-3.5 lg:gap-4", columns[cards.length])}>
          <div
            className={cn(
              "col-span-2 flex flex-col justify-between rounded-2xl border border-saffron/25 bg-[linear-gradient(160deg,#fffaf3,#fbf0e2)] px-5 py-4 lg:col-span-1",
              shadow,
            )}
          >
            <div>
              <p className="text-[0.72rem] font-bold tracking-[0.14em] text-[#c9471a] uppercase hi:text-[0.85rem] hi:tracking-normal">
                {t("summaryLabel")}
              </p>
              <Counter
                value={s.spent}
                format="currency"
                className="mt-1.5 block text-[clamp(1.8rem,2.6vw,2.3rem)] leading-none font-bold tracking-tight text-[#2b1710] tabular-nums"
              />
              <p className="mt-1 text-[0.85rem] text-ink-soft">{t("summarySpent")}</p>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-3">
              <div>
                <p className="text-[0.88rem] font-semibold text-ink">
                  {t("summaryCount", { count: purchases.length })}
                </p>
                <p className="text-[0.76rem] text-ink-soft">
                  {allBilled ? t("summaryBillsAll") : t("summaryBills", { billed, count: purchases.length })}
                </p>
              </div>
              <Link
                href="/hisaab"
                className="group inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ink/20 bg-white/70 px-3 py-1.5 text-[0.8rem] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
              >
                {t("viewBills")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>

          {cards.map((key) => {
            const { Icon, icon, tag, cause } = look[key];
            return (
              <div
                key={key}
                className={cn(
                  "group flex flex-col justify-center rounded-2xl border border-ink/[0.08] bg-white px-4 py-3.5 transition-[translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 lg:px-4.5 lg:py-4",
                  shadow,
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", icon)}>
                    {Icon === "blanket" ? (
                      <ItemIcon name="blanket" className="size-[18px]" />
                    ) : (
                      <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
                    )}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold whitespace-nowrap",
                      tag,
                    )}
                  >
                    {cause ? causeName(cause) : t("winterWear")}
                  </span>
                </div>
                <Counter
                  value={s.impact[key]}
                  className="mt-2.5 block text-[1.75rem] leading-none font-bold tracking-tight text-[#c9471a] tabular-nums"
                />
                <p className="mt-1.5 text-[0.9rem] leading-tight font-semibold text-[#2b1710]">{t(key)}</p>
                <p className="mt-1 text-[0.78rem] leading-snug text-ink-soft">{t(`sub.${key}`)}</p>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
