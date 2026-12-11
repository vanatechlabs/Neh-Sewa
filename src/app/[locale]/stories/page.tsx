import type { Metadata } from "next";
import { Video } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { demoHelpers, helpers } from "@/data/helpers";
import { StoriesGrid } from "@/components/media/StoriesGrid";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { PageBanner } from "@/components/ui/PageBanner";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { withDemo } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/stories">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/stories", page: "stories" });
}

export default async function StoriesPage({ params }: PageProps<"/[locale]/stories">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "storiesPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const items = withDemo(helpers, demoHelpers);

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("stories") }]}
        art="night"
      />
      <section className="bg-night py-16 text-ivory md:py-24">
        <div className="container-x">
          {items.length > 0 ? (
            <StoriesGrid items={items} />
          ) : (
            <div className="grid place-items-center rounded-[28px] border border-dashed border-ivory/20 py-24 text-center">
              <Video aria-hidden="true" className="size-10 text-sand/60" />
              <p className="mt-4 max-w-sm text-lg text-sand/80">{t("empty")}</p>
            </div>
          )}
        </div>
      </section>
      <DonateCTA />
    </>
  );
}
