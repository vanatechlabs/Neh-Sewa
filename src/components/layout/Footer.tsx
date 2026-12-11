import {
  ArrowUp,
  BookOpen,
  Camera,
  ChevronRight,
  Globe,
  Mail,
  MapPin,
  Phone,
  Smartphone,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import proofPhoto from "@/assets/image/proof.webp";
import { Link } from "@/i18n/navigation";
import { demoHisaab, hisaabEntries, summarise } from "@/data/hisaab";
import { legalNav, mainNav } from "@/data/nav";
import { services } from "@/data/services";
import { site } from "@/data/site";
import { CauseIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { BrandMark } from "@/components/ui/Logo";
import { Facebook, Instagram, Youtube } from "@/components/ui/SocialIcons";
import { UpiQr } from "@/components/ui/UpiQr";
import { LanguageSwitch } from "./LanguageSwitch";
import { cn, intlLocale, telUrl, tx, upiPayUrl, whatsappUrl, withDemo } from "@/lib/utils";

const heading =
  "font-footer-head text-[1.1rem] font-bold tracking-[0.02em] text-[#e9a35a] uppercase hi:tracking-normal";
const ringIcon = "grid shrink-0 place-items-center rounded-full border border-ember/50 text-ember";

/** The live site's host name, once NEXT_PUBLIC_SITE_URL is set (not localhost). */
function siteHost(): string | null {
  try {
    const host = new URL(site.url).host;
    return host.startsWith("localhost") ? null : host;
  } catch {
    return null;
  }
}

export function Footer() {
  const t = useTranslations("footer");
  const tn = useTranslations("nav");
  const tf = useTranslations("floating");
  const locale = useLocale();
  const tel = telUrl();
  const wa = whatsappUrl(tf("whatsappText"));
  const upi = upiPayUrl();
  const host = siteHost();
  const city = tx(site.owner.city, locale);
  const year = new Date().getFullYear();

  // Counters come only from the Hisaab (labelled demo data while developing, hidden when empty).
  const entries = withDemo(hisaabEntries, demoHisaab);
  const impact = summarise(entries).impact;
  const nf = new Intl.NumberFormat(intlLocale(locale));
  const stats = (
    [
      { key: "meals", value: impact.meals, cause: "ann" },
      { key: "blankets", value: impact.blankets, cause: "vastra" },
      { key: "cowDays", value: impact.cowDays, cause: "gau" },
    ] as const
  ).filter((s) => entries.length > 0 && s.value > 0);

  const strip: { key: "direct" | "middlemen" | "hisaab" | "proof"; Icon: LucideIcon | null }[] = [
    { key: "direct", Icon: null },
    { key: "middlemen", Icon: UsersRound },
    { key: "hisaab", Icon: BookOpen },
    { key: "proof", Icon: Camera },
  ];

  const socials = [
    wa && { href: wa, label: "WhatsApp", Icon: WhatsAppIcon },
    site.social.instagram && { href: site.social.instagram, label: "Instagram", Icon: Instagram },
    site.social.youtube && { href: site.social.youtube, label: "YouTube", Icon: Youtube },
    site.social.facebook && { href: site.social.facebook, label: "Facebook", Icon: Facebook },
  ].filter(Boolean) as {
    href: string;
    label: string;
    Icon: (p: { className?: string }) => React.ReactNode;
  }[];

  return (
    <footer id="site-footer" className="relative bg-[#1a120c] font-footer font-normal text-[#e8dfd3]">
      {/* Promise strip */}
      <div className="border-y border-ember/30 bg-[#2a1d13]">
        <ul className="container-x flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-4 font-footer-head text-[0.9rem] font-semibold tracking-[0.02em] text-[#f1e3cc] uppercase md:text-[1.1rem] hi:tracking-normal">
          {strip.map(({ key, Icon }, i) => (
            <li key={key} className="flex items-center gap-2.5">
              {i > 0 && <span aria-hidden="true" className="mr-3.5 size-1.5 rounded-full bg-ember" />}
              {Icon ? (
                <Icon aria-hidden="true" className="size-5 text-ember" strokeWidth={1.75} />
              ) : (
                <span aria-hidden="true" className="size-1.5 rounded-full bg-ember" />
              )}
              {t(`strip.${key}`)}
            </li>
          ))}
        </ul>
      </div>

      <div className="container-x grid gap-10 pt-12 pb-10 sm:grid-cols-2 lg:grid-cols-3 wide:grid-cols-[1.25fr_0.85fr_1.15fr_1.1fr_1.1fr] wide:gap-8">
        {/* Brand, counters, call */}
        <div>
          <Link href="/" className="flex items-center gap-3.5 rounded-md">
            <BrandMark size={72} className="ring-2 ring-ember/40" />
            <span>
              <span className="block font-brand text-[1.75rem] leading-none font-bold tracking-[0.02em] whitespace-nowrap text-[#e9a35a]">
                NEH SEWA
              </span>
              <span className="mt-1 block font-hindi text-[1.3rem] leading-tight font-semibold text-ember/85">
                नेह सेवा
              </span>
              <span className="mt-0.5 block text-[0.8rem] text-sand/65">
                {tn("tagline1")} {tn("tagline2")}
              </span>
            </span>
          </Link>
          <p className="mt-4 text-[1rem] leading-relaxed font-semibold text-ivory">{t("about")}</p>

          {stats.length > 0 && (
            <div className="mt-5">
              <ul className="flex divide-x divide-ivory/10">
                {stats.map(({ key, value, cause }) => (
                  <li key={key} className="flex flex-1 flex-col items-center px-2 text-center first:pl-0">
                    <span className="grid size-12 place-items-center rounded-full border-2 border-[#e9a35a] bg-[linear-gradient(145deg,#e8761e,#b9521a)] text-ivory">
                      <CauseIcon cause={cause} className="size-6" />
                    </span>
                    <span className="mt-2 font-footer-head text-[1.6rem] leading-none font-bold text-[#f2c18b] tabular-nums">
                      {nf.format(value)}
                    </span>
                    <span className="mt-1 font-footer-head text-[0.78rem] leading-tight tracking-[0.02em] text-sand/75 uppercase hi:text-[0.8rem] hi:tracking-normal">
                      {t(`stats.${key}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tel && (
            <a
              href={tel}
              className="group mt-5 inline-flex items-center gap-3 rounded-xl border border-ember/40 bg-ivory/[0.03] py-2.5 pr-5 pl-3 transition-colors hover:border-ember hover:bg-ember/10"
            >
              <span className="grid size-10 place-items-center rounded-full bg-[#d9531e] text-ivory">
                <Phone aria-hidden="true" className="size-5" />
              </span>
              <span>
                <span className="block font-footer-head text-[0.85rem] font-semibold text-[#e9a35a]">
                  {t("callLabel")}
                </span>
                <span className="block text-[1.05rem] font-bold text-ivory tabular-nums">
                  {site.owner.phoneDisplay}
                </span>
                <span className="block text-[0.78rem] text-sand/70">
                  {t("callNote")} <span className="text-saffron">→</span>
                </span>
              </span>
            </a>
          )}
        </div>

        {/* Quick links */}
        <nav aria-label={t("quickLinks")}>
          <p className={heading}>{t("quickLinks")}</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-1">
            {mainNav.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="group inline-flex items-center gap-2 text-[0.95rem] transition-colors hover:text-ember"
                >
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 text-saffron transition-transform group-hover:translate-x-0.5"
                  />
                  {tn(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sewa highlights */}
        <div>
          <p className={heading}>{t("highlights")}</p>
          <ul className="mt-4 space-y-3.5">
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={`/services/${service.slug}`} className="group flex gap-3">
                  <span className={cn(ringIcon, "size-10 transition-colors group-hover:bg-ember/15")}>
                    <CauseIcon cause={service.cause} className="size-[18px]" />
                  </span>
                  <span>
                    <span className="block font-semibold text-ivory group-hover:text-ember">
                      {tx(service.title, locale)}
                    </span>
                    <span className="block text-[0.85rem] leading-snug text-sand/70">
                      {tx(service.short, locale)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {(
              [
                { key: "hisaab", href: "/hisaab", Icon: BookOpen },
                { key: "proof", href: "/gallery", Icon: Camera },
              ] as const
            ).map(({ key, href, Icon }) => (
              <li key={key}>
                <Link href={href} className="group flex gap-3">
                  <span className={cn(ringIcon, "size-10 transition-colors group-hover:bg-ember/15")}>
                    <Icon aria-hidden="true" className="size-[18px]" />
                  </span>
                  <span>
                    <span className="block font-semibold text-ivory group-hover:text-ember">
                      {t(`${key}Title`)}
                    </span>
                    <span className="block text-[0.85rem] leading-snug text-sand/70">{t(`${key}Text`)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Get in touch */}
        <div>
          <p className={heading}>{t("contact")}</p>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            <li className="flex items-center gap-3">
              <Phone aria-hidden="true" className="size-4 shrink-0 text-ember" />
              <span className="sr-only">{t("phone")}: </span>
              <a href={tel ?? "/contact"} className="tabular-nums hover:text-ember">
                {site.owner.phoneDisplay}
              </a>
            </li>
            {wa && (
              <li className="flex items-center gap-3">
                <WhatsAppIcon className="size-4 shrink-0 text-ember" />
                <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-ember">
                  {t("whatsapp")}
                </a>
              </li>
            )}
            {site.owner.email && (
              <li className="flex items-center gap-3">
                <Mail aria-hidden="true" className="size-4 shrink-0 text-ember" />
                <span className="sr-only">{t("email")}: </span>
                <a href={`mailto:${site.owner.email}`} className="break-all hover:text-ember">
                  {site.owner.email}
                </a>
              </li>
            )}
            {host && (
              <li className="flex items-center gap-3">
                <Globe aria-hidden="true" className="size-4 shrink-0 text-ember" />
                <span className="sr-only">{t("website")}: </span>
                <a href={site.url} className="hover:text-ember">
                  {host}
                </a>
              </li>
            )}
          </ul>

          <div className="mt-4 flex gap-3 border-t border-ivory/10 pt-4">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ember" />
            <div>
              <p className="font-semibold text-ivory">{t("base", { city: city || t("india") })}</p>
              <p className="mt-1 text-[0.85rem] leading-snug text-sand/65">{t("baseNote")}</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-ember/30 bg-ivory/[0.03] p-3.5">
            <p className="font-footer-head text-[0.95rem] font-bold tracking-[0.02em] text-[#e9a35a] uppercase hi:tracking-normal">
              {t("upiTitle")}
            </p>
            <div className="mt-2.5 flex items-center gap-3">
              {upi ? (
                <>
                  <UpiQr value={upi} className="size-16 shrink-0 rounded-md bg-white p-1" />
                  <p className="text-[0.82rem] leading-snug text-sand/75">{t("upiText")}</p>
                </>
              ) : (
                <>
                  <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-ember/15 text-ember">
                    <Smartphone aria-hidden="true" className="size-6" />
                  </span>
                  <p className="text-[0.82rem] leading-snug text-sand/75">
                    {t("upiText")}{" "}
                    <Link
                      href="/donate"
                      className="font-semibold text-ivory underline-offset-4 hover:underline"
                    >
                      {t("upiMissing")}
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Ground relief photo */}
        <div>
          <p className={heading}>{t("groundTitle")}</p>
          <p className="mt-1 text-[0.85rem] text-sand/65">{t("groundSub")}</p>
          <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-ember/30">
            <Image
              src={proofPhoto}
              alt={t("photoAlt")}
              sizes="(min-width: 1280px) 18vw, (min-width: 640px) 45vw, 90vw"
              className="aspect-[4/3.4] w-full object-cover"
            />
          </div>
          <p className="mt-3 flex items-start gap-2 text-[0.85rem] leading-snug text-sand/80">
            <Camera aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ember" />
            {t("photoCaption")}
          </p>
          <p className="mt-2 inline-block rounded-md bg-ivory/[0.06] px-2.5 py-1 text-[0.78rem] text-sand/75">
            {t("groundChip", { city: city || t("india") })}
          </p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="container-x">
        <div className="flex flex-col gap-4 border-t border-ivory/10 py-5 text-[0.82rem] text-sand/65 wide:flex-row wide:items-center wide:justify-between">
          <p className="leading-relaxed">{t("rights", { year })}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <nav aria-label={t("policies")}>
              <ul className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <li>
                  <a href="/sitemap.xml" className="hover:text-ember">
                    {t("sitemap")}
                  </a>
                </li>
                {legalNav.map((item) => (
                  <li key={item.key} className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-3 w-px bg-ivory/20" />
                    <Link href={item.href} className="hover:text-ember">
                      {tn(item.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <span aria-hidden="true" className="hidden h-6 w-px bg-ivory/15 sm:block" />
            <LanguageSwitch tone="light" />
            {socials.length > 0 && (
              <ul className="flex items-center gap-1">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid size-9 place-items-center rounded-full text-sand/80 transition-colors hover:text-ember"
                    >
                      <Icon className="size-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <a
              href="#main"
              aria-label={tf("backToTop")}
              className="grid size-10 place-items-center rounded-full bg-[#d9531e] text-ivory transition-colors hover:bg-ember hover:text-night"
            >
              <ArrowUp aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Room for the mobile donate bar. */}
      <div className="h-20 md:hidden" aria-hidden="true" />
    </footer>
  );
}
