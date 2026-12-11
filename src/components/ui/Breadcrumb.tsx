import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/ui/JsonLd";
import { absoluteUrl, localizedPath } from "@/lib/seo";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({
  items,
  tone = "dark",
  className,
}: {
  items: Crumb[];
  tone?: "dark" | "light";
  className?: string;
}) {
  const t = useTranslations("common");
  const locale = useLocale();
  const all: Crumb[] = [{ label: t("home"), href: "/" }, ...items];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: absoluteUrl(localizedPath(locale, c.href)) } : {}),
    })),
  };

  return (
    <nav aria-label={t("breadcrumb")} className={className}>
      <ol
        className={cn(
          "flex flex-wrap items-center gap-1.5 text-sm font-medium",
          tone === "dark" ? "text-sand/80" : "text-ink-soft",
        )}
      >
        {all.map((crumb, i) => {
          const last = i === all.length - 1;
          return (
            <li key={`${crumb.label}-${i}`} className="inline-flex items-center gap-1.5">
              {crumb.href && !last ? (
                <Link
                  href={crumb.href}
                  className={cn(
                    "underline-offset-4 hover:underline",
                    tone === "dark" ? "hover:text-ivory" : "hover:text-ink",
                  )}
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={tone === "dark" ? "text-ivory" : "text-ink"}
                >
                  {crumb.label}
                </span>
              )}
              {!last && <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />}
            </li>
          );
        })}
      </ol>
      <JsonLd data={jsonLd} />
    </nav>
  );
}
