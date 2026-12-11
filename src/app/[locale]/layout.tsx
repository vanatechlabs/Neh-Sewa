import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { site } from "@/data/site";
import { cinzel, inter, mukta, roboto, robotoCondensed } from "@/lib/fonts";
import { initLocale } from "@/lib/locale";
import { absoluteUrl, languageAlternates, localizedPath } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { Cursor } from "@/components/motion/Cursor";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Preloader } from "@/components/layout/Preloader";
import { Topbar } from "@/components/layout/Topbar";
import { JsonLd } from "@/components/ui/JsonLd";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale === "hi" ? "hi" : "en", namespace: "meta" });
  return {
    metadataBase: new URL(site.url),
    title: { default: t("home.title"), template: `%s | ${t("siteName")}` },
    description: t("description"),
    applicationName: t("siteName"),
    alternates: { canonical: localizedPath(locale, "/"), languages: languageAlternates("/") },
    // Your favicon set in /public (favicon.ico, 16/32px PNGs, Apple touch icon).
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    formatDetection: { telephone: false },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#17100B",
  colorScheme: "light",
};

/** Runs before first paint: enables motion styles and skips the preloader if already seen. */
const bootScript = `(function(){try{var d=document.documentElement;if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion-ok');if(sessionStorage.getItem('neh-preloaded'))d.classList.add('preloaded');}catch(e){}})();`;

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "common" });
  const tm = await getTranslations({ locale, namespace: "meta" });

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: tm("siteName"),
    alternateName: locale === "hi" ? "Neh Sewa" : "नेह सेवा",
    url: absoluteUrl(localizedPath(locale, "/")),
    inLanguage: locale === "hi" ? "hi-IN" : "en-IN",
    description: tm("description"),
  };

  return (
    <html
      lang={locale}
      className={cn(
        inter.variable,
        mukta.variable,
        roboto.variable,
        robotoCondensed.variable,
        cinzel.variable,
      )}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <JsonLd data={websiteLd} />
      </head>
      {/* Browser extensions (e.g. ColorZilla) add attributes to <body>; ignore those. */}
      <body className="grain" suppressHydrationWarning>
        <NextIntlClientProvider>
          <SmoothScroll>
            <a href="#main" className="skip-link">
              {t("skipToContent")}
            </a>
            <Preloader />
            <Cursor />
            <Topbar />
            <Navbar />
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer />
            <FloatingActions />
          </SmoothScroll>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
