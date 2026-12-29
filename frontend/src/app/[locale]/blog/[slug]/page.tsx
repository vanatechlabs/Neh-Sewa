import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { MagazineShelf } from "@/components/blog/MagazineShelf";
import { headingId, RichText } from "@/components/blog/RichText";
import { PhotoAir } from "@/components/services/PhotoAir";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageBanner } from "@/components/ui/PageBanner";
import { ReadingProgress } from "@/components/ui/ReadingProgress";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShareButtons } from "@/components/ui/ShareButtons";
import { getContent } from "@/lib/content";
import { initLocale } from "@/lib/locale";
import { plainText } from "@/lib/richText";
import { absoluteUrl, localizedPath, ORGANIZATION_ID, pageMetadata } from "@/lib/seo";
import { formatDate, pad2, tx } from "@/lib/utils";

/** Smaller section titles, same as the About page. */
const TITLE = "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]";

export async function generateStaticParams() {
  const { blog } = await getContent();
  return routing.locales.flatMap((locale) => blog.map((post) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const { blog } = await getContent();
  const post = blog.find((p) => p.slug === slug);
  if (!post) return {};
  return pageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: tx(post.title, locale),
    description: tx(post.excerpt, locale),
    type: "article",
    publishedTime: post.date,
    image: post.cover.src,
  });
}

export default async function BlogPostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const locale = await initLocale(params);
  const { slug } = await params;
  const { blog: blogs } = await getContent();
  const post = blogs.find((p) => p.slug === slug);
  if (!post) notFound();

  const t = await getTranslations({ locale, namespace: "blogPage" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const tl = await getTranslations({ locale, namespace: "legal" });
  const title = tx(post.title, locale);
  const url = absoluteUrl(localizedPath(locale, `/blog/${post.slug}`));
  const doc = post.doc[locale === "hi" ? "hi" : "en"];
  const parts = (doc.content ?? []).flatMap((node, i) =>
    node.type === "heading" && node.attrs?.level !== 3 ? [{ id: headingId(i), title: plainText(node) }] : [],
  );
  const more = blogs.filter((p) => p.slug !== post.slug).slice(0, 2);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: tx(post.excerpt, locale),
    datePublished: post.date,
    inLanguage: locale === "hi" ? "hi-IN" : "en-IN",
    ...(post.cover.src ? { image: [absoluteUrl(post.cover.src)] } : {}),
    author: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntityOfPage: url,
  };

  return (
    <>
      <ReadingProgress targetId="article" />
      <PageBanner
        eyebrow={tx(post.category, locale)}
        title={title}
        intro={tx(post.excerpt, locale)}
        crumbs={[{ label: tn("blog"), href: "/blog" }, { label: title }]}
        media={{ ...post.cover, alt: { en: "", hi: "" } }}
        effect={
          <PhotoAir
            kind={post.cover.art === "vastra" ? "mist" : "dust"}
            className={post.cover.art === "vastra" ? "inset-x-0 top-0 h-[54%] w-full" : "inset-0 size-full"}
          />
        }
        compact
      >
        <p className="mt-8 flex flex-wrap items-center gap-3 text-sm font-semibold text-sand/85">
          <span>{t("by", { author: tx(post.author, locale) })}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.date}>
            {formatDate(post.date, locale, { day: "numeric", month: "long", year: "numeric" })}
          </time>
          <span aria-hidden="true">·</span>
          <span>{tc("minRead", { minutes: post.readMinutes })}</span>
        </p>
      </PageBanner>

      <article id="article" className="bg-ivory py-12 md:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <aside className="order-2 lg:order-1 lg:col-span-3">
            <div className="space-y-8 lg:sticky lg:top-28">
              {parts.length > 1 && (
                <nav aria-label={tl("contents")} className="hidden lg:block">
                  <p className="text-sm font-bold text-ink">{tl("contents")}</p>
                  <ol className="mt-4 space-y-2 border-l border-ink/10">
                    {parts.map((part, i) => (
                      <li key={part.id}>
                        <a
                          href={`#${part.id}`}
                          className="-ml-px flex gap-3 border-l-2 border-transparent py-1 pl-4 text-ink-soft transition-colors hover:border-saffron hover:text-ink"
                        >
                          <span className="text-saffron-deep tabular-nums">{pad2(i + 1)}</span>
                          {part.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
              <ShareButtons url={url} title={title} />
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 font-bold text-maroon hover:underline"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                {t("backToBlog")}
              </Link>
            </div>
          </aside>
          <div className="order-1 lg:order-2 lg:col-span-7 lg:col-start-5">
            <RichText doc={doc} />
          </div>
        </div>
        <JsonLd data={articleLd} />
      </article>

      {more.length > 0 && (
        <section className="overflow-hidden border-t border-ink/10 bg-ivory py-12 md:py-16">
          <div className="container-x grid gap-7 lg:grid-cols-12 lg:gap-10">
            <SectionHeading
              className="lg:col-span-4"
              eyebrow={tn("blog")}
              title={t("more")}
              titleClassName={TITLE}
            />
            <div className="lg:col-span-8 md:[&>ul]:grid-cols-2">
              <MagazineShelf
                readMore={tc("readMore")}
                issues={more.map((p) => ({
                  href: `/blog/${p.slug}`,
                  title: tx(p.title, locale),
                  excerpt: tx(p.excerpt, locale),
                  category: tx(p.category, locale),
                  date: p.date,
                  dateLabel: formatDate(p.date, locale),
                  minutes: tc("minRead", { minutes: p.readMinutes }),
                  cover: p.cover,
                }))}
              />
            </div>
          </div>
        </section>
      )}

      <DonateCTA compact />
    </>
  );
}
