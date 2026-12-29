import { useLocale, useTranslations } from "next-intl";
import type { LegalDoc as LegalDocData } from "@/data/legal";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { PageBanner } from "@/components/ui/PageBanner";
import { formatDate, pad2, tx } from "@/lib/utils";

interface LegalDocProps {
  doc: LegalDocData;
  title: string;
  description: string;
}

/** Clean reading layout for Privacy, Terms and Refund. */
export function LegalDoc({ doc, title, description }: LegalDocProps) {
  const t = useTranslations("legal");
  const locale = useLocale();

  return (
    <>
      <PageBanner
        eyebrow={t("updated", {
          date: formatDate(doc.updated, locale, { day: "numeric", month: "long", year: "numeric" }),
        })}
        title={title}
        intro={description}
        crumbs={[{ label: title }]}
        art="night"
        compact
      />
      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <nav aria-label={t("contents")} className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <p className="text-sm font-bold text-ink">{t("contents")}</p>
              <ol className="mt-4 space-y-2 border-l border-ink/10">
                {doc.sections.map((section, i) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="-ml-px flex gap-3 border-l-2 border-transparent py-1 pl-4 text-ink-soft transition-colors hover:border-saffron hover:text-ink"
                    >
                      <span className="text-saffron-deep tabular-nums">{pad2(i + 1)}</span>
                      {tx(section.title, locale)}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          <div className="lg:col-span-8 lg:col-start-5">
            <div className="prose-neh">
              {doc.sections.map((section, i) => (
                <section key={section.id} id={section.id} className="scroll-mt-32">
                  <h2 className="!mt-0 flex items-baseline gap-4">
                    <span className="text-base font-bold text-saffron-deep tabular-nums">{pad2(i + 1)}</span>
                    {tx(section.title, locale)}
                  </h2>
                  {section.body.map((para, j) => (
                    <p key={j} className="mt-4">
                      {tx(para, locale)}
                    </p>
                  ))}
                  {i < doc.sections.length - 1 && <hr className="my-12 border-ink/10" />}
                </section>
              ))}
            </div>
            <Disclaimer indiaOnly className="mt-14" />
          </div>
        </div>
      </section>
    </>
  );
}
