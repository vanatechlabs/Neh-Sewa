"use client";
// Client component on purpose: Next renders this file outside the layout's
// setRequestLocale scope, so server-side next-intl calls would make every page dynamic.

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { RangoliDots } from "@/components/ui/Motifs";

/** A small diya drawn in pure CSS, standing in for the "0" of 404. */
function CssDiya() {
  return (
    <span
      aria-hidden="true"
      className="relative mx-[0.06em] inline-flex h-[0.8em] w-[0.78em] items-end justify-center"
    >
      {/* glow */}
      <span className="absolute bottom-[0.18em] left-1/2 size-[1.1em] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_217_160/0.55),rgb(232_118_30/0.18)_40%,transparent_70%)] blur-md" />
      {/* flame */}
      <span className="absolute bottom-[0.3em] left-1/2 h-[0.42em] w-[0.22em] origin-bottom -translate-x-1/2 animate-flicker rounded-[50%_50%_45%_45%/60%_60%_40%_40%] bg-[linear-gradient(180deg,#fff3dc_0%,#ffd9a0_35%,#e8761e_100%)] shadow-[0_0_24px_rgb(244_178_107/0.8)]" />
      {/* wick */}
      <span className="absolute bottom-[0.27em] left-1/2 h-[0.05em] w-[0.02em] -translate-x-1/2 bg-night" />
      {/* bowl */}
      <span className="relative h-[0.3em] w-full rounded-b-full bg-[linear-gradient(180deg,#b8442a,#8c2f1b)] shadow-[inset_0_0.04em_0_rgb(244_178_107/0.6)]" />
      {/* rim */}
      <span className="absolute bottom-[0.28em] h-[0.04em] w-full rounded-full bg-saffron" />
    </span>
  );
}

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-night pt-32 pb-20 text-ivory">
      <RangoliDots className="absolute top-1/2 left-1/2 -z-10 size-[44rem] -translate-x-1/2 -translate-y-1/2 text-saffron/10" />
      <div className="container-x text-center">
        <p className="eyebrow mx-auto items-center text-ember">{t("eyebrow")}</p>
        <p
          aria-hidden="true"
          className="mt-8 flex items-end justify-center text-[clamp(7rem,26vw,18rem)] leading-[0.8] font-semibold tracking-tighter text-sand"
        >
          4<CssDiya />4
        </p>
        <h1 className="mx-auto mt-10 max-w-2xl font-serif text-display font-medium text-balance">
          {t("title")}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-sand/80">{t("text")}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button href="/" variant="light" size="lg">
            {t("home")}
          </Button>
          <Button href="/donate" variant="donate" size="lg">
            {t("donate")}
          </Button>
        </div>
      </div>
    </section>
  );
}
