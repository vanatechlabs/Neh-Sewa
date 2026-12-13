"use client";

import { useRef } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { useTranslations } from "next-intl";
import stepChoose from "@/assets/iconsbg/a1.png";
import stepPay from "@/assets/iconsbg/a2.png";
import stepShare from "@/assets/iconsbg/a3.png";
import stepSee from "@/assets/iconsbg/a4.png";
import tajArt from "@/assets/iconsbg/tajmahal.png";
import { Link } from "@/i18n/navigation";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn, pad2 } from "@/lib/utils";

type StepKey = "choose" | "pay" | "share" | "see";
const steps = [
  { key: "choose", chips: ["choose.chips.meals", "choose.chips.blankets", "choose.chips.cows"] },
  { key: "pay", chips: ["pay.chips.anyApp", "pay.chips.toBank"] },
  { key: "share", chips: ["share.chips.whatsapp", "share.chips.digits"] },
  { key: "see", chips: ["see.chips.photos", "see.chips.hisaab"] },
] as const;

/** The user's card shadow, used across the home page. */
const shadow = "shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)]";

/** Phone illustrations for each step (src/assets/iconsbg/a1–a4). */
const stepArt: Record<StepKey, StaticImageData> = {
  choose: stepChoose,
  pay: stepPay,
  share: stepShare,
  see: stepSee,
};

/**
 * Four steps from donation to drive. On desktop a numbered timeline runs across
 * the top and fills in as you scroll; the cards rise in one after another.
 */
export function HowItWorks({ number = "04" }: { number?: string }) {
  const t = useTranslations("how");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const scope = root.current;
      if (!scope) return;
      const items = gsap.utils.toArray<HTMLElement>(".how-step", scope);
      const cards = gsap.utils.toArray<HTMLElement>(".how-card", scope);
      const mm = gsap.matchMedia();
      const activate = (progress: number) => {
        items.forEach((item, i) => {
          item.dataset.active = String(progress >= i / Math.max(1, items.length - 1) - 0.02);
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
              start: "top 85%",
              end: "top 48%",
              scrub: 0.6,
              onUpdate: (self) => activate(self.progress),
            },
          },
        );
      });

      mm.add(MOTION_OK, () => {
        gsap.set(cards, { opacity: 0, y: 40 });
        const triggers = ScrollTrigger.batch(cards, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" }),
        });
        return () => triggers.forEach((trigger) => trigger.kill());
      });

      mm.add("(prefers-reduced-motion: reduce)", () => activate(1));
    },
    { scope: root },
  );

  return (
    // z-[6] keeps the home page thread (z-[5]) behind this section.
    <section
      ref={root}
      className="relative isolate z-[6] overflow-hidden bg-[linear-gradient(180deg,#fdf6ec_0%,#fbf1e4_100%)] pt-9 md:pt-11"
    >
      {/* Taj Mahal artwork: top right, and a smaller mirrored copy low on the left. */}
      <Image
        src={tajArt}
        alt=""
        sizes="240px"
        className="pointer-events-none absolute top-3 right-[3%] -z-10 hidden h-auto w-52 opacity-50 lg:block"
      />
      <Image
        src={tajArt}
        alt=""
        sizes="160px"
        className="pointer-events-none absolute bottom-14 -left-4 -z-10 hidden h-auto w-36 -scale-x-100 opacity-30 md:block"
      />

      <div className="container-x">
        {/* Header */}
        <div className="max-w-3xl">
          <p className="flex items-center gap-2.5 text-[0.78rem] font-bold tracking-[0.2em] text-saffron-deep uppercase hi:text-base hi:tracking-normal">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
            <span className="tabular-nums">{number}</span>
            {t("eyebrow")}
            <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.55rem,2.8vw,2.2rem)] leading-[1.15] font-medium tracking-tight text-balance text-[#3b150b]">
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
          <p className="mt-3 text-[0.92rem] leading-relaxed font-medium text-pretty text-ink-soft">
            {t("subtitle")}
          </p>
        </div>

        {/* Timeline + cards */}
        <ol className="how-track relative mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Arrow line between the step numbers (desktop) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 300 40"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-[2px] left-[calc(12.5%-7.5px)] hidden h-10 w-[calc(75%+15px)] lg:block"
          >
            <path
              d="M0 20 Q50 2 100 20 Q150 2 200 20 Q250 2 300 20"
              fill="none"
              stroke="#c9471a"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="4 5"
              vectorEffect="non-scaling-stroke"
            />
            <path
              className="how-path"
              d="M0 20 Q50 2 100 20 Q150 2 200 20 Q250 2 300 20"
              fill="none"
              stroke="#c9471a"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {steps.map(({ key, chips }, i) => (
            <li key={key} data-active="true" className="how-step group relative flex flex-col items-center">
              {i > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="absolute top-[9px] left-[calc(50%-34px)] hidden size-5 text-[#c9471a] lg:block"
                  strokeWidth={2.5}
                />
              )}
              <span className="relative z-[1] grid size-9 place-items-center rounded-full border-2 border-[#c9471a] bg-white text-[0.82rem] font-bold text-[#c9471a] tabular-nums transition-colors duration-500 group-data-[active=true]:bg-[#c9471a] group-data-[active=true]:text-white">
                {pad2(i + 1)}
              </span>
              <span aria-hidden="true" className="h-3 w-0.5 bg-[#c9471a]" />

              <article
                className={cn(
                  "how-card relative flex w-full flex-1 flex-col rounded-2xl border border-ink/[0.07] bg-white p-3",
                  shadow,
                )}
              >
                <span className="absolute top-2.5 right-2.5 rounded-full bg-sand/80 px-2 py-0.5 text-[0.6rem] font-bold tracking-[0.12em] text-saffron-deep uppercase hi:text-[0.7rem] hi:tracking-normal">
                  {t(`${key}.tag`)}
                </span>
                <div
                  aria-hidden="true"
                  className="relative mt-6 h-[8rem] overflow-hidden rounded-xl bg-[#fbf1e4]"
                >
                  <Image src={stepArt[key]} alt="" fill sizes="260px" className="object-contain p-1.5" />
                </div>
                <h3 className="mt-3 px-1 font-serif text-[1.2rem] leading-tight font-medium tracking-tight text-[#3b150b]">
                  {t(`${key}.title`)}
                </h3>
                <p className="mt-1 px-1 text-[0.84rem] leading-snug text-ink-soft">{t(`${key}.text`)}</p>
                <ul className="mt-auto flex flex-wrap gap-1.5 px-1 pt-3 pb-1">
                  {chips.map((chip) => (
                    <li
                      key={chip}
                      className="rounded-full bg-sand/70 px-2 py-0.5 text-[0.68rem] font-medium text-ink"
                    >
                      {t(chip)}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>

      {/* Bottom strip */}
      <div className="mt-8 border-t border-ink/10 bg-white/50">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-2.5">
          <p className="text-[0.88rem] font-medium text-ink-soft">{t("note")}</p>
          <Link
            href="/donate"
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#c9471a] px-4 py-2 text-[0.85rem] font-semibold text-ivory shadow-[0_8px_18px_-10px_rgb(201_71_26/0.85)] transition-colors duration-300 hover:bg-maroon"
          >
            {t("cta")}
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
