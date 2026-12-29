import "server-only";
import { cache } from "react";
import { blogs } from "@/data/blogs";
import { demoGallery, demoWork, galleryItems, recentWork } from "@/data/gallery";
import { demoHelpers, helpers } from "@/data/helpers";
import { demoHisaab, hisaabEntries } from "@/data/hisaab";
import { backendUrl } from "@/lib/backend";
import { withDemo } from "@/lib/utils";
import type { BlogPost, GalleryItem, Helper, HisaabEntry, WorkItem } from "@/types";

/** Cache label of the published content; see app/api/revalidate. */
export const CONTENT_TAG = "content";

interface Content {
  blog: BlogPost[];
  hisaab: HisaabEntry[];
  gallery: GalleryItem[];
  work: WorkItem[];
  helpers: Helper[];
}

async function fetchContent(): Promise<Partial<Content>> {
  try {
    const res = await fetch(`${backendUrl}/api/content`, {
      next: { revalidate: 60, tags: [CONTENT_TAG] },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    return (await res.json()) as Content;
  } catch (err) {
    console.warn("[content] Backend not reachable, using src/data instead:", String(err));
    return {};
  }
}

/**
 * What the admin has published. The backend asks for a refresh after every change, and the site also
 * checks by itself about once a minute. Each list falls back to the entries in
 * src/data, then (only while developing) to the labelled demo data.
 */
export const getContent = cache(async (): Promise<Content> => {
  const live = await fetchContent();
  const pick = <T>(published: T[] | undefined, local: T[], demo: T[]) =>
    withDemo(published?.length ? published : local, demo);
  return {
    // An empty list is respected here: it means every article was taken off the website.
    blog: live.blog ?? blogs,
    hisaab: pick(live.hisaab, hisaabEntries, demoHisaab),
    gallery: pick(live.gallery, galleryItems, demoGallery),
    work: pick(live.work, recentWork, demoWork),
    helpers: pick(live.helpers, helpers, demoHelpers),
  };
});
