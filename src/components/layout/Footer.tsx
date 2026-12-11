import { Instagram, Facebook, Youtube } from "@/components/ui/SocialIcons";
import { Mail, MapPin, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { legalNav, mainNav } from "@/data/nav";
import { services } from "@/data/services";
import { hasOwnerName, site } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { DiyaGlow, RangoliDots } from "@/components/ui/Motifs";
import { SetupHint } from "@/components/ui/SetupHint";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { FooterGiant } from "./FooterGiant";
import { LanguageSwitch } from "./LanguageSwitch";
import { telUrl, tx, whatsappUrl } from "@/lib/utils";

export function Footer() {
  const t = useTranslations("footer");
  const tn = useTranslations("nav");
  const tc = useTranslations("common");
  const tf = useTranslations("floating");
  const locale = useLocale();
  const tel = telUrl();
  const wa = whatsappUrl(tf("whatsappText"));
  const year = new Date().getFullYear();

  const socials = [
    { href: site.social.instagram, label: "Instagram", Icon: Instagram },
    { href: site.social.youtube, label: "YouTube", Icon: Youtube },
    { href: site.social.facebook, label: "Facebook", Icon: Facebook },
  ].filter((s) => s.href);

  return (
    <footer className="relative isolate overflow-hidden bg-night text-sand">
      <DiyaGlow className="-top-56 left-1/2 -z-10 size-[48rem] -translate-x-1/2 opacity-60" />
      <RangoliDots className="absolute top-24 -right-28 -z-10 hidden size-[24rem] text-saffron/10 md:block" />

      {/* Big call to action */}
      <div className="container-x pt-24 md:pt-32">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="eyebrow text-ember">{t("ctaEyebrow")}</p>
            <SplitReveal
              as="p"
              className="mt-6 text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.98] font-extrabold tracking-tight text-ivory hi:leading-[1.2]"
            >
              {t("ctaTitle")}
            </SplitReveal>
            <p className="mt-6 max-w-xl text-lg text-sand/80">{t("ctaText")}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <MagneticButton>
              <Button href="/donate" variant="donate" size="lg">
                {tc("donateNow")}
              </Button>
            </MagneticButton>
            {wa && (
              <Button href={wa} variant="ghost" size="lg" icon={<WhatsAppIcon className="size-5" />}>
                {tc("whatsappUs")}
              </Button>
            )}
          </div>
        </div>

        <hr className="hairline-light my-16 border-t md:my-20" />

        {/* Link columns */}
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <Link href="/" className="inline-block">
              <Logo locale={locale} tone="light" />
            </Link>
            <Disclaimer tone="dark" />
            {socials.length > 0 && (
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-sand/60 uppercase hi:tracking-normal">
                  {t("social")}
                </p>
                <ul className="mt-3 flex gap-2">
                  {socials.map(({ href, label, Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${label} ${tc("newTab")}`}
                        className="grid size-11 place-items-center rounded-full border border-ivory/15 hover:border-ember hover:text-ember"
                      >
                        <Icon className="size-4" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <nav aria-label={t("explore")} className="lg:col-span-2">
            <p className="text-sm font-bold text-ivory">{t("explore")}</p>
            <ul className="mt-4 space-y-2.5 text-[0.95rem]">
              {mainNav
                .filter((i) => i.key !== "seva")
                .map((item) => (
                  <li key={item.key}>
                    <Link href={item.href} className="hover:text-ember">
                      {tn(item.key)}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>

          <nav aria-label={t("seva")} className="lg:col-span-2">
            <p className="text-sm font-bold text-ivory">{t("seva")}</p>
            <ul className="mt-4 space-y-2.5 text-[0.95rem]">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="hover:text-ember">
                    {tx(s.title, locale)}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/donate" className="font-semibold text-ember hover:text-ivory">
                  {tc("donate")}
                </Link>
              </li>
            </ul>
            <p className="mt-8 text-sm font-bold text-ivory">{t("policies")}</p>
            <ul className="mt-4 space-y-2.5 text-[0.95rem]">
              {legalNav.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className="hover:text-ember">
                    {tn(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="text-sm font-bold text-ivory">{t("contact")}</p>
            <dl className="mt-4 space-y-4 text-[0.95rem]">
              <div>
                <dt className="text-xs text-sand/60">{t("runBy")}</dt>
                <dd className="font-semibold text-ivory">
                  {hasOwnerName ? tx(site.owner.name, locale) : <SetupHint label="name" />}
                </dd>
              </div>
              <div className="flex items-start gap-2">
                <dt className="mt-1 shrink-0 text-ember">
                  <MapPin aria-hidden="true" className="size-4" />
                  <span className="sr-only">{t("city")}</span>
                </dt>
                <dd>{site.owner.city.en ? tx(site.owner.city, locale) : <SetupHint label="city" />}</dd>
              </div>
              <div className="flex items-start gap-2">
                <dt className="mt-1 shrink-0 text-ember">
                  <Phone aria-hidden="true" className="size-4" />
                  <span className="sr-only">{t("phone")}</span>
                </dt>
                <dd>
                  {tel ? (
                    <a href={tel} className="tabular-nums hover:text-ember">
                      {site.owner.phoneDisplay || site.owner.phoneDigits}
                    </a>
                  ) : (
                    <SetupHint label="phone" />
                  )}
                </dd>
              </div>
              {site.owner.email && (
                <div className="flex items-start gap-2">
                  <dt className="mt-1 shrink-0 text-ember">
                    <Mail aria-hidden="true" className="size-4" />
                    <span className="sr-only">{t("email")}</span>
                  </dt>
                  <dd>
                    <a href={`mailto:${site.owner.email}`} className="break-all hover:text-ember">
                      {site.owner.email}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-ivory/10 py-8 text-sm text-sand/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {t("rights", { year })} · {t("madeWith")}
          </p>
          <LanguageSwitch tone="light" />
        </div>
      </div>

      <FooterGiant />
      {/* Room for the mobile donate bar. */}
      <div className="h-20 md:hidden" aria-hidden="true" />
    </footer>
  );
}
