"use client";

import { useRef } from "react";
import { ArrowRight, BookOpen, Check, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import tajArt from "@/assets/iconsbg/tajmahal.png";
import proofPhoto from "@/assets/image/proof.webp";
import { Link } from "@/i18n/navigation";
import { site } from "@/data/site";
import { ItemIcon } from "@/components/ui/Icons";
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

/** A small phone outline for the step illustrations. */
function Phone({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative h-[6.6rem] w-[3.6rem] overflow-hidden rounded-[0.8rem] border-[3px] border-[#2b1710] bg-white shadow-[0_8px_16px_-8px_rgb(43_23_16/0.6)]",
        className,
      )}
    >
      <span className="absolute top-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-[#2b1710]" />
      {children}
    </div>
  );
}

/** Decorative illustration for each step (hidden from screen readers). */
function Illustration({ step, donateUrl }: { step: StepKey; donateUrl: string }) {
  if (step === "choose") {
    return (
      <Phone>
        <div className="mt-3 flex justify-center gap-0.5 px-1">
          {[0, 1, 2].map((i) => (
            <span key={i} className={cn("h-1.5 flex-1 rounded-full", i === 0 ? "bg-saffron" : "bg-ink/15")} />
          ))}
        </div>
        <div className="mx-auto mt-2.5 grid size-9 place-items-center rounded-full bg-saffron/15 text-saffron-deep">
          <ItemIcon name="bowl" className="size-5" />
        </div>
        <span className="mx-1.5 mt-2.5 block h-1 rounded-full bg-ink/10" />
        <span className="mx-1.5 mt-1 block h-1 w-2/3 rounded-full bg-ink/10" />
        <span className="absolute inset-x-1.5 bottom-2 h-2.5 rounded-sm bg-[#c9471a]" />
      </Phone>
    );
  }
  if (step === "pay") {
    return (
      <div className="relative">
        <Phone>
          <div className="mt-4 grid place-items-center">
            <QRCodeSVG value={donateUrl} size={40} level="L" marginSize={0} />
          </div>
          <span className="absolute inset-x-2 bottom-2.5 h-1 rounded-full bg-ink/10" />
        </Phone>
        <span className="absolute -right-5 bottom-3 flex gap-0.5 rounded-full bg-white px-1.5 py-1 shadow-[0_4px_10px_-4px_rgb(43_23_16/0.5)]">
          <span className="size-2.5 rounded-full bg-[#e8761e]" />
          <span className="size-2.5 rounded-full bg-[#3f7d3a]" />
          <span className="size-2.5 rounded-full bg-[#5b3fa8]" />
        </span>
      </div>
    );
  }
  if (step === "share") {
    return (
      <div className="relative">
        <Phone>
          <span className="absolute inset-x-0 top-0 h-4 bg-[#1f8f4e]" />
          <span className="absolute top-6 right-1.5 h-2.5 w-8 rounded-md bg-[#dcf8c6]" />
          <span className="absolute top-10 left-1.5 h-2.5 w-7 rounded-md bg-ink/[0.07]" />
          <span className="absolute inset-x-1.5 bottom-2 h-2.5 rounded-full bg-ink/[0.07]" />
        </Phone>
        <span className="absolute top-1/2 -left-12 flex -translate-y-1/2 items-center gap-1 rounded-md bg-white px-2 py-1 text-[0.6rem] font-semibold whitespace-nowrap text-ink tabular-nums shadow-[0_4px_12px_-4px_rgb(43_23_16/0.5)]">
          UTR: 1234 5678 9012
          <span className="grid size-3 place-items-center rounded-full bg-leaf text-white">
            <Check className="size-2" strokeWidth={4} />
          </span>
        </span>
      </div>
    );
  }
  return (
    <div className="relative flex items-end">
      <div className="-rotate-6 rounded-sm bg-white p-1 pb-3 shadow-[0_6px_14px_-6px_rgb(43_23_16/0.6)]">
        <Image src={proofPhoto} alt="" sizes="90px" className="h-[4.2rem] w-[5.4rem] object-cover" />
      </div>
      <span className="-ml-3 grid h-12 w-14 rotate-3 place-items-center rounded-md border border-[#c9a77d] bg-[#f6e7cf] text-maroon shadow-[0_6px_14px_-6px_rgb(43_23_16/0.6)]">
        <BookOpen className="size-6" strokeWidth={1.5} />
      </span>
    </div>
  );
}

/**
 * Four steps from donation to drive. On desktop a numbered timeline runs across
 * the top and fills in as you scroll; the cards rise in one after another.
 */
export function HowItWorks({ number = "04" }: { number?: string }) {
  const t = useTranslations("how");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);
  const donateUrl = `${site.url}/${locale}/donate`;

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
                  className="mt-6 grid h-[7.4rem] place-items-center rounded-xl bg-[#fbf1e4]"
                >
                  <Illustration step={key} donateUrl={donateUrl} />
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
