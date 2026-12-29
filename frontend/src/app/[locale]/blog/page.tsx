import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import talkingPhoto from "@/assets/image/about3.webp";
import { MagazineShelf } from "@/components/blog/MagazineShelf";
import { TipNotes } from "@/components/blog/TipNotes";
import { PhotoAir } from "@/components/services/PhotoAir";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { RangoliDots } from "@/components/ui/Motifs";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getContent } from "@/lib/content";
import { initLocale } from "@/lib/locale";
import { plainText } from "@/lib/richText";
import { pageMetadata } from "@/lib/seo";
import { formatDate, tx } from "@/lib/utils";

/** Smaller section titles, same as the About page. */
const TITLE = "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/blog", page: "blog" });
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "blogPage" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const tn = await getTranslations({ locale, namespace: "nav" });

  const { blog: blogs } = await getContent();

  // The first tip box of each post, so this section follows the posts by itself.
  const tips = blogs.flatMap((post) => {
    const tip = post.doc[locale === "hi" ? "hi" : "en"].content?.find((node) => node.type === "tip");
    if (!tip) return [];
    return [
      {
        href: `/blog/${post.slug}`,
        title: tx(post.title, locale),
        text: plainText(tip),
        cover: { ...post.cover, alt: { en: "", hi: "" } },
      },
    ];
  });

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("blog") }]}
        media={{ src: talkingPhoto.src, art: "warm", alt: { en: "", hi: "" } }}
        imgClassName="object-[center_30%]"
        effect={<PhotoAir kind="dust" className="inset-0 size-full" />}
        compact
      />

      <section className="overflow-hidden bg-ivory py-12 md:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={t("shelfEyebrow")}
            title={t("shelfTitle")}
            number="01"
            titleClassName={TITLE}
            className="mb-7 md:mb-9"
          />
          <MagazineShelf
            newest={t("featured")}
            readMore={tc("readMore")}
            issues={blogs.map((post) => ({
              href: `/blog/${post.slug}`,
              title: tx(post.title, locale),
              excerpt: tx(post.excerpt, locale),
              category: tx(post.category, locale),
              date: post.date,
              dateLabel: formatDate(post.date, locale),
              minutes: tc("minRead", { minutes: post.readMinutes }),
              cover: post.cover,
            }))}
          />
        </div>
      </section>

      {/* One tip from each post */}
      {tips.length > 0 && (
        <section className="relative isolate overflow-hidden bg-night py-12 text-ivory md:py-16">
          <RangoliDots className="absolute -top-24 -right-24 -z-10 size-96 text-saffron/10" />
          <div className="container-x">
            <SectionHeading
              eyebrow={t("tipsEyebrow")}
              title={t("tipsTitle")}
              tone="dark"
              number="02"
              titleClassName={TITLE}
            />
            <TipNotes tips={tips.slice(0, 3)} />
          </div>
        </section>
      )}

      <DonateCTA compact />
    </>
  );
}
