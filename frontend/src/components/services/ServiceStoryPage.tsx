import { ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { itemsForCause } from "@/data/donations";
import { services } from "@/data/services";
import { getContent } from "@/lib/content";
import { Link } from "@/i18n/navigation";
import { LightUpText } from "@/components/motion/LightUpText";
import { PhotoReveal } from "@/components/motion/PhotoReveal";
import { Reveal } from "@/components/motion/Reveal";
import { PhotoAir } from "@/components/services/PhotoAir";
import { serviceStories } from "@/components/services/stories";
import { StepStory } from "@/components/services/StepStory";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { ItemIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Locale, Service } from "@/types";
import { cn, formatINR, tx, whatsappUrl } from "@/lib/utils";

const TITLE = "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]";

/** One sewa: why it is needed, how it is done, what each thing costs. Photos come from `stories.ts`. */
export async function ServiceStoryPage({ service, locale }: { service: Service; locale: Locale }) {
  const story = serviceStories[service.slug];
  const t = await getTranslations({ locale, namespace: "serviceDetail" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const name = tx(service.title, locale);
  const items = itemsForCause(service.cause);
  // Three cards stand side by side; any other number reads better as wide cards, two in a row.
  const upright = items.length === 3;
  const others = services.filter((s) => s.slug !== service.slug);
  const wa = whatsappUrl(`${name}: ${t("boxWhatsapp")}`);
  // Only real drive photos are shown here; the row stays hidden until some are added.
  const drivePhotos = (await getContent()).gallery
    .filter((g) => !g.demo && g.cause === service.cause && g.type === "image")
    .slice(0, 4);

  return (
    <>
      <PageBanner
        eyebrow={tx(service.short, locale)}
        title={name}
        intro={tx(service.intro, locale)}
        crumbs={[{ label: tn("seva"), href: "/services" }, { label: name }]}
        media={{ src: story.hero.src, art: service.media.art, alt: { en: "", hi: "" } }}
        imgClassName={story.heroFocus}
        clear={story.clearHero}
        effect={<PhotoAir kind={story.air.kind} className={story.air.className} />}
      />

      {/* The need */}
      <section className="bg-ivory py-12 md:py-16">
        <div className="container-x grid items-center gap-8 md:grid-cols-2 lg:gap-14">
          <div>
            <SectionHeading
              eyebrow={t("problem")}
              title={t("problem")}
              number="01"
              titleClassName="sr-only"
            />
            <LightUpText className="mt-4 font-serif text-[clamp(1.35rem,2.4vw,2.1rem)] leading-snug font-medium text-pretty text-ink hi:leading-[1.5]">
              {tx(service.problem, locale)}
            </LightUpText>
          </div>
          <PhotoReveal
            src={story.need.photo}
            alt={tx(story.need.alt, locale)}
            imgClassName={story.need.focus}
            sizes="(min-width: 768px) 48vw, 100vw"
            className="aspect-[16/10] rounded-2xl"
          />
        </div>
      </section>

      {/* How we do it */}
      <section className="bg-night py-12 text-ivory md:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={name}
            title={t("approach")}
            number="02"
            tone="dark"
            titleClassName={TITLE}
          />
          <div className="mt-7 md:mt-9">
            <StepStory
              steps={service.approach.map((step, i) => {
                const { photo, alt, focus } = story.steps[i % story.steps.length];
                return { text: tx(step, locale), photo, alt: tx(alt, locale), focus };
              })}
            />
          </div>
        </div>
      </section>

      {/* Prices and where the money goes */}
      <section className="bg-ivory py-12 md:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={t("priceList")}
            title={t("boxTitle", { name })}
            number="03"
            titleClassName={TITLE}
          />
          <div className="mt-7 grid gap-6 md:mt-9 lg:grid-cols-12 lg:gap-8">
            <ul
              className={cn(
                "grid gap-3 md:gap-4 lg:col-span-8",
                upright ? "sm:grid-cols-3" : "sm:grid-cols-2",
              )}
            >
              {items.map((item, i) => {
                const picture = story.items[item.id];
                const frame = cn("w-2/5 shrink-0", upright && "sm:aspect-[4/3] sm:w-full");
                return (
                  <li key={item.id}>
                    <Link
                      href={`/donate?cause=${service.cause}&item=${item.id}&qty=1`}
                      className={cn(
                        "group flex h-full min-h-40 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-warm transition-[translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-warm-lg",
                        upright && "sm:flex-col",
                      )}
                    >
                      {picture ? (
                        <PhotoReveal
                          src={picture.photo}
                          alt=""
                          delay={i * 0.15}
                          sizes="(min-width: 640px) 30vw, 40vw"
                          className={frame}
                          imgClassName={`transition-transform duration-1000 ease-out-expo group-hover:scale-110 ${picture.focus ?? ""}`}
                        />
                      ) : (
                        <span className={cn("grid place-items-center bg-sand text-maroon", frame)}>
                          <ItemIcon
                            name={item.icon}
                            className="size-12 transition-transform duration-700 ease-out-expo group-hover:scale-110"
                          />
                        </span>
                      )}
                      <span className="flex flex-1 flex-col p-4">
                        <span className="font-serif text-lg leading-tight font-medium text-ink md:text-xl">
                          {tx(item.name, locale)}
                        </span>
                        {item.blurb && (
                          <span className="mt-1 text-sm leading-snug text-ink-soft">
                            {tx(item.blurb, locale)}
                          </span>
                        )}
                        <span className="mt-auto flex items-end justify-between gap-2 pt-3">
                          <span>
                            <span className="block text-2xl leading-none font-bold text-maroon tabular-nums">
                              {formatINR(item.price, locale)}
                            </span>
                            <span className="mt-1 block text-xs text-ink-soft">{tx(item.unit, locale)}</span>
                          </span>
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-saffron text-night transition-transform duration-500 ease-out-expo group-hover:rotate-45">
                            <ArrowUpRight aria-hidden="true" className="size-4" />
                          </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col rounded-2xl bg-sand/70 p-5 md:p-6 lg:col-span-4">
              <h3 className="font-serif text-xl font-medium text-ink">{t("moneyGoes")}</h3>
              <Reveal stagger={0.12} y={16} className="mt-3 divide-y divide-ink/10">
                {service.moneyGoes.map((line, i) => (
                  <p key={i} className="flex items-center gap-3 py-2 text-[0.95rem] text-ink">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-leaf text-ivory">
                      <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                    </span>
                    {tx(line, locale)}
                  </p>
                ))}
              </Reveal>
              <div className="mt-auto pt-4">
                <Button href={`/donate?cause=${service.cause}`} variant="primary" className="w-full" arrow>
                  {t("boxCta", { name })}
                </Button>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex w-full items-center justify-center gap-2 py-2 text-sm font-bold text-ink underline-offset-4 hover:underline"
                  >
                    <WhatsAppIcon className="size-4" />
                    {t("boxWhatsapp")}
                  </a>
                )}
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-ink-soft">{t("priceNote")}</p>

          {drivePhotos.length > 0 && (
            <div className="mt-10">
              <h3 className="font-serif text-xl font-medium text-ink">{t("photos")}</h3>
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                {drivePhotos.map((photo, i) => (
                  <PhotoReveal
                    key={photo.id}
                    src={photo.src}
                    alt={tx(photo.alt, locale)}
                    delay={i * 0.1}
                    sizes="(min-width: 768px) 24vw, 48vw"
                    className="aspect-[4/3] rounded-2xl"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Questions and the other two sewa */}
      <section className="border-t border-ink/10 bg-ivory py-12 md:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow={name} title={t("faq")} number="04" titleClassName={TITLE} />
            <Accordion
              compact
              className="mt-6"
              items={service.faqs.map((faq, i) => ({
                id: `faq-${i}`,
                title: tx(faq.q, locale),
                content: tx(faq.a, locale),
              }))}
            />
            <Disclaimer className="mt-4" />
          </div>
          <div className="lg:col-span-5">
            <p className="eyebrow text-saffron-deep">{t("otherSeva")}</p>
            <Reveal stagger={0.12} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {others.map((other) => {
                const photo = serviceStories[other.slug].hero;
                return (
                  <Link
                    key={other.slug}
                    href={`/services/${other.slug}`}
                    className="group relative isolate flex min-h-40 flex-col justify-end overflow-hidden rounded-2xl bg-night p-5 text-ivory"
                  >
                    <Image
                      src={photo}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 40vw, (min-width: 640px) 48vw, 100vw"
                      className="-z-20 object-cover transition-transform duration-1000 ease-out-expo motion-safe:group-hover:scale-110"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(23_16_11/0.15),rgb(23_16_11/0.9))]"
                    />
                    <span className="flex items-center justify-between gap-3 font-serif text-2xl font-medium">
                      {tx(other.title, locale)}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-5 shrink-0 text-ember transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                    <span className="mt-0.5 text-sm text-sand/90">{tx(other.short, locale)}</span>
                  </Link>
                );
              })}
            </Reveal>
          </div>
        </div>
      </section>

      <DonateCTA compact />
    </>
  );
}
