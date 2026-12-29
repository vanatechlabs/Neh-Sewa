"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

function rememberLocale(locale: AppLocale) {
  const cookie = routing.localeCookie;
  const name = cookie && typeof cookie === "object" && cookie.name ? cookie.name : "NEXT_LOCALE";
  document.cookie = `${name}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

interface LanguageSwitchProps {
  tone?: "light" | "dark";
  className?: string;
  size?: "sm" | "lg";
}

/** "EN | हिं" toggle. Keeps the current page and remembers the choice for a year. */
export function LanguageSwitch({ tone = "dark", className, size = "sm" }: LanguageSwitchProps) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("common");
  const [pending, startTransition] = useTransition();

  const switchTo = (next: AppLocale) => {
    if (next === locale) return;
    rememberLocale(next);
    const query = window.location.search;
    startTransition(() => {
      router.replace(`${pathname}${query}`, { locale: next, scroll: false });
    });
  };

  const options: { value: AppLocale; label: string; name: string }[] = [
    { value: "en", label: "EN", name: "English" },
    { value: "hi", label: "हिं", name: "हिंदी" },
  ];

  const dark = tone === "dark";

  return (
    <div
      role="group"
      aria-label={t("language")}
      aria-busy={pending}
      className={cn(
        "inline-flex items-center rounded-full border p-0.5 font-bold",
        size === "lg" ? "text-base" : "text-[0.8rem]",
        dark ? "border-ink/15" : "border-ivory/25",
        pending && "opacity-60",
        className,
      )}
    >
      {options.map((opt, i) => {
        const active = opt.value === locale;
        return (
          <span key={opt.value} className="flex items-center">
            {i > 0 && (
              <span aria-hidden="true" className={cn("px-0.5", dark ? "text-ink/30" : "text-ivory/35")}>
                |
              </span>
            )}
            <button
              type="button"
              lang={opt.value}
              aria-pressed={active}
              title={t("switchTo", { language: opt.name })}
              onClick={() => switchTo(opt.value)}
              className={cn(
                "rounded-full transition-colors",
                size === "lg" ? "px-4 py-2" : "min-w-9 px-2.5 py-2 xl:min-w-0 xl:py-1",
                active
                  ? dark
                    ? "bg-ink text-ivory"
                    : "bg-ivory text-ink"
                  : dark
                    ? "text-ink/70 hover:text-ink"
                    : "text-ivory/75 hover:text-ivory",
              )}
            >
              {opt.label}
              <span className="sr-only"> ({opt.name})</span>
            </button>
          </span>
        );
      })}
    </div>
  );
}
