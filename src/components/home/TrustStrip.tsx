import { Camera, HandHeart, ReceiptText, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";

const items = [
  { key: "private", Icon: HandHeart },
  { key: "accounts", Icon: ReceiptText },
  { key: "proof", Icon: Camera },
  { key: "upi", Icon: Smartphone },
] as const;

/** Four honest reasons to trust Neh Sewa, right under the hero. */
export function TrustStrip() {
  const t = useTranslations("trust");
  return (
    <section aria-label={t("label")} className="relative border-b border-ink/10 bg-ivory">
      <div className="container-x">
        <Reveal stagger className="grid sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4 lg:gap-x-8">
          {items.map(({ key, Icon }, i) => (
            <div
              key={key}
              className="group flex gap-4 border-t border-ink/10 py-7 first:border-t-0 lg:border-t-0 lg:border-l lg:py-10 lg:pl-8 lg:first:border-l-0 lg:first:pl-0 sm:[&:nth-child(2)]:border-t-0"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sand text-maroon transition-colors duration-500 group-hover:bg-maroon group-hover:text-ivory">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="flex items-baseline gap-2 text-base font-extrabold text-ink">
                  <span className="text-xs font-bold text-saffron-deep tabular-nums">0{i + 1}</span>
                  {t(`${key}.title`)}
                </p>
                <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">{t(`${key}.text`)}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
