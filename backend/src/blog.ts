import { z } from "zod";

/* ───────── Article text: the editor's document, cut down to what the website can show ───────── */

export interface RichNode {
  type: string;
  text?: string;
  attrs?: Record<string, string | number>;
  marks?: { type: string; attrs?: { href: string } }[];
  content?: RichNode[];
}

const BLOCKS = new Set(["paragraph", "bulletList", "orderedList", "listItem", "blockquote", "tip", "horizontalRule"]);
const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i;
const UPLOADED_PHOTO = /^\/uploads\/[a-f0-9-]+\.webp$/;

type Raw = { type?: unknown; text?: unknown; attrs?: Record<string, unknown>; marks?: unknown; content?: unknown };

/** Rebuilds a node from known parts only. Anything else, such as a script link, is left out. */
function clean(value: unknown, depth = 0): RichNode[] {
  if (!value || typeof value !== "object" || depth > 12) return [];
  const node = value as Raw;
  const children = () => (Array.isArray(node.content) ? node.content.flatMap((c) => clean(c, depth + 1)) : []);

  if (node.type === "text") {
    if (typeof node.text !== "string" || !node.text) return [];
    const marks = (Array.isArray(node.marks) ? (node.marks as Raw[]) : []).flatMap((mark) => {
      if (mark?.type === "bold" || mark?.type === "italic") return [{ type: mark.type }];
      const href = mark?.type === "link" ? mark.attrs?.href : undefined;
      return typeof href === "string" && SAFE_LINK.test(href) ? [{ type: "link", attrs: { href } }] : [];
    });
    return [{ type: "text", text: node.text, ...(marks.length ? { marks } : {}) }];
  }
  if (node.type === "hardBreak") return [{ type: "hardBreak" }];
  if (node.type === "image") {
    const src = node.attrs?.src;
    if (typeof src !== "string" || !UPLOADED_PHOTO.test(src)) return [];
    const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt.slice(0, 300) : "";
    return [{ type: "image", attrs: { src, alt } }];
  }
  if (node.type === "heading") {
    return [{ type: "heading", attrs: { level: node.attrs?.level === 3 ? 3 : 2 }, content: children() }];
  }
  if (typeof node.type === "string" && BLOCKS.has(node.type)) return [{ type: node.type, content: children() }];
  return [];
}

const richText = z.unknown().transform((value): RichNode => {
  const content = (value as Raw | undefined)?.content;
  return { type: "doc", content: Array.isArray(content) ? content.flatMap((c) => clean(c)) : [] };
});

export function plainText(node: RichNode): string {
  if (node.type === "text") return node.text ?? "";
  return (node.content ?? []).map(plainText).join(node.type === "doc" || node.type.endsWith("List") ? " " : "").trim();
}

/* ───────── The article ───────── */

export const CATEGORIES = {
  guide: { en: "Guide", hi: "गाइड" },
  story: { en: "Story", hi: "कहानी" },
  update: { en: "Update", hi: "ताज़ा जानकारी" },
  news: { en: "News", hi: "समाचार" },
} as const;

const version = z.object({
  title: z.string().trim().max(160, "Keep the title under 160 letters").default(""),
  excerpt: z.string().trim().max(400, "Keep the summary under 400 letters").default(""),
  body: richText,
});

/** A draft needs only a title; see `publishProblems` for what a public article needs. */
export const blogSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .max(90)
      .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use small English letters, numbers and dashes")
      .default(""),
    date: z.iso.date("Choose a date"),
    category: z.enum(["guide", "story", "update", "news"], "Choose a category"),
    cover: z.union([z.literal(""), z.string().regex(UPLOADED_PHOTO, "Upload a photo")]).default(""),
    en: version,
    hi: version,
  })
  .superRefine((d, ctx) => {
    if (!d.en.title && !d.hi.title) ctx.addIssue({ code: "custom", path: ["title"], message: "Write a title" });
  });
export type Blog = z.output<typeof blogSchema>;

const isWritten = (v: Blog["en"]) => Boolean(v.title && plainText(v.body));

export function publishProblems(d: Blog): Record<string, string> {
  const problems: Record<string, string> = {};
  if (!d.cover) problems.cover = "Add a cover photo before publishing";
  if (!isWritten(d.en) && !isWritten(d.hi)) problems.body = "Write a title and the article in English or Hindi";
  for (const [lang, label] of [["en", "English"], ["hi", "Hindi"]] as const) {
    if (d[lang].title && !plainText(d[lang].body) && !problems.body) {
      problems.body = `The ${label} title has no article under it. Write it, or clear the title`;
    }
  }
  return problems;
}

/** A web address made from the English title, or from the date when there is none. */
export function makeSlug(d: Blog): string {
  const fromTitle = d.en.title
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-|-$/g, "");
  return d.slug || fromTitle || `post-${d.date}`;
}

/** The article for the website. A language that is not written shows the other one. */
export function publicBlog(d: Blog) {
  const en = isWritten(d.en) ? d.en : d.hi;
  const hi = isWritten(d.hi) ? d.hi : d.en;
  const both = <T>(pick: (v: Blog["en"]) => T) => ({ en: pick(en), hi: pick(hi) });
  const summary = (v: Blog["en"]) => {
    const text = plainText(v.body);
    return v.excerpt || (text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, "")}…` : text);
  };
  const words = plainText(en.body).split(/\s+/).length;
  return {
    slug: d.slug,
    date: d.date,
    readMinutes: Math.max(1, Math.round(words / 200)),
    category: CATEGORIES[d.category],
    author: { en: "Neh Sewa", hi: "नेह सेवा" },
    title: both((v) => v.title),
    excerpt: both(summary),
    cover: { src: d.cover, art: "warm", alt: both((v) => v.title) },
    doc: both((v) => v.body),
  };
}
