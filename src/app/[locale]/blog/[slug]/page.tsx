import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { blogs, getPost } from "@/data/blogs";
import { MagazineShelf } from "@/components/blog/MagazineShelf";
import { LightUpText } from "@/components/motion/LightUpText";
import { PhotoAir } from "@/components/services/PhotoAir";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageBanner } from "@/components/ui/PageBanner";
import { ReadingProgress } from "@/components/ui/ReadingProgress";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShareButtons } from "@/components/ui/ShareButtons";
import type { BlogBlock } from "@/types";
import { initLocale } from "@/lib/locale";
import { absoluteUrl, localizedPath, pageMetadata } from "@/lib/seo";
import { formatDate, pad2, tx } from "@/lib/utils";

/** Smaller section titles, same as the About page. */
const TITLE = "mt-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] hi:leading-[1.3]";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => blogs.map((post) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return pageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: tx(post.title, locale),
    description: tx(post.excerpt, locale),
    type: "article",
    publishedTime: post.date,
  });
}

/** Anchor for the heading at this position in the post. */
const headingId = (index: number) => `part-${index}`;

function Block({ block, index, locale }: { block: BlogBlock; index: number; locale: string }) {
  switch (block.type) {
    case "h2":
      return (
        <h2
          id={headingId(index)}
          className="scroll-mt-32 font-serif text-[clamp(1.6rem,2.6vw,2.15rem)]! font-medium! text-balance"
        >
          {tx(block.text, locale)}
        </h2>
      );
    case "ul":
      return (
        <ul>
          {block.items.map((item, i) => (
            <li key={i}>{tx(item, locale)}</li>
          ))}
        </ul>
      );
    case "quote":
      return (
        <blockquote className="border-l-4 border-saffron pl-6 font-serif text-[1.6rem] leading-snug font-medium text-maroon hi:leading-[1.5]">
          <LightUpText>{tx(block.text, locale)}</LightUpText>
        </blockquote>
      );
    case "tip":
      return (
        <aside className="flex gap-4 rounded-[20px] bg-sand/70 p-6">
          <Lightbulb aria-hidden="true" className="mt-1 size-5 shrink-0 text-saffron-deep" />
          <p className="m-0">{tx(block.text, locale)}</p>
        </aside>
      );
    default:
      return <p>{tx(block.text, locale)}</p>;
  }
}

export default async function BlogPostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const locale = await initLocale(params);
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const t = await getTranslations({ locale, namespace: "blogPage" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const tl = await getTranslations({ locale, namespace: "legal" });
  const title = tx(post.title, locale);
  const url = absoluteUrl(localizedPath(locale, `/blog/${post.slug}`));
  const parts = post.body.flatMap((block, i) =>
    block.type === "h2" ? [{ id: headingId(i), title: tx(block.text, locale) }] : [],
  );
  const more = blogs.filter((p) => p.slug !== post.slug).slice(0, 2);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: tx(post.excerpt, locale),
    datePublished: post.date,
    inLanguage: locale === "hi" ? "hi-IN" : "en-IN",
    author: { "@type": "Person", name: tx(post.author, locale) },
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
            <div className="prose-neh">
              {post.body.map((block, i) => (
                <Block key={i} index={i} block={block} locale={locale} />
              ))}
            </div>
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
