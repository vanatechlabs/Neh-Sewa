import type { Metadata } from "next";
import { ImageOff, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { demoGallery, galleryItems } from "@/data/gallery";
import { Masonry } from "@/components/gallery/Masonry";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { PageBanner } from "@/components/ui/PageBanner";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { withDemo } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/gallery">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/gallery", page: "gallery" });
}

export default async function GalleryPage({ params }: PageProps<"/[locale]/gallery">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "galleryPage" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const items = withDemo(galleryItems, demoGallery);

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("gallery") }]}
        art="vastra"
      />

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x">
          <p className="mb-10 inline-flex items-start gap-2 rounded-2xl bg-sand/70 px-4 py-3 text-sm text-ink-soft">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-leaf" />
            {t("consent")}
          </p>
          {items.length > 0 ? (
            <Masonry items={items} />
          ) : (
            <div className="grid place-items-center rounded-[28px] border border-dashed border-ink/20 py-24 text-center">
              <ImageOff aria-hidden="true" className="size-10 text-ink-soft" />
              <p className="mt-4 max-w-sm text-lg text-ink-soft">{t("empty")}</p>
            </div>
          )}
        </div>
      </section>

      <DonateCTA />
    </>
  );
}
