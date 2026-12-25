"use client";

import { useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { summarise } from "@/data/hisaab";
import type { HisaabEntry } from "@/types";
import { gsap, inContext, MOTION_OK, onceVisible, useGSAP } from "@/lib/gsap";
import { Counter } from "@/components/motion/Counter";
import { formatINR } from "@/lib/utils";

const CAUSES = ["ann", "vastra", "gau", "general"] as const;

/** Balance, received against spent, and spending per sewa. Bars grow when first seen. */
export function HisaabOverview({ entries }: { entries: HisaabEntry[] }) {
  const t = useTranslations("hisaabPage");
  const tc = useTranslations("causes");
  const locale = useLocale();
  const root = useRef<HTMLDivElement>(null);

  const { received, spent, balance } = summarise(entries);
  const percent = received > 0 ? Math.round((spent / received) * 100) : 0;
  const causes = CAUSES.map((cause) => ({
    cause,
    amount: summarise(entries.filter((e) => e.cause === cause)).spent,
  }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const largest = causes[0]?.amount ?? 1;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, (context) => {
        const bars = gsap.utils.toArray<HTMLElement>(".h-bar", el);
        gsap.set(bars, { scaleX: 0, transformOrigin: "left center" });
        return onceVisible(
          el,
          inContext(context, () => {
            gsap.to(bars, { scaleX: 1, duration: 1.4, ease: "power3.out", stagger: 0.12, delay: 0.2 });
          }),
          "0px 0px -20% 0px",
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mt-8 grid gap-10 md:mt-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-7">
        <p className="font-bold text-ember">{t("balance")}</p>
        <p className="mt-1 font-serif text-[clamp(3.25rem,8vw,6.5rem)] leading-none font-medium tracking-tight">
          <Counter value={balance} format="currency" />
        </p>
        <p className="mt-3 text-sand/85">{t("balanceNote")}</p>

        <div aria-hidden="true" className="mt-8 h-3 overflow-hidden rounded-full bg-ivory/15">
          <div
            className="h-bar h-full rounded-full bg-saffron"
            style={{ width: `${Math.min(percent, 100)}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-sand/85">{t("spentShare", { percent })}</p>

        <dl className="mt-6 grid grid-cols-2 gap-6 border-t border-ivory/15 pt-6">
          {[
            { label: t("received"), value: received },
            { label: t("spent"), value: spent },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-sand/85">{label}</dt>
              <dd className="mt-1 text-[clamp(1.35rem,2.6vw,2rem)] leading-tight font-semibold">
                <Counter value={value} format="currency" />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {causes.length > 0 && (
        <div className="rounded-3xl border border-ivory/15 bg-ivory/[0.04] p-6 md:p-8 lg:col-span-5">
          <h3 className="font-serif text-2xl font-medium">{t("byCause")}</h3>
          <ul className="mt-7 space-y-7">
            {causes.map(({ cause, amount }) => (
              <li key={cause}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold">{tc(cause)}</span>
                  <span className="font-bold tabular-nums">{formatINR(amount, locale)}</span>
                </div>
                <div
                  aria-hidden="true"
                  className="h-bar mt-2.5 h-2.5 rounded-r-sm bg-saffron"
                  style={{ width: `${(amount / largest) * 100}%` }}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
