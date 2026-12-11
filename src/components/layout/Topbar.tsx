import { Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { SetupHint } from "@/components/ui/SetupHint";
import { telUrl, tx, whatsappUrl } from "@/lib/utils";

type SeoKey = "food" | "blankets" | "clothes" | "gau" | "fodder" | "upi" | "hisaab" | "volunteer";

/**
 * Phrases people actually search for, each linking to the page that answers it
 * (plain text links help search engines understand what every page is about).
 */
const ITEMS: { key: SeoKey; href: string }[] = [
  { key: "food", href: "/services/ann-daan" },
  { key: "blankets", href: "/services/vastra-daan" },
  { key: "gau", href: "/services/gau-seva" },
  { key: "upi", href: "/donate" },
  { key: "clothes", href: "/services/vastra-daan" },
  { key: "fodder", href: "/services/gau-seva" },
  { key: "hisaab", href: "/hisaab" },
  { key: "volunteer", href: "/volunteer" },
];

/**
 * Slim cream bar above the navbar: an "initiative" badge, a slow marquee of
 * search-friendly text links (pauses on hover/focus) and quick contact buttons.
 */
export function Topbar() {
  const t = useTranslations("topbar");
  const tf = useTranslations("floating");
  const locale = useLocale();
  const tel = telUrl();
  const wa = whatsappUrl(tf("whatsappText"));
  const city = tx(site.owner.city, locale);

  // Once your city is filled in (src/data/site.ts), a local phrase leads the list.
  const items = [
    ...(city ? [{ key: "local", href: "/services", text: t("seo.local", { city }) }] : []),
    ...ITEMS.map(({ key, href }) => ({ key, href, text: t(`seo.${key}`) })),
  ];

  const list = (copy: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={copy || undefined}>
      {items.map(({ key, href, text }) => (
        <li key={key} className="flex items-center">
          <Link
            href={href}
            tabIndex={copy ? -1 : undefined}
            className="rounded-full px-1 py-1 whitespace-nowrap text-ink/75 underline-offset-4 transition-colors hover:text-maroon hover:underline focus-visible:text-maroon"
          >
            {text}
          </Link>
          <span aria-hidden="true" className="mx-3 size-1 shrink-0 rounded-full bg-saffron/70" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      role="region"
      aria-label={t("label")}
      className="absolute inset-x-0 top-0 z-50 h-10 border-b border-ink/10 bg-[linear-gradient(180deg,#fffcf7_0%,#f8f0e3_100%)] text-[0.8rem] font-medium text-ink"
    >
      <div className="container-x flex h-full items-center gap-4">
        <p className="hidden shrink-0 items-center gap-2 rounded-full bg-maroon px-3 py-1 text-[0.72rem] font-semibold text-ivory shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] md:inline-flex">
          <span className="relative flex size-1.5" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-ember opacity-70" />
            <span className="relative inline-flex size-1.5 rounded-full bg-ember" />
          </span>
          {t("badge")}
        </p>

        <nav
          aria-label={t("label")}
          className="group relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]"
        >
          <div className="flex w-max animate-marquee-slow group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]">
            {list(false)}
            {list(true)}
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          {tel ? (
            <a
              href={tel}
              className="inline-flex items-center gap-2 rounded-full py-1 pr-1 pl-1 text-ink transition-colors hover:text-maroon sm:pr-3"
            >
              <span className="grid size-7 place-items-center rounded-full bg-ink/5 ring-1 ring-ink/10">
                <Phone aria-hidden="true" className="size-3.5" />
              </span>
              <span className="sr-only">{t("call")}: </span>
              <span className="hidden font-semibold tabular-nums sm:inline">
                {site.owner.phoneDisplay || site.owner.phoneDigits}
              </span>
            </a>
          ) : (
            <SetupHint label="phone" />
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("whatsapp")}
              className="grid size-7 place-items-center rounded-full bg-[#1f8f4e] text-white transition-transform hover:scale-110"
            >
              <WhatsAppIcon className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
