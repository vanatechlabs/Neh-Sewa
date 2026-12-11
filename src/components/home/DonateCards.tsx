"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { donationItems, featuredItemIds, MAX_QTY } from "@/data/donations";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ItemIcon } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { DonationItem } from "@/types";
import { causeTone, clamp, cn, formatINR, toneClasses, tx } from "@/lib/utils";

function ItemCard({ item }: { item: DonationItem }) {
  const t = useTranslations("donateCards");
  const tc = useTranslations("causes");
  const locale = useLocale();
  const [qty, setQty] = useState(1);
  const tone = toneClasses[causeTone[item.cause]];
  const name = tx(item.name, locale);
  const total = item.price * qty;

  return (
    <Card tilt className="flex h-full flex-col p-7">
      <div className="flex items-start justify-between gap-4">
        <span className={cn("grid size-14 place-items-center rounded-2xl", tone.bg, tone.text)}>
          <ItemIcon name={item.icon} className="size-6" />
        </span>
        <span className="rounded-full border border-ink/10 px-3 py-1 text-xs font-bold text-ink-soft">
          {tc(item.cause)}
        </span>
      </div>
      <h3 className="mt-6 text-2xl font-extrabold text-ink">{name}</h3>
      <p className="mt-1 text-ink-soft">
        <span className="font-bold text-ink">{formatINR(item.price, locale)}</span> {tx(item.unit, locale)}
      </p>

      <div className="mt-auto pt-8">
        <div className="flex items-center justify-between gap-4 border-t border-ink/10 pt-5">
          <div
            className="flex items-center rounded-full border border-ink/15"
            role="group"
            aria-label={t("quantity")}
          >
            <button
              type="button"
              onClick={() => setQty((q) => clamp(q - 1, 1, MAX_QTY))}
              disabled={qty <= 1}
              aria-label={t("decrease", { item: name })}
              className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink hover:text-ivory disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink"
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <label className="sr-only" htmlFor={`qty-${item.id}`}>
              {t("quantity")}: {name}
            </label>
            <input
              id={`qty-${item.id}`}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_QTY}
              value={qty}
              onChange={(e) => setQty(clamp(Math.round(Number(e.target.value) || 1), 1, MAX_QTY))}
              className="w-12 bg-transparent text-center text-lg font-extrabold text-ink tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            />
            <button
              type="button"
              onClick={() => setQty((q) => clamp(q + 1, 1, MAX_QTY))}
              aria-label={t("increase", { item: name })}
              className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink hover:text-ivory"
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>
          <p className="text-right">
            <span className="block text-xs font-semibold text-ink-soft">{t("total")}</span>
            <span className="text-xl font-extrabold text-ink tabular-nums" aria-live="polite">
              {formatINR(total, locale)}
            </span>
          </p>
        </div>
        <Button href={`/donate?cause=${item.cause}&item=${item.id}&qty=${qty}`} className="mt-5 w-full" arrow>
          {t("give", { amount: formatINR(total, locale) })}
        </Button>
      </div>
    </Card>
  );
}

/** Item cards with a quantity stepper; each one deep-links into the Donate form. */
export function DonateCards({ number = "05" }: { number?: string }) {
  const t = useTranslations("donateCards");
  const items = featuredItemIds
    .map((id) => donationItems.find((item) => item.id === id))
    .filter((item): item is DonationItem => Boolean(item));

  return (
    <section className="relative bg-ivory py-24 md:py-36">
      <div className="container-x">
        <SectionHeading number={number} eyebrow={t("eyebrow")} title={t("title")} text={t("text")} />
        <Reveal stagger className="mt-14 grid gap-5 sm:grid-cols-2 md:mt-20 lg:grid-cols-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
