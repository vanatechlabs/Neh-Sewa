"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { WhatsAppIcon } from "./Icons";
import { Facebook } from "./SocialIcons";

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" />
    </svg>
  );
}

/** WhatsApp, X, Facebook and copy-link sharing for an article. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const t = useTranslations("blogPage");
  const tc = useTranslations("common");
  const [copied, setCopied] = useState(false);

  const enc = encodeURIComponent;
  const links = [
    { label: t("shareWhatsapp"), href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, Icon: WhatsAppIcon },
    {
      label: t("shareX"),
      href: `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}`,
      Icon: XIcon,
    },
    {
      label: t("shareFacebook"),
      href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
      Icon: Facebook,
    },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t("copyLink"), url);
    }
  };

  return (
    <div>
      <p className="text-sm font-bold text-ink">{t("share")}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map(({ label, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} ${tc("newTab")}`}
              className="grid size-11 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:border-maroon hover:bg-maroon hover:text-ivory"
            >
              <Icon className="size-4" />
            </a>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? t("copied") : t("copyLink")}
            className="grid size-11 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:border-maroon hover:bg-maroon hover:text-ivory"
          >
            {copied ? (
              <Check aria-hidden="true" className="size-4" />
            ) : (
              <Link2 aria-hidden="true" className="size-4" />
            )}
          </button>
        </li>
      </ul>
      <p aria-live="polite" className="sr-only">
        {copied ? t("copied") : ""}
      </p>
    </div>
  );
}
