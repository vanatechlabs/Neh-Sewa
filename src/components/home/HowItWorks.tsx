"use client";

import { useRef } from "react";
import { HandHeart, Hash, QrCode, ReceiptText } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { pad2 } from "@/lib/utils";

const steps = [
  { key: "choose", Icon: HandHeart },
  { key: "pay", Icon: QrCode },
  { key: "share", Icon: Hash },
  { key: "see", Icon: ReceiptText },
] as const;

/** Four steps joined by a thread that draws itself as you scroll. */
export function HowItWorks({ number = "04" }: { number?: string }) {
  const t = useTranslations("how");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const scope = root.current;
      if (!scope) return;
      const items = gsap.utils.toArray<HTMLElement>(".how-step", scope);
      const mm = gsap.matchMedia();

      const activate = (progress: number) => {
        items.forEach((item, i) => {
          item.dataset.active = String(progress >= (i + 0.35) / items.length);
        });
      };

      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        activate(0);
        gsap.fromTo(
          ".how-path",
          { drawSVG: "0%" },
          {
            drawSVG: "100%",
            ease: "none",
            scrollTrigger: {
              trigger: ".how-track",
              start: "top 75%",
              end: "bottom 45%",
              scrub: 0.6,
              onUpdate: (self) => activate(self.progress),
            },
          },
        );
      });

      mm.add(`${MOTION_OK} and (max-width: 1023px)`, () => {
        activate(0);
        gsap.fromTo(
          ".how-vline",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".how-track",
              start: "top 70%",
              end: "bottom 60%",
              scrub: 0.6,
              onUpdate: (self) => activate(self.progress),
            },
          },
        );
      });

      mm.add("(prefers-reduced-motion: reduce)", () => activate(1));
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-sand py-24 md:py-36">
      <div className="container-x">
        <SectionHeading number={number} eyebrow={t("eyebrow")} title={t("title")} />

        <ol className="how-track relative mt-16 grid gap-12 pl-16 md:mt-24 lg:grid-cols-4 lg:gap-8 lg:pl-0">
          {/* Desktop thread */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 56"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 left-0 hidden h-14 w-full lg:block"
          >
            <path
              d="M0 28 L125 28 Q250 4 375 28 Q500 52 625 28 Q750 4 875 28 L1000 28"
              fill="none"
              stroke="var(--color-ink)"
              strokeOpacity="0.15"
              strokeWidth="1.5"
              strokeDasharray="4 6"
              vectorEffect="non-scaling-stroke"
            />
            <path
              className="how-path"
              d="M0 28 L125 28 Q250 4 375 28 Q500 52 625 28 Q750 4 875 28 L1000 28"
              fill="none"
              stroke="var(--color-maroon)"
              strokeWidth="2.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {/* Mobile thread */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-7 w-px bg-ink/15 lg:hidden" />
          <span
            aria-hidden="true"
            className="how-vline absolute top-2 bottom-2 left-7 w-0.5 origin-top bg-maroon lg:hidden"
            style={{ transform: "scaleY(1)" }}
          />

          {steps.map(({ key, Icon }, i) => (
            <li key={key} data-active="true" className="how-step group relative lg:text-center">
              <span className="absolute top-0 -left-16 grid size-14 place-items-center rounded-full border-2 border-maroon bg-sand font-extrabold text-maroon tabular-nums transition-colors duration-500 group-data-[active=true]:bg-maroon group-data-[active=true]:text-ivory lg:static lg:mx-auto">
                {pad2(i + 1)}
              </span>
              <span className="mt-0 grid size-12 place-items-center rounded-2xl bg-ivory text-saffron-deep shadow-warm lg:mx-auto lg:mt-8">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-5 text-xl font-extrabold text-ink">{t(`${key}.title`)}</h3>
              <p className="mt-2 text-ink-soft lg:mx-auto lg:max-w-[16rem]">{t(`${key}.text`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
