import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { hasPhone, site } from "@/data/site";
import { ContactForm } from "@/components/forms/ContactForm";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { RangoliDots } from "@/components/ui/Motifs";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SetupHint } from "@/components/ui/SetupHint";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { isDev, telUrl, tx, whatsappUrl } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/contact", page: "contact" });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "contactPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const tf = await getTranslations({ locale, namespace: "floating" });
  const tel = telUrl();
  const wa = whatsappUrl(tf("whatsappText"));

  const cards = [
    {
      key: "phone",
      label: t("phone"),
      Icon: Phone,
      value: site.owner.phoneDisplay,
      href: tel,
      missing: !hasPhone,
    },
    {
      key: "whatsapp",
      label: t("whatsapp"),
      Icon: WhatsAppIcon,
      value: tc("whatsappUs"),
      href: wa,
      missing: !hasPhone,
      external: true,
    },
    {
      key: "email",
      label: t("email"),
      Icon: Mail,
      value: site.owner.email,
      href: site.owner.email ? `mailto:${site.owner.email}` : null,
      missing: !site.owner.email,
    },
    {
      key: "city",
      label: t("city"),
      Icon: MapPin,
      value: site.owner.city.en ? tx(site.owner.city, locale) : "",
      href: null,
      missing: !site.owner.city.en,
    },
  ].filter((card) => !card.missing || isDev);

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("contact") }]}
        art="ann"
        compact
      />

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x">
          <Reveal stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(({ key, label, Icon, value, href, missing, external }) => (
              <div key={key} className="rounded-[24px] border border-ink/10 bg-ivory p-6 shadow-warm">
                <span className="grid size-12 place-items-center rounded-2xl bg-sand text-maroon">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-6 text-sm font-semibold text-ink-soft">{label}</p>
                {missing ? (
                  <SetupHint label={key} className="mt-1" />
                ) : href ? (
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="mt-1 block text-lg font-extrabold break-words text-ink hover:text-maroon"
                  >
                    {value}
                  </a>
                ) : (
                  <p className="mt-1 text-lg font-extrabold text-ink">{value}</p>
                )}
              </div>
            ))}
          </Reveal>

          <div className="mt-20 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading eyebrow={t("formEyebrow")} title={t("formTitle")} />
              {wa && (
                <Button
                  href={wa}
                  variant="leaf"
                  size="lg"
                  className="mt-8"
                  icon={<WhatsAppIcon className="size-5" />}
                >
                  {tc("whatsappUs")}
                </Button>
              )}
              <Disclaimer className="mt-8" />
            </div>
            <div className="rounded-[32px] bg-ivory p-6 shadow-warm-lg sm:p-10 lg:col-span-7 lg:col-start-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ivory pb-24">
        <div className="container-x">
          <h2 className="eyebrow text-saffron-deep">{t("mapTitle")}</h2>
          <div className="relative mt-6 overflow-hidden rounded-[32px] border border-ink/10 bg-sand">
            {site.mapEmbedUrl ? (
              <iframe
                src={site.mapEmbedUrl}
                title={t("mapTitle")}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block aspect-[16/7] min-h-80 w-full border-0"
              />
            ) : (
              <div className="relative grid aspect-[16/7] min-h-80 place-items-center overflow-hidden">
                <RangoliDots className="absolute size-[36rem] text-saffron/20" />
                <div className="relative text-center">
                  <MapPin aria-hidden="true" className="mx-auto size-10 text-maroon" />
                  <p className="mt-3 text-lg font-semibold text-ink-soft">{t("mapPlaceholder")}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <DonateCTA />
    </>
  );
}
