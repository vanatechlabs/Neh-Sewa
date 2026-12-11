import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { DiyaGlow, WovenPattern } from "@/components/ui/Motifs";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Closing call to action used at the bottom of every inner page. */
export function DonateCTA() {
  const t = useTranslations("cta");
  return (
    <section className="relative isolate overflow-hidden bg-maroon text-ivory">
      <WovenPattern id="cta-weave" className="-z-10 text-ivory/[0.05]" />
      <DiyaGlow className="-top-48 -right-40 -z-10 size-[44rem]" />
      <div className="container-x grid items-end gap-10 py-24 md:py-32 lg:grid-cols-12">
        <SectionHeading
          className="lg:col-span-8"
          eyebrow={t("eyebrow")}
          title={t("title")}
          text={t("text")}
          tone="dark"
        />
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          <MagneticButton>
            <Button href="/donate" variant="donate" size="lg">
              {t("donate")}
            </Button>
          </MagneticButton>
          <Button href="/volunteer" variant="ghost" size="lg">
            {t("volunteer")}
          </Button>
        </div>
      </div>
    </section>
  );
}
