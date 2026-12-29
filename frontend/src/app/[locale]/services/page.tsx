import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { itemsForCause } from "@/data/donations";
import { services } from "@/data/services";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { ItemIcon } from "@/components/ui/Icons";
import { PageBanner } from "@/components/ui/PageBanner";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { cn, formatINR, pad2, toneClasses, tx } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/services">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/services", page: "services" });
}

export default async function ServicesPage({ params }: PageProps<"/[locale]/services">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "servicesPage" });
  const ts = await getTranslations({ locale, namespace: "services" });
  const tn = await getTranslations({ locale, namespace: "nav" });

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("seva") }]}
        art="ann"
      />

      <section className="bg-ivory py-24 md:py-36">
        <div className="container-x space-y-28 md:space-y-40">
          {services.map((service, i) => {
            const items = itemsForCause(service.cause);
            const from = Math.min(...items.map((item) => item.price));
            const flip = i % 2 === 1;
            const tone = toneClasses[service.tone];
            return (
              <article key={service.slug} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                <div className={cn("lg:col-span-6", flip && "lg:order-2 lg:col-start-7")}>
                  <Parallax className="aspect-[5/4] w-full rounded-[30px] shadow-warm-lg" speed={0.18}>
                    <Artwork
                      media={service.media}
                      className="h-full w-full"
                      sizes="(min-width: 1024px) 48vw, 100vw"
                    />
                  </Parallax>
                </div>
                <div className={cn("lg:col-span-5", flip ? "lg:order-1" : "lg:col-start-8")}>
                  <p className="flex items-center gap-3 text-sm font-bold text-ink-soft">
                    <span className={cn("size-2.5 rounded-full", tone.bg)} aria-hidden="true" />
                    <span className="tabular-nums">{pad2(i + 1)}</span>
                    <span aria-hidden="true" className="h-px w-10 bg-ink/20" />
                    {t("itemsFrom", { price: formatINR(from, locale) })}
                  </p>
                  <SplitReveal
                    as="h2"
                    className="mt-5 font-serif text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.98] font-medium tracking-tight text-ink hi:leading-[1.2]"
                  >
                    {tx(service.title, locale)}
                  </SplitReveal>
                  <Reveal delay={0.1}>
                    <p className="mt-5 text-xl font-semibold text-maroon">{tx(service.short, locale)}</p>
                    <p className="mt-4 text-lg text-ink-soft">{tx(service.intro, locale)}</p>
                    <ul className="mt-7 flex flex-wrap gap-2">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="inline-flex items-center gap-2 rounded-full border border-ink/12 px-3.5 py-2 text-sm font-semibold text-ink"
                        >
                          <ItemIcon name={item.icon} className="size-4 text-saffron-deep" />
                          {tx(item.name, locale)}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-9 flex flex-wrap gap-3">
                      <Button href={`/services/${service.slug}`} size="lg" arrow>
                        {t("details")}
                      </Button>
                      <Button href={`/donate?cause=${service.cause}`} variant="outline" size="lg">
                        {ts("donateTo", { name: tx(service.title, locale) })}
                      </Button>
                    </div>
                  </Reveal>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <DonateCTA />
    </>
  );
}
