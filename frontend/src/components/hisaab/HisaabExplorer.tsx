"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronDown, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { summarise } from "@/data/hisaab";
import type { HisaabEntry } from "@/types";
import { FilterTabs } from "@/components/gallery/FilterTabs";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { cn, formatDate, formatINR, formatNumber, monthKey, tx } from "@/lib/utils";

type CauseFilter = HisaabEntry["cause"] | "all";

const CAUSES = ["ann", "vastra", "gau", "general"] as const;

/** Sewa and month filters over a ledger with one page per month. */
export function HisaabExplorer({ entries, isDemo }: { entries: HisaabEntry[]; isDemo: boolean }) {
  const t = useTranslations("hisaabPage");
  const tc = useTranslations("causes");
  const locale = useLocale();
  const [month, setMonth] = useState("all");
  const [cause, setCause] = useState<CauseFilter>("all");

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const months = [...new Set(sorted.map((e) => monthKey(e.date)))];
  const inMonth = sorted.filter((e) => month === "all" || monthKey(e.date) === month);
  const filtered = inMonth.filter((e) => cause === "all" || e.cause === cause);
  const pages = months
    .map((key) => ({ key, rows: filtered.filter((e) => monthKey(e.date) === key) }))
    .filter((page) => page.rows.length > 0);

  const monthLabel = (key: string) => formatDate(`${key}-15`, locale, { month: "long", year: "numeric" });

  return (
    <div className="mt-7 md:mt-9">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterTabs<CauseFilter>
          label={t("cause")}
          value={cause}
          onChange={setCause}
          options={[
            { value: "all", label: t("allCauses"), count: inMonth.length },
            ...CAUSES.map((c) => ({
              value: c,
              label: tc(c),
              count: inMonth.filter((e) => e.cause === c).length,
            })),
          ]}
        />
        <div className="flex items-center gap-3">
          {isDemo && <DemoBadge />}
          <div className="relative">
            <label htmlFor="hisaab-month" className="sr-only">
              {t("month")}
            </label>
            <select
              id="hisaab-month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-11 appearance-none rounded-full border border-ink/15 bg-ivory pr-11 pl-5 text-sm font-bold text-ink transition-shadow focus:border-saffron focus:shadow-glow focus:outline-none"
            >
              <option value="all">{t("allMonths")}</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-soft"
            />
          </div>
        </div>
      </div>

      <p role="status" className="sr-only">
        {t("entries")}: {formatNumber(filtered.length, locale)}
      </p>

      {pages.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-ink/20 py-16 text-center text-ink-soft">
          {t("noMatch")}
        </p>
      ) : (
        <div className="mt-8 space-y-6">
          {pages.map(({ key, rows }) => {
            const { received, spent } = summarise(rows);
            return (
              <section
                key={key}
                aria-labelledby={`hisaab-${key}`}
                className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-warm motion-safe:animate-step-in"
              >
                <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 bg-sand/70 px-5 py-4 md:px-8">
                  <h3 id={`hisaab-${key}`} className="font-serif text-2xl font-medium text-ink">
                    {monthLabel(key)}
                  </h3>
                  <p className="flex flex-wrap gap-x-6 text-sm text-ink-soft">
                    <span>
                      {t("received")}{" "}
                      <strong className="text-leaf-deep tabular-nums">{formatINR(received, locale)}</strong>
                    </span>
                    <span>
                      {t("spent")}{" "}
                      <strong className="text-maroon tabular-nums">{formatINR(spent, locale)}</strong>
                    </span>
                  </p>
                </header>
                <ul className="divide-y divide-ink/10">
                  {rows.map((e) => (
                    <Entry key={e.id} entry={e} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-sm text-ink-soft">{t("note")}</p>
    </div>
  );
}

function Entry({ entry: e }: { entry: HisaabEntry }) {
  const t = useTranslations("hisaabPage");
  const tc = useTranslations("causes");
  const locale = useLocale();
  const isIn = e.kind === "in";
  const Arrow = isIn ? ArrowDownLeft : ArrowUpRight;

  return (
    <li className="flex items-start gap-4 px-5 py-5 transition-colors hover:bg-sand/25 md:items-center md:gap-6 md:px-8">
      <span
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-full",
          isIn ? "bg-leaf/12 text-leaf-deep" : "bg-maroon/10 text-maroon",
        )}
      >
        <Arrow aria-hidden="true" className="size-5" />
        <span className="sr-only">{isIn ? t("in") : t("out")}</span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-bold text-ink md:text-lg">{tx(e.title, locale)}</p>
        <p className="mt-1 text-sm text-ink-soft">
          <time dateTime={e.date}>{formatDate(e.date, locale, { day: "numeric", month: "short" })}</time>
          {" · "}
          {tc(e.cause)}
          {e.quantity ? ` · ${t("quantity")} ${formatNumber(e.quantity, locale)}` : ""}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 md:flex-row-reverse md:items-center md:gap-8">
        <p
          className={cn(
            "text-right text-lg font-bold tabular-nums md:min-w-28 md:text-xl",
            isIn ? "text-leaf-deep" : "text-maroon",
          )}
        >
          {isIn ? "+" : "−"}
          {formatINR(e.amount, locale)}
        </p>
        {e.billUrl && (
          <a
            href={e.billUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("viewBill")}: ${tx(e.title, locale)}`}
            className="inline-flex items-center gap-1.5 py-1 text-sm font-bold text-ink underline decoration-saffron decoration-2 underline-offset-4 hover:text-maroon"
          >
            <FileText aria-hidden="true" className="size-4" />
            {t("viewBill")}
          </a>
        )}
      </div>
    </li>
  );
}
