"use client";

import { useState } from "react";
import { ArrowUpRight, CircleCheck, Minus, Plus } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { useLocale, useTranslations } from "next-intl";
import annIcon from "@/assets/iconsbg/annicon.png";
import kapdaIcon from "@/assets/iconsbg/blanketicon.png";
import gauIcon from "@/assets/iconsbg/gausicon.png";
import mealPhoto from "@/assets/image/a1.webp";
import socksPhoto from "@/assets/image/a2.webp";
import rationPhoto from "@/assets/image/anndan.webp";
import fodderPhoto from "@/assets/image/gausewa.webp";
import blanketPhoto from "@/assets/image/kapdadaan.webp";
import { donationItems, featuredItemIds, MAX_QTY } from "@/data/donations";
import { Reveal } from "@/components/motion/Reveal";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { Link } from "@/i18n/navigation";
import type { CauseId, DonationItem } from "@/types";
import { clamp, cn, formatINR, tx, whatsappUrl } from "@/lib/utils";

/** Thumbnail for each featured item (src/assets/image; the gunny-bag cover uses the hero calf frame). */
const thumbs: Record<string, StaticImageData | string> = {
  meal: mealPhoto,
  "ration-kit": rationPhoto,
  blanket: blanketPhoto,
  socks: socksPhoto,
  fodder: fodderPhoto,
  "gunny-cover": "/images/hero/v3-poster.jpg",
};

const causeIcon: Record<CauseId, StaticImageData> = { ann: annIcon, vastra: kapdaIcon, gau: gauIcon };
const causeTag: Record<CauseId, string> = {
  ann: "border-saffron/30 bg-saffron/10 text-saffron-deep",
  vastra: "border-maroon/25 bg-maroon/[0.07] text-maroon",
  gau: "border-leaf/30 bg-leaf/10 text-leaf-deep",
};
const causes: CauseId[] = ["ann", "vastra", "gau"];

/** The user's card shadow, used across the home page. */
const shadow = "shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)]";

function ItemCard({ item }: { item: DonationItem }) {
  const t = useTranslations("donateCards");
  const locale = useLocale();
  const [qty, setQty] = useState(1);
  const name = tx(item.name, locale);
  const total = item.price * qty;
  const thumb = thumbs[item.id];

  return (
    <article className={cn("flex gap-3 rounded-xl border border-ink/[0.08] bg-white p-3", shadow)}>
      {/* The photo runs the full height of the card, so it can be large without making the card taller. */}
      {thumb && (
        <div className="relative w-20 shrink-0 self-stretch overflow-hidden rounded-lg xl:w-28">
          <Image src={thumb} alt="" fill sizes="112px" className="object-cover" />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div>
          <h4 className="text-[0.95rem] leading-tight font-semibold text-[#2b1710]">{name}</h4>
          <p className="mt-0.5 text-[0.78rem] font-semibold text-ink">
            {formatINR(item.price, locale)} {tx(item.unit, locale)}
          </p>
          {item.blurb && (
            <p className="mt-0.5 text-[0.75rem] leading-snug text-ink-soft">{tx(item.blurb, locale)}</p>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1.5 pt-2.5">
          <div
            className="flex items-center rounded-md border border-ink/15"
            role="group"
            aria-label={t("quantity")}
          >
            <button
              type="button"
              onClick={() => setQty((q) => clamp(q - 1, 1, MAX_QTY))}
              disabled={qty <= 1}
              aria-label={t("decrease", { item: name })}
              className="grid size-7 place-items-center text-saffron-deep transition-colors hover:bg-sand disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <Minus aria-hidden="true" className="size-3.5" />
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
              className="h-7 w-9 border-x border-ink/15 bg-transparent text-center text-[0.85rem] font-semibold text-ink tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            />
            <button
              type="button"
              onClick={() => setQty((q) => clamp(q + 1, 1, MAX_QTY))}
              aria-label={t("increase", { item: name })}
              className="grid size-7 place-items-center text-saffron-deep transition-colors hover:bg-sand"
            >
              <Plus aria-hidden="true" className="size-3.5" />
            </button>
          </div>
          {/* The Give button shows the amount too, so the total text only appears where there is room. */}
          <p
            className="hidden text-[0.8rem] text-ink-soft min-[1400px]:block sm:max-lg:block"
            aria-live="polite"
          >
            {t("total")}:{" "}
            <span className="font-semibold text-ink tabular-nums">{formatINR(total, locale)}</span>
          </p>
          <Link
            href={`/donate?cause=${item.cause}&item=${item.id}&qty=${qty}`}
            className="group ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-[#c9471a] px-3 py-1.5 text-[0.78rem] font-semibold text-ivory shadow-[0_6px_14px_-8px_rgb(201_71_26/0.85)] transition-colors duration-300 hover:bg-maroon"
          >
            {t("give", { amount: formatINR(total, locale) })}
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Two items per sewa in three columns; each card deep-links into the Donate form with its quantity. */
export function DonateCards({ number = "05" }: { number?: string }) {
  const t = useTranslations("donateCards");
  const tc = useTranslations("causes");
  const ts = useTranslations("services");
  const tf = useTranslations("floating");
  const wa = whatsappUrl(tf("whatsappText"));
  const items = featuredItemIds
    .map((id) => donationItems.find((item) => item.id === id))
    .filter((item): item is DonationItem => Boolean(item));

  return (
    // z-[6] keeps the home page thread (z-[5]) behind this section.
    <section className="relative isolate z-[6] bg-[linear-gradient(180deg,#fbf6ee_0%,#f8efe2_100%)] pt-6 pb-9 md:pt-7 md:pb-11">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#c9471a] px-3 py-1 text-[0.7rem] font-bold tracking-[0.16em] text-ivory uppercase hi:text-[0.85rem] hi:tracking-normal">
              <span aria-hidden="true">•</span>
              <span className="tabular-nums">{number}</span>
              {t("eyebrow")}
              <span aria-hidden="true">•</span>
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.55rem,2.8vw,2.2rem)] leading-[1.15] font-medium tracking-tight text-[#3b150b]">
              {t("title")}
            </h2>
            <p className="mt-2 text-[0.92rem] leading-relaxed font-medium text-ink-soft">{t("text")}</p>
          </div>
          <p className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-white/70 px-3 py-1.5 text-[0.76rem] font-medium text-ink-soft">
            <CircleCheck aria-hidden="true" className="size-3.5 text-leaf-deep" />
            {t("badge")}
          </p>
        </div>

        {/* Three columns, one per sewa */}
        <Reveal stagger className="mt-6 grid gap-6 lg:grid-cols-3 lg:gap-5">
          {causes.map((cause) => (
            <div key={cause}>
              <span
                className={cn(
                  "inline-block rounded-md border px-2 py-0.5 text-[0.65rem] font-bold tracking-[0.08em] uppercase hi:text-[0.75rem] hi:tracking-normal",
                  causeTag[cause],
                )}
              >
                {tc(cause)} · {ts(`kind.${cause}`)}
              </span>
              <h3 className="mt-2 flex items-center gap-2 text-[1.05rem] font-bold tracking-[0.04em] text-[#2b1710] uppercase hi:tracking-normal">
                <Image src={causeIcon[cause]} alt="" sizes="28px" className="size-7 object-contain" />
                {tc(cause)}
              </h3>
              <div className="mt-3 space-y-3">
                {items
                  .filter((item) => item.cause === cause)
                  .map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
              </div>
            </div>
          ))}
        </Reveal>

        {/* Note */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5">
          <p className="text-[0.8rem] text-ink-soft">{t("note")}</p>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-ink transition-colors hover:text-leaf-deep"
            >
              {t("help")}
              <WhatsAppIcon className="size-4 text-[#1f8f4e]" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
