import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { blogs, getPost } from "@/data/blogs";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageBanner } from "@/components/ui/PageBanner";
import { ReadingProgress } from "@/components/ui/ReadingProgress";
import { ShareButtons } from "@/components/ui/ShareButtons";
import type { BlogBlock } from "@/types";
import { initLocale } from "@/lib/locale";
import { absoluteUrl, localizedPath, pageMetadata } from "@/lib/seo";
import { formatDate, tx } from "@/lib/utils";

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

function Block({ block, locale }: { block: BlogBlock; locale: string }) {
  switch (block.type) {
    case "h2":
      return <h2>{tx(block.text, locale)}</h2>;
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
        <blockquote className="border-l-4 border-saffron pl-6 text-[1.5rem] leading-snug font-extrabold text-maroon">
          {tx(block.text, locale)}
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
  const title = tx(post.title, locale);
  const url = absoluteUrl(localizedPath(locale, `/blog/${post.slug}`));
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
        media={post.cover}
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

      <article id="article" className="bg-ivory py-16 md:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <aside className="order-2 lg:order-1 lg:col-span-3">
            <div className="space-y-8 lg:sticky lg:top-28">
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
            <Reveal>
              <Artwork
                media={post.cover}
                className="mb-12 aspect-[16/9] rounded-[26px]"
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
            </Reveal>
            <div className="prose-neh">
              {post.body.map((block, i) => (
                <Block key={i} block={block} locale={locale} />
              ))}
            </div>
          </div>
        </div>
        <JsonLd data={articleLd} />
      </article>

      {more.length > 0 && (
        <section className="border-t border-ink/10 bg-ivory py-16 md:py-24">
          <div className="container-x">
            <p className="eyebrow text-saffron-deep">{t("more")}</p>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {more.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="group grid grid-cols-[40%_1fr] items-center gap-5"
                  data-cursor="view"
                >
                  <Artwork media={p.cover} className="aspect-[4/3] rounded-[20px]" sizes="20vw" hideChip />
                  <span>
                    <span className="block text-sm font-semibold text-maroon">{tx(p.category, locale)}</span>
                    <span className="mt-1 block text-xl leading-snug font-extrabold text-ink group-hover:text-maroon">
                      {tx(p.title, locale)}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <DonateCTA />
    </>
  );
}
