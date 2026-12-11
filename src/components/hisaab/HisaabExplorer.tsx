"use client";

import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronDown, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { summarise } from "@/data/hisaab";
import type { HisaabEntry } from "@/types";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { cn, formatDate, formatINR, formatNumber, monthKey, tx } from "@/lib/utils";

type CauseFilter = HisaabEntry["cause"] | "all";

function Select({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-48 flex-1 sm:flex-none">
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-ink-soft">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-full appearance-none rounded-full border border-ink/15 bg-ivory pr-11 pl-5 font-semibold text-ink transition-shadow focus:border-saffron focus:shadow-glow focus:outline-none"
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-soft"
        />
      </div>
    </div>
  );
}

/** Summary cards, month + cause filters, a table on desktop and cards on mobile. */
export function HisaabExplorer({ entries, isDemo }: { entries: HisaabEntry[]; isDemo: boolean }) {
  const t = useTranslations("hisaabPage");
  const tc = useTranslations("causes");
  const locale = useLocale();
  const [month, setMonth] = useState("all");
  const [cause, setCause] = useState<CauseFilter>("all");

  const sorted = useMemo(() => [...entries].sort((a, b) => b.date.localeCompare(a.date)), [entries]);
  const months = useMemo(() => [...new Set(sorted.map((e) => monthKey(e.date)))], [sorted]);
  const filtered = sorted.filter(
    (e) => (month === "all" || monthKey(e.date) === month) && (cause === "all" || e.cause === cause),
  );
  const summary = summarise(filtered);

  const causeLabel = (c: HisaabEntry["cause"]) => tc(c);
  const amountText = (e: HisaabEntry) => `${e.kind === "in" ? "+" : "−"}${formatINR(e.amount, locale)}`;

  const cards = [
    { label: t("received"), value: formatINR(summary.received, locale), className: "bg-leaf text-ivory" },
    { label: t("spent"), value: formatINR(summary.spent, locale), className: "bg-maroon text-ivory" },
    { label: t("balance"), value: formatINR(summary.balance, locale), className: "bg-saffron text-night" },
    { label: t("entries"), value: formatNumber(filtered.length, locale), className: "bg-night text-ivory" },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={cn("rounded-[24px] p-6 md:p-8", card.className)}>
            <p className="text-sm font-semibold">{card.label}</p>
            <p className="mt-3 text-[clamp(1.5rem,3vw,2.5rem)] leading-none font-extrabold tabular-nums">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-wrap gap-4">
          <Select id="hisaab-month" label={t("month")} value={month} onChange={setMonth}>
            <option value="all">{t("allMonths")}</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {formatDate(`${m}-15`, locale, { month: "long", year: "numeric" })}
              </option>
            ))}
          </Select>
          <Select
            id="hisaab-cause"
            label={t("cause")}
            value={cause}
            onChange={(v) => setCause(v as CauseFilter)}
          >
            <option value="all">{t("allCauses")}</option>
            {(["ann", "vastra", "gau", "general"] as const).map((c) => (
              <option key={c} value={c}>
                {causeLabel(c)}
              </option>
            ))}
          </Select>
        </div>
        {isDemo && <DemoBadge />}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 rounded-[24px] border border-dashed border-ink/20 py-16 text-center text-ink-soft">
          {t("noMatch")}
        </p>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-8 hidden overflow-hidden rounded-[24px] border border-ink/10 md:block">
            <table className="w-full text-left">
              <caption className="sr-only">{t("tableCaption")}</caption>
              <thead className="bg-sand/70 text-sm text-ink-soft">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    {t("date")}
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    {t("details")}
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    {t("cause")}
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    {t("type")}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right font-bold">
                    {t("quantity")}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right font-bold">
                    {t("amount")}
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    {t("bill")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10 bg-ivory">
                {filtered.map((e) => (
                  <tr key={e.id} className="transition-colors hover:bg-sand/30">
                    <td className="px-5 py-4 whitespace-nowrap text-ink-soft tabular-nums">
                      <time dateTime={e.date}>{formatDate(e.date, locale)}</time>
                    </td>
                    <th scope="row" className="px-5 py-4 font-semibold text-ink">
                      {tx(e.title, locale)}
                      {e.demo && <DemoBadge className="ml-2 align-middle" />}
                    </th>
                    <td className="px-5 py-4 text-ink-soft">{causeLabel(e.cause)}</td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                          e.kind === "in" ? "bg-leaf/12 text-leaf-deep" : "bg-maroon/10 text-maroon",
                        )}
                      >
                        {e.kind === "in" ? (
                          <ArrowDownLeft aria-hidden="true" className="size-3.5" />
                        ) : (
                          <ArrowUpRight aria-hidden="true" className="size-3.5" />
                        )}
                        {e.kind === "in" ? t("in") : t("out")}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right text-ink-soft tabular-nums">
                      {e.quantity ? formatNumber(e.quantity, locale) : "—"}
                    </td>
                    <td
                      className={cn(
                        "px-5 py-4 text-right font-extrabold whitespace-nowrap tabular-nums",
                        e.kind === "in" ? "text-leaf-deep" : "text-maroon",
                      )}
                    >
                      {amountText(e)}
                    </td>
                    <td className="px-5 py-4">
                      {e.billUrl ? (
                        <a
                          href={e.billUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-bold text-maroon underline-offset-4 hover:underline"
                        >
                          <FileText aria-hidden="true" className="size-4" />
                          {t("viewBill")}
                        </a>
                      ) : (
                        <span className="text-sm text-ink-soft">{e.kind === "in" ? t("noBill") : "—"}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="mt-8 space-y-3 md:hidden">
            {filtered.map((e) => (
              <li key={e.id} className="rounded-[22px] border border-ink/10 bg-ivory p-5 shadow-warm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-ink-soft tabular-nums">
                      <time dateTime={e.date}>{formatDate(e.date, locale)}</time> · {causeLabel(e.cause)}
                    </p>
                    <p className="mt-1 font-bold text-ink">{tx(e.title, locale)}</p>
                  </div>
                  <p
                    className={cn(
                      "shrink-0 text-lg font-extrabold tabular-nums",
                      e.kind === "in" ? "text-leaf-deep" : "text-maroon",
                    )}
                  >
                    {amountText(e)}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-bold",
                      e.kind === "in" ? "bg-leaf/12 text-leaf-deep" : "bg-maroon/10 text-maroon",
                    )}
                  >
                    {e.kind === "in" ? t("in") : t("out")}
                  </span>
                  {e.quantity && (
                    <span className="text-ink-soft">
                      {t("quantity")}: {formatNumber(e.quantity, locale)}
                    </span>
                  )}
                  {e.billUrl && (
                    <a
                      href={e.billUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1 font-bold text-maroon"
                    >
                      <FileText aria-hidden="true" className="size-4" />
                      {t("viewBill")}
                    </a>
                  )}
                  {e.demo && <DemoBadge />}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-6 text-sm text-ink-soft">{t("note")}</p>
    </div>
  );
}
