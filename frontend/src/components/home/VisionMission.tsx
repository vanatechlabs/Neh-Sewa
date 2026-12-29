import Image, { type StaticImageData } from "next/image";
import { useTranslations } from "next-intl";
import hallPhoto from "@/assets/image/home-hall.webp";
import servingPhoto from "@/assets/image/home-serving.webp";
import { SectionHeader } from "@/components/home/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";

const blocks: { key: "vision" | "mission"; photo: StaticImageData }[] = [
  { key: "vision", photo: hallPhoto },
  { key: "mission", photo: servingPhoto },
];

/** The vision and the mission, each beside a photo. */
export function VisionMission({ number = "08" }: { number?: string }) {
  const t = useTranslations("vision");

  return (
    <section className="relative isolate z-[6] bg-ivory py-9 md:py-11">
      <div className="container-x">
        <SectionHeader number={number} eyebrow={t("eyebrow")} title={t("title")} />
        <Reveal stagger className="mt-6 grid gap-4 md:grid-cols-2">
          {blocks.map(({ key, photo }) => (
            <article
              key={key}
              className="group flex flex-col rounded-2xl border border-ink/[0.07] bg-white p-3 shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)]"
            >
              <div className="relative aspect-[2/1] overflow-hidden rounded-xl">
                <Image
                  src={photo}
                  alt={t(`${key}Alt`)}
                  fill
                  sizes="(min-width: 768px) 46vw, 92vw"
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                />
              </div>
              <div className="px-2 pt-4 pb-2">
                <h3 className="text-[0.78rem] font-bold tracking-[0.16em] text-saffron-deep uppercase hi:text-base hi:tracking-normal">
                  {t(`${key}Label`)}
                </h3>
                <p className="mt-1.5 font-serif text-[clamp(1.15rem,1.7vw,1.4rem)] leading-snug font-medium text-pretty text-[#3b150b] hi:leading-relaxed">
                  {t(key)}
                </p>
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
