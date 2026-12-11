import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { blogs } from "@/data/blogs";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatDate, tx } from "@/lib/utils";

/** One large and two small articles. */
export function BlogPreview({ number = "10" }: { number?: string }) {
  const t = useTranslations("blogPreview");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [main, ...rest] = blogs;
  if (!main) return null;

  return (
    <section className="relative bg-ivory py-24 md:py-36">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading number={number} eyebrow={t("eyebrow")} title={t("title")} />
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 font-bold text-ink hover:text-maroon"
          >
            <span className="underline decoration-saffron decoration-2 underline-offset-8">{t("cta")}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        <div className="mt-14 grid gap-8 md:mt-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <Link href={`/blog/${main.slug}`} className="group block" data-cursor="view">
              <Artwork
                media={main.cover}
                className="aspect-[16/10] w-full rounded-[26px]"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
                sizes="(min-width: 1024px) 56vw, 100vw"
              />
              <p className="mt-6 flex flex-wrap items-center gap-3 text-sm font-semibold text-ink-soft">
                <span className="rounded-full bg-sand px-3 py-1 text-maroon">
                  {tx(main.category, locale)}
                </span>
                <time dateTime={main.date}>{formatDate(main.date, locale)}</time>
                <span aria-hidden="true">·</span>
                <span>{tc("minRead", { minutes: main.readMinutes })}</span>
              </p>
              <h3 className="mt-4 font-serif text-[clamp(1.75rem,3vw,2.6rem)] leading-tight font-medium text-ink group-hover:text-maroon">
                {tx(main.title, locale)}
              </h3>
              <p className="mt-3 max-w-2xl text-lg text-ink-soft">{tx(main.excerpt, locale)}</p>
            </Link>
          </Reveal>

          <Reveal stagger className="flex flex-col gap-8 lg:col-span-5">
            {rest.slice(0, 2).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group grid grid-cols-[38%_1fr] gap-5"
                data-cursor="view"
              >
                <Artwork
                  media={post.cover}
                  className="aspect-[4/5] w-full rounded-[20px]"
                  imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
                  sizes="(min-width: 1024px) 16vw, 38vw"
                />
                <div className="flex flex-col justify-center">
                  <p className="text-sm font-semibold text-ink-soft">
                    <span className="text-maroon">{tx(post.category, locale)}</span> ·{" "}
                    {tc("minRead", { minutes: post.readMinutes })}
                  </p>
                  <h3 className="mt-2 text-xl leading-snug font-bold text-ink group-hover:text-maroon md:text-2xl">
                    {tx(post.title, locale)}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-ink-soft">{tx(post.excerpt, locale)}</p>
                </div>
              </Link>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
