import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { DiyaGlow, WovenPattern } from "@/components/ui/Motifs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

/** Closing call to action used at the bottom of every inner page. */
export function DonateCTA({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("cta");
  return (
    <section className="relative isolate overflow-hidden bg-maroon text-ivory">
      <WovenPattern id="cta-weave" className="-z-10 text-ivory/[0.05]" />
      <DiyaGlow className="-top-48 -right-40 -z-10 size-[44rem]" />
      <div
        className={cn(
          "container-x grid items-end gap-10 py-24 md:py-32 lg:grid-cols-12",
          compact && "gap-6 py-12 md:py-14",
        )}
      >
        <SectionHeading
          className="lg:col-span-8"
          eyebrow={t("eyebrow")}
          title={t("title")}
          text={t("text")}
          tone="dark"
          titleClassName={
            compact ? "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]" : undefined
          }
        />
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          <Button href="/donate" variant="donate" size="lg">
            {t("donate")}
          </Button>
          <Button href="/volunteer" variant="ghost" size="lg">
            {t("volunteer")}
          </Button>
        </div>
      </div>
    </section>
  );
}
