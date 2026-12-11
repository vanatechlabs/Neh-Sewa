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

/** Pinned stacked cards: each seva slides over the last, which settles back. */
export function ServicesStack({ number = "02" }: { number?: string }) {
  const t = useTranslations("services");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".stack-card", root.current);
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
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
    <section ref={root} className="relative bg-ivory pt-8 pb-24 md:pt-10 md:pb-36">
      <div className="container-x">
        <SectionHeading number={number} eyebrow={t("eyebrow")} title={t("title")} text={t("text")} />
      </div>

      <div className="container-x mt-14 md:mt-20">
        {services.map((service, i) => {
          const tone = toneStyles[service.tone];
          const items = itemsForCause(service.cause);
          const lightCard = service.tone === "saffron";
          return (
            <div
              key={service.slug}
              className="stack-card sticky mb-8 last:mb-0"
              style={{ top: `calc(5.5rem + ${i * 1.25}rem)` }}
            >
              <article
                className={cn(
                  "stack-inner relative isolate grid origin-top overflow-hidden rounded-[32px] shadow-warm-lg will-change-transform lg:min-h-[74svh] lg:grid-cols-12",
                  tone.card,
                )}
              >
                <WovenPattern id={`stack-weave-${i}`} className={cn("-z-10", tone.motif)} />
                <RangoliDots className={cn("absolute -bottom-24 -left-24 -z-10 size-80", tone.motif)} />

                <div className="order-2 flex flex-col justify-between gap-10 p-7 sm:p-10 lg:order-1 lg:col-span-7 lg:p-14">
                  <div>
                    <p className={cn("flex items-center gap-3 text-sm font-bold", tone.soft)}>
                      <span className="tabular-nums">
                        {pad2(i + 1)} / {pad2(services.length)}
                      </span>
                      <span aria-hidden="true" className="h-px w-10 bg-current opacity-50" />
                      <span>{tx(service.short, locale)}</span>
                    </p>
                    <h3 className="mt-6 font-serif text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95] font-medium tracking-tight hi:leading-[1.15]">
                      {tx(service.title, locale)}
                    </h3>
                    <p className={cn("mt-6 max-w-xl text-lg", tone.soft)}>{tx(service.intro, locale)}</p>
                  </div>

                  <div>
                    <ul className="flex flex-wrap gap-2">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold",
                            tone.chip,
                          )}
                        >
                          <ItemIcon name={item.icon} className="size-4" />
                          {tx(item.name, locale)}
                          <span>· {formatINR(item.price, locale)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Button
                        href={`/donate?cause=${service.cause}`}
                        variant={lightCard ? "primary" : "saffron"}
                        size="lg"
                        arrow
                      >
                        {t("donateTo", { name: tx(service.title, locale) })}
                      </Button>
                      <Button
                        href={`/services/${service.slug}`}
                        variant={lightCard ? "outline" : "ghost"}
                        size="lg"
                        className={lightCard ? "border-night/30 text-night hover:bg-night" : undefined}
                      >
                        {t("explore", { name: tx(service.title, locale) })}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="order-1 p-3 lg:order-2 lg:col-span-5 lg:p-4">
                  <Artwork
                    media={service.media}
                    className="aspect-[16/10] h-full w-full rounded-[24px] lg:aspect-auto"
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
