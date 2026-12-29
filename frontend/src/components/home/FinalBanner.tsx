import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import diyasPhoto from "@/assets/image/home-diyas.webp";
import { photoCredits } from "@/data/photoCredits";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";

/** The last call to give, over a photo of diyas, with the credits for the home page photos. */
export function FinalBanner() {
  const t = useTranslations("finalBanner");
  return (
    <section className="relative isolate z-[6] overflow-hidden bg-night text-ivory">
      <Image src={diyasPhoto} alt="" fill sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-night/45 md:bg-transparent" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(23_16_11/0.88)_0%,rgb(23_16_11/0.7)_45%,rgb(23_16_11/0.25)_100%)]" />

      <div className="container-x pt-16 pb-5 md:pt-24">
        <Reveal className="max-w-xl">
          <p className="flex items-center gap-2.5 text-[0.78rem] font-bold tracking-[0.2em] text-ember uppercase hi:text-base hi:tracking-normal">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
            {t("eyebrow")}
            <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.15] font-medium tracking-tight text-balance hi:leading-[1.3]">
            {t("title")}
          </h2>
          <p className="mt-3 text-[0.98rem] leading-relaxed font-medium text-sand/90">{t("text")}</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link
              href="/donate"
              className="group inline-flex items-center gap-2 rounded-full bg-[#c9471a] px-5 py-2.5 text-[0.9rem] font-semibold text-ivory transition-colors duration-300 hover:bg-maroon"
            >
              {t("cta")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href="/volunteer"
              className="inline-flex items-center rounded-full border border-ivory/45 px-5 py-2.5 text-[0.9rem] font-semibold text-ivory transition-colors duration-300 hover:bg-ivory hover:text-ink"
            >
              {t("secondary")}
            </Link>
          </div>
        </Reveal>

        {/* The licences of these photos ask for the photographer's name. */}
        <details className="mt-14 text-[0.75rem] text-sand/80 md:mt-20">
          <summary className="w-fit cursor-pointer">{t("credits")}</summary>
          <p className="mt-2 max-w-3xl">{t("creditsNote")}</p>
          <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {photoCredits.map((credit) => (
              <li key={credit.page}>
                <a href={credit.page} target="_blank" rel="noopener noreferrer" className="underline">
                  {credit.title}
                </a>
                , {credit.author},{" "}
                {credit.licenseUrl ? (
                  <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">
                    {credit.license}
                  </a>
                ) : (
                  credit.license
                )}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
