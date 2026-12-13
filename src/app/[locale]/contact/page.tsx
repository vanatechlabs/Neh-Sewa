import type { Metadata } from "next";
import {
  BellRing,
  Camera,
  Clock,
  HandHeart,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ReceiptText,
  ShieldCheck,
  Siren,
  Star,
  Truck,
  WalletCards,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import heroPhoto from "@/assets/image/kapdadaan.webp";
import lotusArt from "@/assets/iconsbg/lotus.png";
import { site } from "@/data/site";
import { ContactForm } from "@/components/forms/ContactForm";
import { UpdatesSignup } from "@/components/contact/UpdatesSignup";
import { Reveal } from "@/components/motion/Reveal";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { RangoliDots } from "@/components/ui/Motifs";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { cn, telUrl, tx, whatsappUrl } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/contact", page: "contact" });
}

/** Hairline ring + faint drop: the form card shadow used on the Arogya contact page. */
const ring = "shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(27_31_35/0.15)]";
const iconCircle =
  "grid size-10 shrink-0 place-items-center rounded-full bg-[#fbe9dc] text-[#c9471a] xl:size-11";

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "contactPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const tf = await getTranslations({ locale, namespace: "floating" });
  const tel = telUrl();
  const wa = whatsappUrl(tf("whatsappText"));
  const place = tx(site.owner.city, locale) || t("india");

  const info: { key: string; Icon: LucideIcon; title: string; lines: { text: string; href?: string }[] }[] = [
    { key: "area", Icon: MapPin, title: t("areaTitle"), lines: [{ text: t("areaText", { place }) }] },
    site.owner.email
      ? {
          key: "email",
          Icon: Mail,
          title: t("emailTitle"),
          lines: [{ text: site.owner.email, href: `mailto:${site.owner.email}` }],
        }
      : {
          key: "email",
          Icon: Mail,
          title: t("writeTitle"),
          lines: [{ text: t("writeText"), href: "#contact-form" }],
        },
    {
      key: "call",
      Icon: Phone,
      title: t("callTitle"),
      lines: [{ text: site.owner.phoneDisplay, href: tel ?? undefined }],
    },
    { key: "reply", Icon: Clock, title: t("replyTitle"), lines: [{ text: t("replyText") }] },
  ];

  const reasons: { key: "general" | "donation" | "volunteer" | "report" | "bulk"; Icon: LucideIcon }[] = [
    { key: "general", Icon: MessageCircle },
    { key: "donation", Icon: WalletCards },
    { key: "volunteer", Icon: HandHeart },
    { key: "report", Icon: Siren },
    { key: "bulk", Icon: Package },
  ];

  const strip: { key: "direct" | "bills" | "photos" | "private"; Icon: LucideIcon }[] = [
    { key: "direct", Icon: Truck },
    { key: "bills", Icon: ReceiptText },
    { key: "photos", Icon: Camera },
    { key: "private", Icon: ShieldCheck },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#2b1710] text-ivory">
        <div className="absolute inset-y-0 right-0 -z-10 w-full md:w-[62%]">
          <Image
            src={heroPhoto}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 62vw, 100vw"
            className="[mask-image:linear-gradient(90deg,transparent,black_38%)] object-cover object-right md:[mask-image:linear-gradient(90deg,transparent,black_32%)]"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(43_23_16/0.92)_0%,rgb(43_23_16/0.6)_45%,rgb(43_23_16/0.1)_100%)] md:bg-[linear-gradient(90deg,rgb(43_23_16/0.95)_0%,rgb(43_23_16/0.7)_38%,transparent_70%)]" />
        <RangoliDots className="absolute -bottom-24 -left-24 -z-10 size-80 text-saffron/15" />

        <div className="container-x pt-32 pb-24 md:pt-36 md:pb-28">
          <Breadcrumb items={[{ label: tn("contact") }]} tone="dark" />
          <p className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-saffron/60 bg-saffron/15 px-3 py-1 text-[0.72rem] font-bold tracking-[0.12em] text-ember uppercase hi:text-[0.85rem] hi:tracking-normal">
            <Star aria-hidden="true" className="size-3.5 fill-current" />
            {t("eyebrow")}
          </p>
          <h1 className="mt-4 font-serif text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.05] font-medium tracking-tight text-balance">
            {t("titleA")}
            <br />
            {t("titleB")}
          </h1>
          <p className="mt-4 max-w-xl text-[1.05rem] leading-snug font-semibold text-ivory md:text-lg">
            {t("lead")}
          </p>
          <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-sand/85">{t("intro")}</p>
        </div>
      </section>

      {/* Contact info cards, overlapping the hero */}
      <section className="relative z-10 -mt-14 bg-transparent">
        <Reveal stagger className="container-x grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {info.map(({ key, Icon, title, lines }) => (
            <div
              key={key}
              className="flex items-start gap-3 rounded-2xl border border-ink/[0.06] bg-white px-4 py-4 shadow-lg shadow-ink/10 xl:px-5"
            >
              <span className={iconCircle}>
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <h2 className="text-[0.95rem] font-semibold text-[#2b1710]">{title}</h2>
                {lines.map((line) =>
                  line.href ? (
                    <a
                      key={line.text}
                      href={line.href}
                      className="mt-0.5 block text-[0.82rem] leading-snug break-words text-ink-soft hover:text-[#c9471a]"
                    >
                      {line.text}
                    </a>
                  ) : (
                    <p key={line.text} className="mt-0.5 text-[0.82rem] leading-snug text-ink-soft">
                      {line.text}
                    </p>
                  ),
                )}
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Form + why contact us */}
      <section className="bg-[#fbf7f1] pt-10 pb-8 md:pt-12">
        <div className="container-x grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
          <div
            id="contact-form"
            className={cn("scroll-mt-28 rounded-2xl bg-white px-6 py-5 md:px-8 md:pt-6 md:pb-7", ring)}
          >
            <h2 className="mb-5 font-serif text-[clamp(1.5rem,2.4vw,1.9rem)] font-medium tracking-tight text-[#2b1710]">
              {t("formTitle")}
            </h2>
            <ContactForm />
          </div>

          <aside className="relative isolate overflow-hidden rounded-2xl border border-saffron/25 bg-[linear-gradient(160deg,#fffaf3,#fbefe0)] px-6 py-5 md:px-7 md:pt-6">
            <Image
              src={lotusArt}
              alt=""
              sizes="160px"
              className="pointer-events-none absolute -top-2 -right-6 -z-10 h-auto w-40 opacity-25"
            />
            <h2 className="font-serif text-[1.45rem] font-medium tracking-tight text-[#2b1710]">
              {t("whyTitle")}
            </h2>
            <ul className="mt-4 space-y-4">
              {reasons.map(({ key, Icon }) => (
                <li key={key} className="flex gap-3">
                  <span className={iconCircle}>
                    <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
                  </span>
                  <div>
                    <p className="text-[0.95rem] font-semibold text-[#2b1710]">{t(`why.${key}.title`)}</p>
                    <p className="text-[0.82rem] leading-snug text-ink-soft">{t(`why.${key}.text`)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Disclaimer className="mt-5 p-3 text-[0.78rem]" />
          </aside>
        </div>
      </section>

      {/* Map + updates */}
      <section className="bg-[#fbf7f1] pb-10 md:pb-12">
        <div className="container-x grid gap-6 lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-[minmax(0,1fr)_33rem]">
          <div className={cn("relative flex min-h-[250px] overflow-hidden rounded-2xl bg-[#f3ead9]", ring)}>
            {site.mapEmbedUrl ? (
              <iframe
                src={site.mapEmbedUrl}
                title={t("mapCardTitle")}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
              />
            ) : (
              <div aria-hidden="true" className="absolute inset-0">
                <div className="absolute inset-0 [background-image:linear-gradient(rgb(201_71_26/0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(201_71_26/0.08)_1px,transparent_1px)] [background-size:36px_36px]" />
                <RangoliDots className="absolute top-1/2 left-[60%] size-[26rem] -translate-x-1/2 -translate-y-1/2 text-saffron/25" />
                <span className="absolute top-1/2 left-[62%] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#c9471a] text-ivory shadow-lg">
                  <MapPin className="size-6" />
                </span>
              </div>
            )}
            <div className="relative z-10 m-4 flex w-[250px] flex-col justify-center self-center rounded-xl border border-ink/[0.06] bg-white px-5 py-4 shadow-md">
              <h2 className="text-lg font-semibold text-[#2b1710]">{t("mapCardTitle")}</h2>
              <p className="mt-1.5 mb-4 text-[0.85rem] leading-relaxed text-ink-soft">
                {t("mapCardText", { place })}
              </p>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-2 rounded-lg border border-ink/15 px-3.5 py-2 text-[0.82rem] font-semibold text-ink transition-colors hover:border-[#1f8f4e] hover:text-[#1f8f4e]"
                >
                  <WhatsAppIcon className="size-4 text-[#1f8f4e]" />
                  {t("chat")}
                </a>
              )}
            </div>
          </div>

          <div className="relative flex flex-col justify-center overflow-hidden rounded-2xl bg-[#2b1710] p-7 text-ivory">
            <RangoliDots className="absolute -top-16 -right-16 size-56 text-saffron/15" />
            <div className="relative flex items-start gap-5">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(145deg,#f7a552,#d9661a)] text-ivory shadow-[0_10px_24px_-12px_rgb(232_118_30/0.9)]">
                <BellRing aria-hidden="true" className="size-8" strokeWidth={1.75} />
              </span>
              <div>
                <h2 className="text-2xl font-bold">{t("updatesTitle")}</h2>
                <p className="mt-1.5 max-w-xs text-[0.9rem] leading-relaxed text-ivory/80">
                  {t("updatesText")}
                </p>
              </div>
            </div>
            <div className="relative">
              <UpdatesSignup />
            </div>
          </div>
        </div>
      </section>

      {/* Promise strip */}
      <section className="border-t border-ink/[0.08] bg-[#fbf3e8]">
        <ul className="container-x grid grid-cols-2 gap-y-3 py-4 lg:grid-cols-4">
          {strip.map(({ key, Icon }, i) => (
            <li
              key={key}
              className={cn(
                "flex items-center justify-center gap-2.5 text-[0.9rem] font-semibold text-[#2b1710] md:text-[0.95rem]",
                i > 0 && "lg:border-l lg:border-ink/10",
              )}
            >
              <Icon aria-hidden="true" className="size-5 text-[#c9471a]" strokeWidth={1.75} />
              {t(`strip.${key}`)}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
