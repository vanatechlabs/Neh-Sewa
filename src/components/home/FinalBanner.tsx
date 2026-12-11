import { useTranslations } from "next-intl";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RangoliDots } from "@/components/ui/Motifs";

/** Full-bleed parallax banner with the last call to give. */
export function FinalBanner() {
  const t = useTranslations("finalBanner");
  return (
    <section className="relative isolate flex min-h-[92svh] items-center overflow-hidden bg-night text-ivory">
      <Parallax className="absolute inset-0 -z-20" speed={0.4}>
        <Artwork
          media={{ art: "night", alt: { en: "Diyas glowing in the dark", hi: "अँधेरे में जलते दीये" } }}
          className="h-full w-full bg-night"
          sizes="100vw"
          hideChip
        />
      </Parallax>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(23_16_11/0.35),rgb(23_16_11/0.85)_75%)]" />
      <RangoliDots className="absolute top-1/2 left-1/2 -z-10 size-[min(90vw,52rem)] -translate-x-1/2 -translate-y-1/2 text-saffron/15" />

      <div className="container-x py-28 text-center">
        <div className="flex justify-center">
          <span
            data-yarn-knot=""
            aria-hidden="true"
            className="size-2.5 rounded-full bg-saffron ring-4 ring-saffron/25"
          />
        </div>
        <p className="eyebrow mx-auto mt-4 items-center text-ember">{t("eyebrow")}</p>
        <SplitReveal
          as="h2"
          className="mx-auto mt-8 max-w-5xl text-[clamp(2.5rem,7vw,6.5rem)] leading-[1] font-extrabold tracking-tight text-balance hi:leading-[1.2]"
        >
          {t("title")}
        </SplitReveal>
        <Reveal delay={0.2}>
          <p className="mx-auto mt-7 max-w-xl text-lg text-sand/85 md:text-xl">{t("text")}</p>
        </Reveal>
        <Reveal delay={0.3} className="mt-10 flex flex-wrap justify-center gap-3">
          <MagneticButton strength={0.4}>
            <Button href="/donate" variant="donate" size="lg">
              {t("cta")}
            </Button>
          </MagneticButton>
          <Button href="/volunteer" variant="ghost" size="lg">
            {t("secondary")}
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
