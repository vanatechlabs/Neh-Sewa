import { ArrowUpRight, Camera, HandHeart, ReceiptText, Smartphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

type Key = "private" | "accounts" | "proof" | "upi";

/** Each promise has its own colour: the icon tile, the soft glow and the hover line. */
const items: { key: Key; Icon: LucideIcon; tile: string; glow: string; line: string }[] = [
  {
    key: "private",
    Icon: HandHeart,
    tile: "bg-[linear-gradient(145deg,#a8432a,#6e2414)] text-ivory",
    glow: "bg-maroon/15",
    line: "bg-maroon",
  },
  {
    key: "accounts",
    Icon: ReceiptText,
    tile: "bg-[linear-gradient(145deg,#f5a04f,#cf6116)] text-night",
    glow: "bg-saffron/20",
    line: "bg-saffron",
  },
  {
    key: "proof",
    Icon: Camera,
    tile: "bg-[linear-gradient(145deg,#5a9c51,#2f5f2b)] text-ivory",
    glow: "bg-leaf/15",
    line: "bg-leaf",
  },
  {
    key: "upi",
    Icon: Smartphone,
    tile: "bg-[linear-gradient(145deg,#3b2a1e,#17100b)] text-ember",
    glow: "bg-ink/10",
    line: "bg-ink",
  },
];

/** Four honest promises, right under the hero, as cards that lift on hover. */
export function TrustStrip() {
  const t = useTranslations("trust");
  return (
    <section
      aria-labelledby="trust-title"
      className="relative overflow-hidden border-b border-ink/10 bg-[linear-gradient(180deg,#f6ecdd_0%,var(--color-ivory)_55%)] py-14 md:py-20"
    >
      {/* soft warm light in the top corner */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-saffron/10 blur-3xl"
      />

      <div className="container-x relative">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-maroon/[0.07] px-3 py-1 text-[0.75rem] font-semibold text-maroon ring-1 ring-maroon/15">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
              {t("eyebrow")}
            </p>
            <h2
              id="trust-title"
              className="mt-4 text-title font-extrabold text-balance text-ink md:text-[2.4rem] md:leading-[1.1]"
            >
              {t("title")}
            </h2>
          </div>
          <Link
            href="/hisaab"
            className="group inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/60 px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
          >
            {t("cta")}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        <Reveal stagger className="mt-10 grid gap-4 sm:grid-cols-2 md:mt-12 lg:grid-cols-4 lg:gap-5">
          {items.map(({ key, Icon, tile, glow, line }, i) => (
            <article
              key={key}
              className="group relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(180deg,#fffdf9_0%,#fbf3e7_100%)] p-6 shadow-[0_1px_2px_rgb(43_30_21/0.05),0_22px_44px_-28px_rgb(140_47_27/0.35)] ring-1 ring-ink/[0.07] transition-[translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-[0_2px_4px_rgb(43_30_21/0.05),0_34px_60px_-30px_rgb(140_47_27/0.45)] md:p-7"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -top-20 -right-20 -z-10 size-52 rounded-full blur-2xl transition-transform duration-700 ease-out-expo group-hover:scale-125",
                  glow,
                )}
              />
              <span
                aria-hidden="true"
                className="absolute right-5 -bottom-4 -z-10 text-[6.5rem] leading-none font-extrabold tracking-tighter text-ink/[0.045] tabular-nums transition-colors duration-500 select-none group-hover:text-ink/[0.08]"
              >
                0{i + 1}
              </span>

              <span
                className={cn(
                  "grid size-14 place-items-center rounded-2xl shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_10px_20px_-10px_rgb(23_16_11/0.55)] transition-transform duration-500 ease-spring group-hover:-rotate-6",
                  tile,
                )}
              >
                <Icon aria-hidden="true" className="size-6" />
              </span>

              <h3 className="mt-7 text-xl font-extrabold tracking-[-0.01em] text-ink">{t(`${key}.title`)}</h3>
              <p className="mt-2 max-w-[22rem] text-[0.98rem] leading-relaxed text-ink-soft">
                {t(`${key}.text`)}
              </p>

              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-7 bottom-0 h-1 origin-left scale-x-0 rounded-t-full transition-transform duration-500 ease-out-expo group-hover:scale-x-100",
                  line,
                )}
              />
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
