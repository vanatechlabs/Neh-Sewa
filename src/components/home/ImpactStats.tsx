import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { demoHisaab, hisaabEntries, summarise } from "@/data/hisaab";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { DiyaGlow } from "@/components/ui/Motifs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { withDemo } from "@/lib/utils";

/**
 * Counters calculated ONLY from the Hisaab entries. With no real entries the
 * section is hidden in production (and shows labelled demo data while developing).
 */
export function ImpactStats({ number = "03" }: { number?: string }) {
  const t = useTranslations("impact");
  const entries = withDemo(hisaabEntries, demoHisaab);
  if (entries.length === 0) return null;

  const isDemo = hisaabEntries.length === 0;
  const s = summarise(entries);
  const stats = [
    { key: "meals", value: s.impact.meals },
    { key: "blankets", value: s.impact.blankets },
    { key: "clothes", value: s.impact.clothes },
    { key: "cowDays", value: s.impact.cowDays },
  ] as const;
  const visible = stats.filter((stat) => stat.value > 0);

  return (
    <section className="relative isolate overflow-hidden bg-night py-24 text-ivory md:py-32">
      <DiyaGlow className="top-0 right-0 -z-10 size-[36rem] translate-x-1/3 -translate-y-1/3" />
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading
            number={number}
            eyebrow={t("eyebrow")}
            title={t("title")}
            text={t("text")}
            tone="dark"
          />
          {isDemo && <DemoBadge />}
        </div>

        <Reveal
          stagger
          className="mt-16 grid gap-px overflow-hidden rounded-[28px] bg-ivory/10 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((stat) => (
            <div key={stat.key} className="bg-night p-8 md:p-10">
              <Counter
                value={stat.value}
                className="block text-[clamp(3rem,6vw,5rem)] leading-none font-extrabold tracking-tight text-ember"
              />
              <p className="mt-4 text-sand/80">{t(stat.key)}</p>
            </div>
          ))}
          <div className="bg-night p-8 md:p-10">
            <Counter
              value={s.spent}
              format="currency"
              className="block text-[clamp(2.5rem,5vw,4.25rem)] leading-none font-extrabold tracking-tight text-ivory"
            />
            <p className="mt-4 text-sand/80">{t("spent")}</p>
          </div>
          <div className="bg-night p-8 md:p-10">
            <Counter
              value={s.drives}
              className="block text-[clamp(2.5rem,5vw,4.25rem)] leading-none font-extrabold tracking-tight text-ivory"
            />
            <p className="mt-4 text-sand/80">{t("drives")}</p>
          </div>
        </Reveal>

        <Reveal className="mt-10">
          <Link
            href="/hisaab"
            className="group inline-flex items-center gap-2 font-bold text-ember hover:text-ivory"
          >
            {t("seeHisaab")}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
