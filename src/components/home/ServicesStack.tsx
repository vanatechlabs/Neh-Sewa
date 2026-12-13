"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowRight, CheckCircle2 } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { useLocale, useTranslations } from "next-intl";
import annIcon from "@/assets/iconsbg/annicon.png";
import kapdaIcon from "@/assets/iconsbg/blanketicon.png";
import gauIcon from "@/assets/iconsbg/gausicon.png";
import leafArt from "@/assets/iconsbg/leaf.png";
import mandirArt from "@/assets/iconsbg/mandir.png";
import annPhoto from "@/assets/image/anndan.webp";
import gauPhoto from "@/assets/image/gausewa.webp";
import kapdaPhoto from "@/assets/image/kapdadaan.webp";
import { Link } from "@/i18n/navigation";
import { itemsForCause } from "@/data/donations";
import { demoHisaab, hisaabEntries, summarise } from "@/data/hisaab";
import { services } from "@/data/services";
import { scrollToTarget } from "@/components/motion/SmoothScroll";
import { Artwork } from "@/components/ui/Artwork";
import { ItemIcon } from "@/components/ui/Icons";
import type { CauseId, Media } from "@/types";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn, formatINR, intlLocale, pad2, tx, withDemo } from "@/lib/utils";

/*
 * Card photos: anndan, kapdadaan and gausewa from src/assets/image.
 * To change one, import another photo and describe it in `alt`.
 */
const photos: Record<CauseId, Media> = {
  ann: {
    src: annPhoto.src,
    art: "ann",
    alt: {
      en: "Handing a sack of dry ration to an elder on the street",
      hi: "सड़क पर एक बुज़ुर्ग को सूखे राशन की बोरी देते हुए",
    },
  },
  vastra: {
    src: kapdaPhoto.src,
    art: "vastra",
    alt: {
      en: "Handing a stack of warm blankets to an elder on a winter street",
      hi: "सर्दी की गली में एक बुज़ुर्ग को गरम कंबलों का ढेर देते हुए",
    },
  },
  gau: {
    src: gauPhoto.src,
    art: "gau",
    alt: {
      en: "Cows in warm gunny-bag covers eating green fodder",
      hi: "गरम बोरी के कवर ओढ़े हरा चारा खाती गायें",
    },
  },
};

/** Illustrated icons for the drive tracker (src/assets/iconsbg). */
const trackerIcon: Record<CauseId, StaticImageData> = { ann: annIcon, vastra: kapdaIcon, gau: gauIcon };

/** Where to keep each photo in view when the frame crops it (faces sit high in these shots). */
const focus: Record<CauseId, string> = {
  ann: "object-[50%_18%]",
  vastra: "object-[50%_35%]",
  gau: "object-[50%_60%]",
};

/** Card colours while a card waits behind (only its top tab shows). */
const tint: Record<CauseId, { peek: string; num: string }> = {
  ann: { peek: "border-saffron/45 bg-[#fdeedd]", num: "bg-saffron/15 text-saffron-deep" },
  vastra: { peek: "border-[#e3a99f] bg-[#fbe6e2]", num: "bg-maroon/10 text-maroon" },
  gau: { peek: "border-[#a9cfa9] bg-[#e7f2e6]", num: "bg-leaf/12 text-leaf-deep" },
};

/**
 * Desktop with enough height: the section pins and scrolling steps through the deck.
 * Keep in sync with the `deck` variant in globals.css (which lays the deck out).
 */
const DECK = `${MOTION_OK} and (min-width: 1024px) and (min-height: 560px)`;
/** Everywhere else the cards are a simple list that rises in on scroll. */
const LIST = `${MOTION_OK} and (max-width: 1023px), ${MOTION_OK} and (max-height: 559px)`;

/** How far each waiting card peeks out above the one in front (px). */
const PEEK = 46;
/** Timeline positions (seconds): hold, card 1 → 2, hold, card 2 → 3, hold. */
const STEP_AT = [0.15, 1.55, 3.0];
const SWITCH_AT = [0.8, 2.3];
const TOTAL = 3.1;

/** A tiny leafy flourish for either side of the eyebrow. */
function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 18" aria-hidden="true" className={className}>
      <path d="M2 9h58" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <g fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M14 9c3-6 9-7 13-5-3 4-8 6-13 5Z" />
        <path d="M14 9c3 6 9 7 13 5-3-4-8-6-13-5Z" />
        <path d="M34 9c3-5 8-6 11-4-2 3-7 5-11 4Z" />
        <path d="M34 9c3 5 8 6 11 4-2-3-7-5-11-4Z" />
      </g>
    </svg>
  );
}

/**
 * "What we do" as a drive tracker. On desktop the section stays put while you
 * scroll: the front card slides away and the next one comes forward, and the
 * tracker on the left follows (or jumps there on click). On phones, short screens
 * and for reduced-motion visitors the three cards are a plain list.
 */
export function ServicesStack({ number = "02" }: { number?: string }) {
  const t = useTranslations("services");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);
  const jump = useRef<(step: number) => void>(() => undefined);
  const [active, setActive] = useState(0);
  const [deck, setDeck] = useState(false);

  // Impact counted from the Hisaab only (labelled demo data while developing, hidden when empty).
  const entries = withDemo(hisaabEntries, demoHisaab);
  const impact = summarise(entries).impact;
  const nf = new Intl.NumberFormat(intlLocale(locale));
  const impactFor: Record<CauseId, number> = {
    ann: impact.meals,
    vastra: impact.blankets + impact.clothes,
    gau: impact.cowDays,
  };

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const cards = gsap.utils.toArray<HTMLElement>(".deck-card", section);
      const mm = gsap.matchMedia();

      mm.add(DECK, () => {
        setDeck(true);
        // On short windows, zoom the content out a little so the whole pinned section,
        // header included, fits under the navbar with some breathing room.
        const fitBox = section.querySelector<HTMLElement>(".deck-fit");
        let zoomed = 1;
        /** Returns true when the zoom changed, so the pin needs measuring again. */
        const fit = () => {
          if (!fitBox) return false;
          const before = zoomed;
          fitBox.style.zoom = "";
          const style = getComputedStyle(section);
          const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
          const room = window.innerHeight - 84 - 12 - padding;
          const zoom = Math.max(0.72, Math.min(1, room / fitBox.offsetHeight));
          zoomed = zoom < 0.995 ? zoom : 1;
          if (zoomed !== 1) fitBox.style.zoom = String(zoomed);
          return Math.abs(zoomed - before) > 0.004;
        };
        fit();
        ScrollTrigger.addEventListener("refreshInit", fit);
        // Fonts and late layout can change the height after load: fit again and re-measure.
        const resized = new ResizeObserver(() => {
          if (fit()) ScrollTrigger.refresh();
        });
        if (fitBox) resized.observe(fitBox);
        const peekOf = (card: HTMLElement) => card.querySelector(".deck-peek");
        const bodyOf = (card: HTMLElement) => card.querySelectorAll(".deck-reveal");
        const imgOf = (card: HTMLElement) => card.querySelector(".deck-img");

        cards.forEach((card, i) => {
          gsap.set(card, { y: -i * PEEK, scale: 1 - i * 0.04, transformOrigin: "50% 0%", zIndex: 10 - i });
          gsap.set(peekOf(card), { opacity: i === 0 ? 0 : 1 });
        });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          // Runs on every frame of the (smoothed) scrub, so the tracker always matches the cards.
          onUpdate: () => {
            const time = tl.time();
            const next = time < SWITCH_AT[0] ? 0 : time < SWITCH_AT[1] ? 1 : 2;
            setActive((prev) => (prev === next ? prev : next));
          },
          scrollTrigger: {
            trigger: section,
            start: () => (section.offsetHeight + 84 > window.innerHeight ? "bottom bottom" : "top top+=84"),
            end: () => `+=${Math.round(window.innerHeight * 1.8)}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.to({}, { duration: 0.3 }, 0);
        [0, 1].forEach((k) => {
          const at = k === 0 ? 0.3 : 1.8;
          // The front card slides down and away…
          tl.to(cards[k], { y: 70, opacity: 0, rotate: -2.5, scale: 0.94, duration: 0.8 }, at);
          // …and every card behind moves one place forward.
          cards.slice(k + 1).forEach((card, j) => {
            tl.to(card, { y: -j * PEEK, scale: 1 - j * 0.04, duration: 0.9 }, at + 0.1);
          });
          const next = cards[k + 1];
          tl.to(peekOf(next), { opacity: 0, duration: 0.45 }, at + 0.35)
            .fromTo(imgOf(next), { scale: 1.15 }, { scale: 1, duration: 0.8 }, at + 0.35)
            .fromTo(
              bodyOf(next),
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 },
              at + 0.5,
            );
        });
        tl.to({}, { duration: 0.3 }, 2.8);

        jump.current = (step: number) => {
          const st = tl.scrollTrigger;
          if (!st) return;
          scrollToTarget(Math.round(st.start + (STEP_AT[step] / TOTAL) * (st.end - st.start)));
        };

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", fit);
          resized.disconnect();
          if (fitBox) fitBox.style.zoom = "";
          setDeck(false);
          setActive(0);
          jump.current = () => undefined;
        };
      });

      mm.add(LIST, () => {
        gsap.set(cards, { opacity: 0, y: 60 });
        const triggers = ScrollTrigger.batch(cards, {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: "power4.out" }),
        });
        return () => triggers.forEach((trigger) => trigger.kill());
      });
    },
    { scope: root },
  );

  const percent = Math.round(((active + 1) / services.length) * 100);

  return (
    <section
      ref={root}
      className="relative isolate overflow-hidden bg-ivory pt-6 pb-8 md:pt-8 md:pb-10 deck:pt-7 deck:pb-5"
    >
      {/* Leaf (top left) and mandir (top right), faded behind the header. */}
      <Image
        src={leafArt}
        alt=""
        sizes="180px"
        className="pointer-events-none absolute top-4 -left-3 -z-10 hidden h-auto w-32 opacity-60 md:block lg:w-40"
      />
      <Image
        src={mandirArt}
        alt=""
        sizes="280px"
        className="pointer-events-none absolute top-6 right-[2%] -z-10 hidden h-auto w-52 opacity-40 lg:block xl:w-64"
      />

      <div className="deck-fit container-x">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-2.5 text-[0.78rem] font-bold tracking-[0.2em] text-saffron-deep uppercase hi:text-base hi:tracking-normal">
            <Flourish className="h-3.5 w-12 -scale-x-100 text-saffron/70" />
            <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
            <span className="tabular-nums">{number}</span>
            {t("eyebrow")}
            <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
            <Flourish className="h-3.5 w-12 text-saffron/70" />
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.55rem,2.8vw,2.2rem)] leading-[1.15] font-medium tracking-tight text-balance text-[#3b150b] deck:mt-1.5 deck:text-[clamp(1.45rem,min(2.8vw,4.6vh),2.3rem)]">
            {t("titleStart")}{" "}
            <span className="relative inline-block font-semibold text-[#c9471a] italic">
              {t("titleAccent")}
              <svg
                viewBox="0 0 300 18"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-[#c9471a]"
              >
                <path
                  d="M4 13C80 3 200 2 296 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>
          <p className="mt-3 text-[0.92rem] leading-relaxed font-medium text-pretty text-ink-soft deck:mt-2 deck:text-[0.88rem]">
            {t("text")}
          </p>
        </div>

        <div className="mt-6 grid gap-8 deck:mt-[clamp(0.75rem,2.4vh,1.75rem)] deck:grid-cols-[16rem_minmax(0,1fr)] deck:items-start deck:gap-10 xl:deck:grid-cols-[18rem_minmax(0,1fr)]">
          {/* Drive tracker (desktop deck only) */}
          <div role="group" aria-label={t("tracker")} className="hidden deck:block">
            <p className="inline-flex items-center gap-2 rounded-full bg-saffron/10 px-3 py-1 text-[0.72rem] font-bold tracking-[0.14em] text-saffron-deep uppercase hi:text-[0.85rem] hi:tracking-normal">
              {t("tracker")}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {pad2(active + 1)} / {pad2(services.length)}
              </span>
            </p>
            <p className="mt-2 text-[0.85rem] text-ink-soft">{t("trackerHint")}</p>

            <ol className="relative mt-3 space-y-2 pl-7">
              <span aria-hidden="true" className="absolute top-3 bottom-3 left-[7px] w-px bg-ink/15" />
              {services.map((service, i) => {
                const on = i === active;
                return (
                  <li key={service.slug} className="relative">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-1/2 -left-7 size-[15px] -translate-y-1/2 rounded-full border-2 transition-colors duration-300",
                        on ? "border-saffron bg-saffron ring-4 ring-saffron/20" : "border-ink/20 bg-ivory",
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => jump.current(i)}
                      aria-current={on ? "step" : undefined}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border px-3.5 py-[clamp(0.4rem,1.2vh,0.65rem)] text-left transition-[background-color,border-color,color,box-shadow] duration-300",
                        on
                          ? "border-transparent bg-[linear-gradient(135deg,#e07524,#c9471a)] text-ivory shadow-[0_10px_22px_-12px_rgb(201_71_26/0.9)]"
                          : "border-ink/10 bg-white/80 text-ink hover:border-saffron/50",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-300",
                          on ? "bg-ivory/95 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.6)]" : "bg-sand/60",
                        )}
                      >
                        <Image
                          src={trackerIcon[service.cause]}
                          alt=""
                          sizes="36px"
                          className="size-8 object-contain"
                        />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block text-[0.7rem] tabular-nums",
                            on ? "text-ivory/80" : "text-ink-soft",
                          )}
                        >
                          {pad2(i + 1)}
                        </span>
                        <span className="block text-[0.95rem] leading-tight font-semibold">
                          {tx(service.title, locale)}
                        </span>
                        <span
                          className={cn(
                            "block truncate text-[0.76rem]",
                            on ? "text-ivory/85" : "text-ink-soft",
                          )}
                        >
                          {t(`peek.${service.cause}`)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-3 pl-7">
              <p className="text-[0.8rem] text-ink-soft">
                <span className="font-bold text-ink tabular-nums">{percent}%</span> ·{" "}
                {t("trackerCount", { current: active + 1, total: services.length })}
              </p>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink/10">
                <div
                  className="h-full rounded-full bg-saffron transition-[width] duration-500 ease-out-expo"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[0.78rem] text-ink-soft">
                {active < services.length - 1 ? t("trackerNext") : t("trackerDone")}
                <ArrowDown aria-hidden="true" className="size-3.5 motion-safe:animate-bounce" />
              </p>
            </div>
          </div>

          {/* Deck of cards (a plain list on phones) */}
          <div className="grid gap-5 deck:gap-0 deck:pt-[92px]">
            {services.map((service, i) => {
              const items = itemsForCause(service.cause);
              const name = tx(service.title, locale);
              const count = entries.length > 0 ? impactFor[service.cause] : 0;
              return (
                <article
                  key={service.slug}
                  inert={deck && i !== active}
                  className="deck-card relative rounded-2xl border border-saffron/30 bg-[linear-gradient(180deg,#fffaf3,#fdf3e7)] p-4 shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)] md:max-lg:p-5 deck:[grid-area:1/1]"
                >
                  <div className="grid gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-center deck:h-full deck:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] deck:items-stretch">
                    <div className="order-2 md:order-1 deck:flex deck:flex-col deck:justify-center">
                      <p className="deck-reveal inline-flex items-center gap-1.5 self-start rounded-full bg-saffron/12 px-3 py-1 text-[0.72rem] font-bold tracking-[0.12em] text-saffron-deep uppercase hi:text-[0.85rem] hi:tracking-normal">
                        <span className="tabular-nums">
                          {pad2(i + 1)} / {pad2(services.length)}
                        </span>
                        <span aria-hidden="true">·</span>
                        {t(`kind.${service.cause}`)}
                      </p>
                      <h3 className="deck-reveal mt-2.5 font-serif text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight font-medium tracking-tight text-[#3b150b] deck:mt-2 deck:text-[clamp(1.45rem,min(2.4vw,4.4vh),2.2rem)]">
                        {name}
                      </h3>
                      <p className="deck-reveal mt-2 text-[0.92rem] leading-relaxed text-ink-soft deck:mt-1.5 deck:text-[0.88rem] deck:leading-snug">
                        {t(`deck.${service.cause}`)}
                      </p>
                      <ul className="deck-reveal mt-3.5 flex flex-wrap gap-2 deck:mt-2.5 deck:gap-1.5">
                        {items.slice(0, 2).map((item) => (
                          <li
                            key={item.id}
                            className="inline-flex items-center gap-1.5 rounded-full bg-sand/70 px-3 py-1 text-[0.8rem] font-medium text-ink"
                          >
                            <ItemIcon name={item.icon} className="size-3.5 text-saffron-deep" />
                            {tx(item.name, locale)} · {formatINR(item.price, locale)}
                          </li>
                        ))}
                        {count > 0 && (
                          <li className="inline-flex items-center gap-1.5 rounded-full bg-sand/70 px-3 py-1 text-[0.8rem] font-medium text-ink">
                            <CheckCircle2 aria-hidden="true" className="size-3.5 text-saffron-deep" />
                            {t(`impact.${service.cause}`, { count: nf.format(count) })}
                          </li>
                        )}
                      </ul>
                      <div className="deck-reveal mt-4 flex flex-wrap items-center gap-2.5 deck:mt-3">
                        <Link
                          href={`/donate?cause=${service.cause}`}
                          className="group/btn inline-flex items-center gap-1.5 rounded-full bg-[#c9471a] px-4.5 py-2 text-[0.85rem] font-semibold text-ivory shadow-[0_8px_18px_-10px_rgb(201_71_26/0.8)] transition-colors duration-300 hover:bg-maroon"
                        >
                          {t("donateTo", { name })}
                          <ArrowRight
                            aria-hidden="true"
                            className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-1"
                          />
                        </Link>
                        <Link
                          href={`/services/${service.slug}`}
                          className="inline-flex items-center rounded-full border border-ink/25 px-4.5 py-2 text-[0.85rem] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
                        >
                          {t("explore", { name })}
                        </Link>
                      </div>
                    </div>
                    <div className="order-1 overflow-hidden rounded-xl md:order-2 deck:h-full">
                      <Artwork
                        media={photos[service.cause]}
                        hideChip
                        className="aspect-[16/10] w-full deck:aspect-auto deck:h-full deck:min-h-[11rem]"
                        imgClassName={cn("deck-img", focus[service.cause])}
                        sizes="(min-width: 1024px) 34vw, (min-width: 768px) 46vw, 92vw"
                      />
                    </div>
                  </div>

                  {/* While waiting behind, only this tinted tab with the drive's name shows. */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "deck-peek pointer-events-none absolute inset-0 hidden rounded-2xl border-2 deck:block",
                      i === 0 && "opacity-0",
                      tint[service.cause].peek,
                    )}
                  >
                    <p className="flex items-center gap-2.5 px-5 pt-2.5 text-[0.92rem] font-semibold text-[#3b150b]">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[0.75rem] font-bold tabular-nums",
                          tint[service.cause].num,
                        )}
                      >
                        {pad2(i + 1)}
                      </span>
                      {name}
                      <span className="text-ink-soft">·</span>
                      <span className="font-medium text-ink-soft">{t(`peek.${service.cause}`)}</span>
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
