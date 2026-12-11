import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { blogs } from "@/data/blogs";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import { DonateCTA } from "@/components/ui/DonateCTA";
import { PageBanner } from "@/components/ui/PageBanner";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { formatDate, tx } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/blog", page: "blog" });
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const locale = await initLocale(params);
  const t = await getTranslations({ locale, namespace: "blogPage" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const [featured, ...rest] = blogs;

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        crumbs={[{ label: tn("blog") }]}
        art="warm"
        compact
      />

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x">
          {featured && (
            <Reveal>
              <Link
                href={`/blog/${featured.slug}`}
                data-cursor="view"
                className="group grid items-center gap-8 rounded-[32px] border border-ink/10 bg-ivory p-3 shadow-warm transition-shadow hover:shadow-warm-lg lg:grid-cols-12 lg:gap-12 lg:p-4"
              >
                <Artwork
                  media={featured.cover}
                  className="aspect-[16/10] rounded-[24px] lg:col-span-7"
                  imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  priority
                />
                <div className="p-4 lg:col-span-5 lg:p-6">
                  <p className="text-sm font-bold text-saffron-deep">{t("featured")}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-3 text-sm font-semibold text-ink-soft">
                    <span className="rounded-full bg-sand px-3 py-1 text-maroon">
                      {tx(featured.category, locale)}
                    </span>
                    <time dateTime={featured.date}>{formatDate(featured.date, locale)}</time>
                    <span aria-hidden="true">·</span>
                    {tc("minRead", { minutes: featured.readMinutes })}
                  </p>
                  <h2 className="mt-5 font-serif text-[clamp(1.9rem,3.4vw,3rem)] leading-tight font-medium text-ink group-hover:text-maroon">
                    {tx(featured.title, locale)}
                  </h2>
                  <p className="mt-4 text-lg text-ink-soft">{tx(featured.excerpt, locale)}</p>
                  <p className="mt-6 font-bold text-maroon underline decoration-saffron decoration-2 underline-offset-8">
                    {tc("readMore")}
                  </p>
                </div>
              </Link>
            </Reveal>
          )}

          <Reveal stagger className="mt-12 grid gap-8 md:grid-cols-2 lg:mt-16">
            {rest.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="group block" data-cursor="view">
                <Artwork
                  media={post.cover}
                  className="aspect-[16/10] rounded-[24px]"
                  imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
                  sizes="(min-width: 768px) 46vw, 100vw"
                />
                <p className="mt-5 flex flex-wrap items-center gap-3 text-sm font-semibold text-ink-soft">
                  <span className="rounded-full bg-sand px-3 py-1 text-maroon">
                    {tx(post.category, locale)}
                  </span>
                  <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
                  <span aria-hidden="true">·</span>
                  {tc("minRead", { minutes: post.readMinutes })}
                </p>
                <h2 className="mt-3 text-2xl leading-snug font-bold text-ink group-hover:text-maroon md:text-3xl">
                  {tx(post.title, locale)}
                </h2>
                <p className="mt-2 text-ink-soft">{tx(post.excerpt, locale)}</p>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      <DonateCTA />
    </>
  );
}
