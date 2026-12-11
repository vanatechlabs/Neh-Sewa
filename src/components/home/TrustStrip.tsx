import { Camera, Database, HandHeart, ShieldCheck, Smartphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

type Key = "private" | "accounts" | "proof" | "upi";

const items: { key: Key; Icon: LucideIcon }[] = [
  { key: "private", Icon: HandHeart },
  { key: "accounts", Icon: Database },
  { key: "proof", Icon: Camera },
  { key: "upi", Icon: Smartphone },
];

/** A hairline ring with a faint drop shadow, for the cards and the notice bar. */
const ring = "shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(27_31_35/0.15)]";

/** Five-petal lotus: outlined for the small mark, softly filled for the large decoration. */
function Lotus({ className, soft = false }: { className?: string; soft?: boolean }) {
  const petal = "M50 6C61 24 62 52 50 74C38 52 39 24 50 6Z";
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true" className={className}>
      <g
        fill={soft ? "currentColor" : "none"}
        fillOpacity={soft ? 0.35 : undefined}
        stroke="currentColor"
        strokeWidth={soft ? 1 : 4}
        strokeLinejoin="round"
      >
        <path d={petal} transform="rotate(-68 50 74)" />
        <path d={petal} transform="rotate(68 50 74)" />
        <path d={petal} transform="rotate(-34 50 74)" />
        <path d={petal} transform="rotate(34 50 74)" />
        <path d={petal} />
      </g>
    </svg>
  );
}

/** Two soft, layered waves that fill the bottom of their box. */
function Waves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 900 100" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path d="M0 55C140 20 300 18 450 48S760 92 900 46V100H0Z" fill="currentColor" fillOpacity="0.55" />
      <path d="M0 78C180 50 330 52 480 72S780 96 900 70V100H0Z" fill="currentColor" />
    </svg>
  );
}

/** Four honest promises under the hero, with the mandatory disclaimer beneath them. */
export function TrustStrip() {
  const t = useTranslations("trust");
  const td = useTranslations("disclaimer");
  return (
    <section
      aria-labelledby="trust-title"
      className="relative isolate overflow-hidden border-b border-ink/10 bg-[linear-gradient(180deg,#fdf1e4_0%,var(--color-ivory)_70%)] py-10 md:py-12"
    >
      <Waves className="pointer-events-none absolute inset-x-0 top-28 -z-10 h-44 w-full text-saffron/[0.08]" />

      {/* Lotus and cupped hands with a heart, faded, top right (wide screens only). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-[5%] -z-10 hidden items-end xl:flex"
      >
        <Lotus soft className="h-36 w-48 text-saffron/50" />
        <div className="relative -ml-4">
          <svg
            viewBox="0 0 100 40"
            className="absolute -top-9 left-1/2 h-12 w-32 -translate-x-1/2 text-saffron/70"
          >
            <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M50 4v12M28 10l5 9M72 10l-5 9M10 24l8 5M90 24l-8 5" />
            </g>
          </svg>
          <HandHeart className="size-40 text-saffron/60" strokeWidth={1} />
        </div>
      </div>

      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center xl:mx-0 xl:ml-[6%]">
          <p className="flex items-center justify-center gap-3 text-base font-bold text-maroon-deep">
            <span aria-hidden="true" className="h-px w-10 bg-saffron-deep/40 sm:w-14" />
            <Lotus className="h-6 w-8 text-saffron" />
            {t("eyebrow")}
            <span aria-hidden="true" className="h-px w-10 bg-saffron-deep/40 sm:w-14" />
          </p>
          <h2
            id="trust-title"
            className="mt-3 text-title font-extrabold text-balance text-[#3b150b] md:text-[2.6rem] md:leading-[1.1]"
          >
            {t("titleStart")} <span className="text-saffron">{t("titleAccent")}</span>
          </h2>
          <p className="mt-3 text-lg text-pretty text-ink-soft">{t("subtitle")}</p>
        </div>

        <Reveal stagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {items.map(({ key, Icon }) => (
            <article
              key={key}
              className={cn(
                "group relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(180deg,rgb(255_255_255/0.9),rgb(255_250_243/0.75))] p-5 pb-14 transition-[translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(232_118_30/0.45),0_18px_36px_-22px_rgb(232_118_30/0.55)] md:p-6 md:pb-16",
                ring,
              )}
            >
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(145deg,#ffe1c2,#fff4e8)] text-[#df6a12] shadow-[inset_0_1px_0_rgb(255_255_255/0.85)] transition-transform duration-500 ease-spring group-hover:-rotate-6">
                  <Icon aria-hidden="true" className="size-7" strokeWidth={1.75} />
                </span>
                <h3 className="text-lg font-extrabold tracking-[-0.01em] text-[#3b150b]">
                  {t(`${key}.title`)}
                </h3>
              </div>
              <p className="mt-4 text-[0.98rem] leading-relaxed text-ink-soft">{t(`${key}.text`)}</p>
              <Waves className="absolute inset-x-0 bottom-0 -z-10 h-16 w-full text-saffron/[0.13]" />
            </article>
          ))}
        </Reveal>

        <div
          role="note"
          className={cn("mt-5 flex items-center gap-4 rounded-2xl bg-white/75 px-5 py-4", ring)}
        >
          <ShieldCheck aria-hidden="true" className="size-7 shrink-0 text-[#df6a12]" strokeWidth={1.75} />
          <span aria-hidden="true" className="h-8 w-px shrink-0 bg-saffron/50" />
          <p className="text-[0.95rem] leading-relaxed text-ink">{td("text")}</p>
        </div>
      </div>
    </section>
  );
}
