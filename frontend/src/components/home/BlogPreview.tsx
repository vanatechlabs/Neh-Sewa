import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SectionHeader } from "@/components/home/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Artwork } from "@/components/ui/Artwork";
import type { BlogPost } from "@/types";
import { cn, formatDate, tx } from "@/lib/utils";

function PostCard({ post, big }: { post: BlogPost; big: boolean }) {
  const tc = useTranslations("common");
  const locale = useLocale();
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        "group flex h-full gap-4 rounded-2xl border border-ink/[0.07] bg-white p-3 shadow-[0_2px_5px_-1px_rgb(50_50_93/0.25),0_1px_3px_-1px_rgb(0_0_0/0.3)]",
        big && "flex-col gap-0",
      )}
    >
      <Artwork
        media={post.cover}
        className={cn(
          "shrink-0 rounded-xl",
          big ? "aspect-[2/1] w-full lg:aspect-auto lg:min-h-56 lg:flex-1" : "min-h-36 w-[36%] self-stretch",
        )}
        imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
        sizes={big ? "(min-width: 1024px) 50vw, 92vw" : "(min-width: 1024px) 16vw, 34vw"}
        hideChip
      />
      <div className={cn("flex min-w-0 flex-col", big ? "px-1 pt-3.5 pb-1" : "justify-center py-1 pr-1")}>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] font-medium text-ink-soft">
          <span className="rounded-full bg-sand/70 px-2 py-0.5 font-semibold text-saffron-deep">
            {tx(post.category, locale)}
          </span>
          {big && <time dateTime={post.date}>{formatDate(post.date, locale)}</time>}
          <span>{tc("minRead", { minutes: post.readMinutes })}</span>
        </p>
        <h3
          className={cn(
            "mt-2 font-serif leading-tight font-medium tracking-tight text-[#3b150b] transition-colors group-hover:text-[#c9471a] hi:leading-snug",
            big ? "text-[clamp(1.25rem,2vw,1.6rem)]" : "text-[1.15rem]",
          )}
        >
          {tx(post.title, locale)}
        </h3>
        <p className="mt-1.5 line-clamp-3 text-[0.84rem] leading-snug text-ink-soft">
          {tx(post.excerpt, locale)}
        </p>
      </div>
    </Link>
  );
}

/** One large and two small articles. */
export function BlogPreview({ number = "10", posts }: { number?: string; posts: BlogPost[] }) {
  const t = useTranslations("blogPreview");
  const [main, ...rest] = posts;
  if (!main) return null;

  return (
    <section className="relative isolate z-[6] bg-ivory py-9 md:py-11">
      <div className="container-x">
        <SectionHeader
          number={number}
          eyebrow={t("eyebrow")}
          title={t("title")}
          cta={{ href: "/blog", label: t("cta") }}
        />
        <div className={cn("mt-6 grid gap-4", rest.length > 0 && "lg:grid-cols-2")}>
          <Reveal>
            <PostCard post={main} big />
          </Reveal>
          <Reveal stagger className="grid gap-4">
            {rest.slice(0, 2).map((post) => (
              <div key={post.slug}>
                <PostCard post={post} big={false} />
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
