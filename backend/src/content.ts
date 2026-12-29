import { publicBlog, type Blog } from "./blog.js";
import type { Db } from "./db.js";
import type { ContentType } from "./schemas.js";

// Content was checked by its schema when it was saved, so the fields are read as they are.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Item = Record<string, any>;

/** Published content in the shapes of frontend/src/types/index.ts, newest first. */
export async function publicContent(db: Db) {
  const rows = await db.content.find({ published: true }).sort({ "data.date": -1, _id: -1 }).toArray();
  const list = (type: ContentType): Item[] =>
    rows.filter((row) => row.type === type).map((row) => ({ ...row.data, id: `${type}-${row._id}` }));

  return {
    blog: list("blog").map((post) => publicBlog(post as unknown as Blog)),
    hisaab: list("hisaab"),
    gallery: list("gallery").map(({ video, consent: _, src, ...item }) => ({
      ...item,
      type: video ? "video" : "image",
      src: video ?? src,
      ...(video ? { poster: src } : {}),
    })),
    work: list("work").map(({ src, alt, consent: _, ...item }) => ({
      ...item,
      media: { src, alt, art: item.cause },
    })),
    helpers: list("helpers").map(({ src, ...item }) => ({
      ...item,
      poster: { src, alt: item.name, art: "warm" },
    })),
  };
}
