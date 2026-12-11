import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { itemsForCause } from "@/data/donations";
import { getService, services } from "@/data/services";
import { Reveal } from "@/components/motion/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { ItemIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { cn, formatINR, pad2, toneClasses, tx, whatsappUrl } from "@/lib/utils";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => services.map((s) => ({ locale, slug: s.slug })));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({
    locale,
    path: `/services/${slug}`,
    title: tx(service.title, locale),
    description: tx(service.intro, locale),
  });
}

export default async function ServiceDetailPage({ params }: PageProps<"/[locale]/services/[slug]">) {
  const locale = await initLocale(params);
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const t = await getTranslations({ locale, namespace: "serviceDetail" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const name = tx(service.title, locale);
  const items = itemsForCause(service.cause);
  const tone = toneClasses[service.tone];
  const others = services.filter((s) => s.slug !== service.slug);
  const wa = whatsappUrl(`${name}: ${t("boxWhatsapp")}`);

  return (
    <>
      <PageBanner
        eyebrow={tx(service.short, locale)}
        title={name}
        intro={tx(service.intro, locale)}
        crumbs={[{ label: tn("seva"), href: "/services" }, { label: name }]}
        media={service.media}
      />

      <section className="bg-ivory py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="space-y-24 lg:col-span-7">
            {/* Problem */}
            <div>
              <SectionHeading
                eyebrow={t("problem")}
                title={tx(service.problem, locale)}
                number="01"
                titleClassName="text-title"
              />
            </div>

            {/* Approach */}
            <div>
              <SectionHeading eyebrow={t("approach")} title={name} number="02" titleClassName="sr-only" />
              <Reveal stagger className="mt-8 space-y-4">
                {service.approach.map((step, i) => (
                  <div
                    key={i}
                    className="flex gap-5 rounded-[22px] border border-ink/10 bg-ivory p-6 shadow-warm"
                  >
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-full font-extrabold tabular-nums",
                        tone.bg,
                        tone.text,
                      )}
                    >
                      {pad2(i + 1)}
                    </span>
                    <p className="self-center text-lg text-ink">{tx(step, locale)}</p>
                  </div>
                ))}
              </Reveal>
            </div>

            {/* Where money goes */}
            <div>
              <SectionHeading
                eyebrow={t("moneyGoes")}
                title={t("moneyGoes")}
                number="03"
                titleClassName="sr-only"
              />
              <Reveal stagger className="mt-8 grid gap-3 sm:grid-cols-2">
                {service.moneyGoes.map((line, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-2xl bg-sand/70 p-5">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-leaf" />
                    <p className="font-semibold text-ink">{tx(line, locale)}</p>
                  </div>
                ))}
              </Reveal>
            </div>

            {/* Price list */}
            <div>
              <SectionHeading
                eyebrow={t("priceList")}
                title={t("priceList")}
                number="04"
                titleClassName="sr-only"
              />
              <Reveal className="mt-8 overflow-hidden rounded-[22px] border border-ink/10">
                <table className="w-full text-left">
                  <caption className="sr-only">{t("priceList")}</caption>
                  <thead className="bg-sand/70 text-sm text-ink-soft">
                    <tr>
                      <th scope="col" className="px-5 py-3 font-bold">
                        {t("item")}
                      </th>
                      <th scope="col" className="px-5 py-3 text-right font-bold">
                        {t("price")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {items.map((item) => (
                      <tr key={item.id}>
                        <th scope="row" className="px-5 py-4 font-semibold text-ink">
                          <span className="inline-flex items-center gap-3">
                            <ItemIcon name={item.icon} className="size-5 text-saffron-deep" />
                            {tx(item.name, locale)}
                          </span>
                        </th>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <span className="font-extrabold text-ink tabular-nums">
                            {formatINR(item.price, locale)}
                          </span>{" "}
                          <span className="text-sm text-ink-soft">{tx(item.unit, locale)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Reveal>
              <p className="mt-3 text-sm text-ink-soft">{t("priceNote")}</p>
            </div>

            {/* Photos */}
            <div>
              <SectionHeading
                eyebrow={t("photos")}
                title={t("photos")}
                number="05"
                titleClassName="sr-only"
              />
              <Reveal stagger className="mt-8 grid grid-cols-2 gap-3 md:gap-4">
                {service.photos.map((photo, i) => (
                  <Artwork
                    key={i}
                    media={photo}
                    className={cn("rounded-[20px]", i === 0 ? "col-span-2 aspect-[16/9]" : "aspect-square")}
                    sizes="(min-width: 1024px) 40vw, 100vw"
                  />
                ))}
              </Reveal>
            </div>

            {/* FAQ */}
            <div>
              <SectionHeading eyebrow={t("faq")} title={t("faq")} number="06" titleClassName="sr-only" />
              <div className="mt-6">
                <Accordion
                  items={service.faqs.map((faq, i) => ({
                    id: `faq-${i}`,
                    title: tx(faq.q, locale),
                    content: tx(faq.a, locale),
                  }))}
                />
              </div>
            </div>
          </div>

          {/* Sticky donate box */}
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="sticky top-28 space-y-4">
              <div
                className={cn(
                  "relative overflow-hidden rounded-[28px] p-8 shadow-warm-lg",
                  tone.bg,
                  tone.text,
                )}
              >
                <p className="text-sm font-bold">{tx(service.short, locale)}</p>
                <h2 className="mt-3 text-3xl font-extrabold">{t("boxTitle", { name })}</h2>
                <p className="mt-3">{t("boxText")}</p>
                <ul className="mt-6 space-y-2">
                  {items.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/donate?cause=${service.cause}&item=${item.id}&qty=1`}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-night/12 px-4 py-3 font-semibold transition-colors hover:bg-night/20"
                      >
                        <span className="inline-flex items-center gap-2">
                          <ItemIcon name={item.icon} className="size-4" />
                          {tx(item.name, locale)}
                        </span>
                        <span className="tabular-nums">{formatINR(item.price, locale)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Button
                  href={`/donate?cause=${service.cause}`}
                  variant={service.tone === "saffron" ? "primary" : "light"}
                  size="lg"
                  className="mt-6 w-full"
                  arrow
                >
                  {t("boxCta", { name })}
                </Button>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 py-2 text-sm font-bold underline-offset-4 hover:underline"
                  >
                    <WhatsAppIcon className="size-4" />
                    {t("boxWhatsapp")}
                  </a>
                )}
              </div>
              <Disclaimer />
            </div>
          </aside>
        </div>
      </section>

      {/* Other seva */}
      <section className="border-t border-ink/10 bg-ivory py-16 md:py-24">
        <div className="container-x">
          <p className="eyebrow text-saffron-deep">{t("otherSeva")}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {others.map((other) => (
              <Link
                key={other.slug}
                href={`/services/${other.slug}`}
                className="group grid grid-cols-[7rem_1fr_auto] items-center gap-5 rounded-[24px] border border-ink/10 p-3 pr-6 transition-shadow hover:shadow-warm"
              >
                <Artwork media={other.media} className="aspect-square rounded-[18px]" sizes="7rem" hideChip />
                <span>
                  <span className="block text-2xl font-extrabold text-ink">{tx(other.title, locale)}</span>
                  <span className="mt-1 block text-ink-soft">{tx(other.short, locale)}</span>
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-6 text-maroon transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <DonateCTA />
    </>
  );
}
