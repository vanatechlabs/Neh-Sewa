"use client";

import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import annPhoto from "@/assets/image/a1.webp";
import kapdaPhoto from "@/assets/image/a2.webp";
import { Link } from "@/i18n/navigation";
import { itemsForCause } from "@/data/donations";
import { services } from "@/data/services";
import { Artwork } from "@/components/ui/Artwork";
import { ItemIcon } from "@/components/ui/Icons";
import type { CauseId, Media } from "@/types";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { formatINR, pad2, tx } from "@/lib/utils";

/*
 * Card photos: a1 and a2 from src/assets/image, and the calf frame from the hero video
 * for Gau Sewa. To change one, import another photo and describe it in `alt`.
 */
const photos: Record<CauseId, Media> = {
  ann: {
    src: annPhoto.src,
    art: "ann",
    alt: { en: "Handing a box of hot food to an elder", hi: "एक बुज़ुर्ग को गरम खाने का डिब्बा देते हुए" },
  },
  vastra: {
    src: kapdaPhoto.src,
    art: "vastra",
    alt: { en: "A smiling elder wrapped in a warm shawl", hi: "गरम शॉल ओढ़े मुस्कुराते एक बुज़ुर्ग" },
  },
  gau: {
    src: "/images/hero/v3-poster.jpg",
    art: "gau",
    alt: { en: "Tying a warm gunny-bag cover on a calf", hi: "एक बछड़े को गरम बोरी का कवर बाँधते हुए" },
  },
};

/** Desktop with enough height: the section pins and the cards come in one by one. */
const PIN = `${MOTION_OK} and (min-width: 1024px) and (min-height: 720px)`;
/** Everywhere else: each card simply rises in when it scrolls into view. */
const REVEAL = `${MOTION_OK} and (max-width: 1023px), ${MOTION_OK} and (max-height: 719px)`;

/** A soft leafy sprig for the corners of the section. */
function Sprig({ className }: { className?: string }) {
  const leaf = "M0 0C6-7 16-8 24-4C16 3 7 4 0 0Z";
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <path
        d="M8 112C30 82 58 48 104 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <g fill="currentColor">
        {[
          [26, 88, -70],
          [36, 74, 20],
          [48, 62, -60],
          [58, 50, 30],
          [70, 40, -50],
          [80, 30, 35],
          [92, 22, -40],
        ].map(([x, y, r], i) => (
          <path key={i} d={leaf} transform={`translate(${x} ${y}) rotate(${r}) scale(1.4)`} />
        ))}
      </g>
    </svg>
  );
}

/** A small temple outline (shikhara with a flag) for the top right. */
function Temple({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" className={className}>
      <g fill="currentColor">
        <path d="M80 22c-10 18-22 40-26 72h52c-4-32-16-54-26-72Z" />
        <path d="M40 94c3-18 9-30 16-40 7 10 12 22 14 40Z" opacity="0.7" />
        <path d="M90 94c2-18 7-30 14-40 7 10 13 22 16 40Z" opacity="0.7" />
        <rect x="30" y="94" width="100" height="10" rx="2" />
        <rect x="22" y="104" width="116" height="8" rx="2" opacity="0.8" />
      </g>
      <path d="M80 22V4" stroke="currentColor" strokeWidth="2" />
      <path d="M80 4l14 5-14 5Z" fill="currentColor" />
    </svg>
  );
}

/**
 * The three sewa as compact cards side by side. On desktop the section stays put
 * while you scroll and the cards come in one after another (photo opening up,
 * text following); on phones each card rises in as it scrolls into view.
 */
export function ServicesStack() {
  const t = useTranslations("services");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const cards = gsap.utils.toArray<HTMLElement>(".sewa-card", section);
      const parts = (card: HTMLElement) => ({
        media: card.querySelector(".sewa-media"),
        img: card.querySelector(".sewa-img"),
        text: card.querySelectorAll(".sewa-reveal"),
      });
      const mm = gsap.matchMedia();

      mm.add(PIN, () => {
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            trigger: section,
            start: "top top+=84",
            end: () => `+=${Math.round(window.innerHeight * 1.6)}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        cards.forEach((card, i) => {
          const { media, img, text } = parts(card);
          const at = i * 0.9;
          tl.fromTo(
            card,
            { opacity: 0, yPercent: 60, rotate: (i - 1) * 4, scale: 0.9, transformOrigin: "50% 100%" },
            { opacity: 1, yPercent: 0, rotate: 0, scale: 1, duration: 1 },
            at,
          )
            .fromTo(
              media,
              { clipPath: "inset(22% 16% 22% 16% round 12px)" },
              { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 0.9 },
              at + 0.15,
            )
            .fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.1 }, at + 0.1)
            .fromTo(
              text,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.45, stagger: 0.07 },
              at + 0.4,
            );
        });
        tl.to({}, { duration: 0.5 }); // a short hold with all three in place
      });

      mm.add(REVEAL, () => {
        cards.forEach((card) => {
          const { media, img, text } = parts(card);
          gsap.set(card, {
            opacity: 0,
            y: 70,
            rotateX: 10,
            transformPerspective: 1000,
            transformOrigin: "50% 100%",
          });
          gsap.set(media, { clipPath: "inset(18% 12% 18% 12% round 12px)" });
          gsap.set(img, { scale: 1.25 });
          gsap.set(text, { opacity: 0, y: 14 });
        });
        const triggers = ScrollTrigger.batch(cards, {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            batch.forEach((card, i) => {
              const { media, img, text } = parts(card as HTMLElement);
              const delay = i * 0.15;
              gsap.to(card, { opacity: 1, y: 0, rotateX: 0, duration: 1.1, delay, ease: "power4.out" });
              gsap.to(media, {
                clipPath: "inset(0% 0% 0% 0% round 12px)",
                duration: 1.1,
                delay,
                ease: "power4.inOut",
              });
              gsap.to(img, { scale: 1, duration: 1.5, delay, ease: "power3.out" });
              gsap.to(text, {
                opacity: 1,
                y: 0,
                duration: 0.7,
                stagger: 0.06,
                delay: delay + 0.3,
                ease: "power3.out",
              });
            }),
        });
        return () => triggers.forEach((trigger) => trigger.kill());
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative isolate overflow-hidden bg-ivory pt-8 pb-10 md:pt-10 md:pb-12">
      <Sprig className="pointer-events-none absolute top-4 -left-6 -z-10 hidden w-32 -scale-x-100 text-saffron/20 md:block lg:w-40" />
      <Temple className="pointer-events-none absolute top-2 right-[12%] -z-10 hidden w-32 text-saffron/[0.14] lg:block" />
      <Sprig className="pointer-events-none absolute top-12 -right-6 -z-10 hidden w-28 text-saffron/20 md:block lg:w-36" />

      <div className="container-x">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-2.5 text-[0.8rem] font-bold tracking-[0.2em] text-saffron-deep uppercase hi:text-base hi:tracking-normal">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
            {t("eyebrow")}
            <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
          </p>
          <h2 className="mt-2.5 font-serif text-[clamp(1.6rem,3vw,2.3rem)] leading-[1.15] font-medium tracking-tight text-balance text-[#3b150b]">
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
          <p className="mt-3 text-[0.95rem] leading-relaxed font-medium text-pretty text-ink-soft">
            {t("text")}
          </p>
        </div>

        {/* Cards */}
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => {
            const items = itemsForCause(service.cause);
            const name = tx(service.title, locale);
            return (
              <article
                key={service.slug}
                className="sewa-card group flex flex-col rounded-2xl bg-[linear-gradient(180deg,#fffdf9,#fdf6ee)] p-2.5 shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)] transition-[translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_14px_26px_-10px_rgb(50_50_93/0.3),0_6px_12px_-6px_rgb(0_0_0/0.3)]"
              >
                <div className="sewa-media overflow-hidden rounded-xl">
                  <Artwork
                    media={photos[service.cause]}
                    hideChip
                    className="aspect-[2.1/1] w-full"
                    imgClassName="sewa-img transition-transform duration-700 ease-out-expo group-hover:scale-105"
                    sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 92vw"
                  />
                </div>

                <div className="flex flex-1 flex-col px-2.5 pt-3 pb-2">
                  <p className="sewa-reveal text-[0.7rem] font-bold tracking-[0.12em] text-[#c9471a] uppercase hi:text-[0.82rem] hi:tracking-normal">
                    {pad2(i + 1)} · {t(`kind.${service.cause}`)}
                  </p>
                  <h3 className="sewa-reveal mt-1 font-serif text-[1.45rem] leading-tight font-medium tracking-tight text-[#3b150b]">
                    {name}
                  </h3>
                  <p className="sewa-reveal mt-1.5 text-[0.88rem] leading-snug text-ink-soft">
                    {tx(service.short, locale)}
                  </p>

                  <ul className="sewa-reveal mt-3 flex flex-wrap gap-1.5">
                    {items.slice(0, 3).map((item) => (
                      <li
                        key={item.id}
                        className="inline-flex items-center gap-1 rounded-md bg-sand/70 px-2 py-0.5 text-[0.75rem] font-medium text-ink"
                      >
                        <ItemIcon name={item.icon} className="size-3 text-saffron-deep" />
                        {tx(item.name, locale)}
                      </li>
                    ))}
                  </ul>
                  <p className="sewa-reveal mt-2 text-[0.8rem] text-ink-soft">
                    {items
                      .slice(0, 2)
                      .map((item) => `${formatINR(item.price, locale)} ${tx(item.unit, locale)}`)
                      .join("  ·  ")}
                  </p>

                  <div className="sewa-reveal mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-3.5">
                    <Link
                      href={`/donate?cause=${service.cause}`}
                      className="group/btn inline-flex items-center gap-1.5 rounded-full bg-[#c9471a] px-4 py-2 text-[0.82rem] font-semibold text-ivory shadow-[0_8px_18px_-10px_rgb(201_71_26/0.8)] transition-colors duration-300 hover:bg-maroon"
                    >
                      {t("donateTo", { name })}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-1"
                      />
                    </Link>
                    <Link
                      href={`/services/${service.slug}`}
                      className="text-[0.82rem] font-semibold text-[#c9471a] underline-offset-4 transition-colors hover:text-maroon hover:underline"
                    >
                      {t("explore", { name })}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
