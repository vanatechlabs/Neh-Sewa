"use client";
// Client component on purpose: Next renders this file outside the layout's
// setRequestLocale scope, so server-side next-intl calls would make every page dynamic.

import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/ui/Logo";

export default function Loading() {
  const t = useTranslations("preloader");
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid min-h-[80svh] place-items-center bg-ivory text-saffron-deep"
    >
      <div className="flex flex-col items-center gap-4">
        <BrandMark size={64} className="size-16 animate-float" />
        <span className="sr-only">{t("label")}</span>
        <span aria-hidden="true" className="h-0.5 w-24 overflow-hidden rounded-full bg-ink/10">
          <span className="block h-full w-1/2 animate-marquee bg-saffron" />
        </span>
      </div>
    </div>
  );
}
