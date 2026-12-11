"use client";

import { useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { itemsForCause } from "@/data/donations";
import { services } from "@/data/services";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { ItemIcon } from "@/components/ui/Icons";
import { RangoliDots, WovenPattern } from "@/components/ui/Motifs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn, formatINR, pad2, tx } from "@/lib/utils";

const toneStyles = {
  saffron: {
    card: "bg-saffron text-night",
    soft: "text-night/75",
    chip: "bg-night/10",
    motif: "text-night/10",
  },
  maroon: {
    card: "bg-maroon text-ivory",
    soft: "text-sand/85",
    chip: "bg-ivory/12",
    motif: "text-ivory/[0.06]",
  },
  leaf: {
    card: "bg-leaf text-ivory",
    soft: "text-ivory/85",
    chip: "bg-ivory/12",
    motif: "text-ivory/[0.07]",
  },
} as const;

/**
 * Pinned stacked cards: each sewa slides over the last, which settles back. As a card
 * arrives, its photo opens up and its text rises in, line by line.
 */
export function ServicesStack({ number = "02" }: { number?: string }) {
  const t = useTranslations("services");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".stack-card", root.current);
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        cards.forEach((card) => {
          const trigger = { trigger: card, start: "top 82%", once: true };
          gsap.from(card.querySelector(".stack-media"), {
            clipPath: "inset(10% 10% 10% 10% round 24px)",
            scale: 1.08,
            duration: 1.2,
            ease: "power4.out",
            scrollTrigger: trigger,
          });
          gsap.from(card.querySelectorAll(".stack-reveal"), {
            y: 28,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: trigger,
          });
        });
        cards.forEach((card, i) => {
          const nextCard = cards[i + 1];
          if (!nextCard) return;
          const inner = card.querySelector<HTMLElement>(".stack-inner");
          const shade = card.querySelector<HTMLElement>(".stack-shade");
          const top = parseFloat(getComputedStyle(nextCard).top) || 0;
          const depth = cards.length - 1 - i;
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: nextCard,
              start: "top bottom",
              end: () => `top top+=${top}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          tl.to(inner, { scale: 1 - 0.04 * depth, rotate: i % 2 === 0 ? -1 : 1, ease: "none" }, 0).to(
            shade,
            { opacity: 0.35, ease: "none" },
            0,
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-ivory pt-8 pb-16 md:pt-10 md:pb-20">
      <div className="container-x">
        <SectionHeading number={number} eyebrow={t("eyebrow")} title={t("title")} text={t("text")} />
      </div>

      <div className="container-x mt-8 md:mt-10">
        {services.map((service, i) => {
          const tone = toneStyles[service.tone];
          const items = itemsForCause(service.cause);
          const lightCard = service.tone === "saffron";
          return (
            <div
              key={service.slug}
              className="stack-card sticky mb-6 last:mb-0"
              style={{ top: `calc(5.5rem + ${i * 1.25}rem)` }}
            >
              <article
                className={cn(
                  "stack-inner relative isolate grid origin-top overflow-hidden rounded-[28px] shadow-warm-lg will-change-transform lg:min-h-[26rem] lg:grid-cols-12",
                  tone.card,
                )}
              >
                <WovenPattern id={`stack-weave-${i}`} className={cn("-z-10", tone.motif)} />
                <RangoliDots className={cn("absolute -bottom-24 -left-24 -z-10 size-80", tone.motif)} />

                <div className="order-2 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:order-1 lg:col-span-7 lg:p-10">
                  <div>
                    <p
                      className={cn(
                        "stack-reveal flex items-center gap-3 text-[0.8rem] font-bold",
                        tone.soft,
                      )}
                    >
                      <span className="tabular-nums">
                        {pad2(i + 1)} / {pad2(services.length)}
                      </span>
                      <span aria-hidden="true" className="h-px w-10 bg-current opacity-50" />
                      <span>{tx(service.short, locale)}</span>
                    </p>
                    <h3 className="stack-reveal mt-4 font-serif text-[clamp(2rem,4vw,3.4rem)] leading-[1] font-medium tracking-tight hi:leading-[1.2]">
                      {tx(service.title, locale)}
                    </h3>
                    <p className={cn("stack-reveal mt-4 max-w-xl text-base", tone.soft)}>
                      {tx(service.intro, locale)}
                    </p>
                  </div>

                  <div>
                    <ul className="stack-reveal flex flex-wrap gap-2">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.8rem] font-semibold",
                            tone.chip,
                          )}
                        >
                          <ItemIcon name={item.icon} className="size-3.5" />
                          {tx(item.name, locale)}
                          <span>· {formatINR(item.price, locale)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="stack-reveal mt-6 flex flex-wrap gap-3">
                      <Button
                        href={`/donate?cause=${service.cause}`}
                        variant={lightCard ? "primary" : "saffron"}
                        size="md"
                        arrow
                      >
                        {t("donateTo", { name: tx(service.title, locale) })}
                      </Button>
                      <Button
                        href={`/services/${service.slug}`}
                        variant={lightCard ? "outline" : "ghost"}
                        size="md"
                        className={lightCard ? "border-night/30 text-night hover:bg-night" : undefined}
                      >
                        {t("explore", { name: tx(service.title, locale) })}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="order-1 p-3 lg:order-2 lg:col-span-5">
                  <Artwork
                    media={service.media}
                    className="stack-media aspect-[16/10] h-full w-full rounded-[22px] lg:aspect-auto"
                    sizes="(min-width: 1024px) 40vw, 100vw"
                  />
                </div>

                <div
                  aria-hidden="true"
                  className="stack-shade pointer-events-none absolute inset-0 bg-night opacity-0"
                />
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
