import type { GalleryItem, WorkItem } from "@/types";

/**
 * ─────────────────────────────────────────────────────────────
 *  YOUR REAL PHOTOS AND VIDEOS GO HERE.
 *  1. Put files in /public/images/gallery and /public/videos.
 *  2. Add one entry per file below. Width/height = the photo's pixel size.
 *  3. Only publish faces with consent. Never show identifiable
 *     children or aid receivers without permission.
 *  While these lists are empty, the site hides the sections in
 *  production and shows labelled DEMO cards in development.
 * ─────────────────────────────────────────────────────────────
 */
export const galleryItems: GalleryItem[] = [
  // {
  //   id: "blanket-drive-01",
  //   cause: "vastra",
  //   type: "image",
  //   src: "/images/gallery/blanket-drive-01.jpg",
  //   width: 1600,
  //   height: 1067,
  //   alt: { en: "Volunteers handing out blankets near the station", hi: "स्टेशन के पास कंबल बाँटते वॉलंटियर" },
  //   caption: { en: "Blanket drive, station road", hi: "कंबल ड्राइव, स्टेशन रोड" },
  //   date: "2026-12-04",
  // },
];

/** Drives shown in "Recent work" on the Home page. Newest first. */
export const recentWork: WorkItem[] = [
  // {
  //   id: "2026-12-04-blankets",
  //   cause: "vastra",
  //   date: "2026-12-04",
  //   place: { en: "Station Road", hi: "स्टेशन रोड" },
  //   title: { en: "40 blankets handed out", hi: "40 कंबल बाँटे" },
  //   media: { src: "/images/work/2026-12-04.jpg", art: "vastra", alt: { en: "...", hi: "..." } },
  // },
];

/* ──────────────── DEMO DATA: shown only in development ──────────────── */

const art = (key: "ann" | "vastra" | "gau" | "warm" | "night") => `/images/placeholders/${key}.svg`;

export const demoGallery: GalleryItem[] = [
  {
    id: "demo-1",
    cause: "vastra",
    type: "image",
    src: art("vastra"),
    width: 1500,
    height: 1000,
    alt: { en: "Demo placeholder: blanket drive", hi: "डेमो: कंबल ड्राइव" },
    caption: { en: "Demo: evening blanket drive", hi: "डेमो: शाम की कंबल ड्राइव" },
    demo: true,
  },
  {
    id: "demo-2",
    cause: "ann",
    type: "image",
    src: art("ann"),
    width: 1000,
    height: 1250,
    alt: { en: "Demo placeholder: meal service", hi: "डेमो: भोजन सेवा" },
    caption: { en: "Demo: hot khichdi in winter", hi: "डेमो: सर्दी में गरम खिचड़ी" },
    demo: true,
  },
  {
    id: "demo-3",
    cause: "gau",
    type: "image",
    src: art("gau"),
    width: 1200,
    height: 1200,
    alt: { en: "Demo placeholder: fodder for cows", hi: "डेमो: गायों के लिए चारा" },
    caption: { en: "Demo: morning fodder round", hi: "डेमो: सुबह का चारा" },
    demo: true,
  },
  {
    id: "demo-4",
    cause: "vastra",
    type: "video",
    src: "",
    poster: art("night"),
    width: 1500,
    height: 1000,
    alt: { en: "Demo placeholder: night drive video", hi: "डेमो: रात की ड्राइव का वीडियो" },
    caption: { en: "Demo video: night drive", hi: "डेमो वीडियो: रात की ड्राइव" },
    demo: true,
  },
  {
    id: "demo-5",
    cause: "ann",
    type: "image",
    src: art("warm"),
    width: 1000,
    height: 1333,
    alt: { en: "Demo placeholder: ration kits", hi: "डेमो: राशन किट" },
    caption: { en: "Demo: packing ration kits", hi: "डेमो: राशन किट पैक करते हुए" },
    demo: true,
  },
  {
    id: "demo-6",
    cause: "gau",
    type: "image",
    src: art("gau"),
    width: 1500,
    height: 1000,
    alt: { en: "Demo placeholder: gunny-bag covers", hi: "डेमो: बोरी के कवर" },
    caption: { en: "Demo: stitching gunny covers", hi: "डेमो: बोरी के कवर सिलते हुए" },
    demo: true,
  },
  {
    id: "demo-7",
    cause: "vastra",
    type: "image",
    src: art("vastra"),
    width: 1000,
    height: 1250,
    alt: { en: "Demo placeholder: socks and caps", hi: "डेमो: मोज़े और टोपियाँ" },
    caption: { en: "Demo: socks and caps for children", hi: "डेमो: बच्चों के लिए मोज़े और टोपी" },
    demo: true,
  },
  {
    id: "demo-8",
    cause: "ann",
    type: "video",
    src: "",
    poster: art("ann"),
    width: 1200,
    height: 1200,
    alt: { en: "Demo placeholder: kitchen video", hi: "डेमो: रसोई का वीडियो" },
    caption: { en: "Demo video: cooking for a drive", hi: "डेमो वीडियो: ड्राइव के लिए खाना बनाते हुए" },
    demo: true,
  },
  {
    id: "demo-9",
    cause: "gau",
    type: "image",
    src: art("warm"),
    width: 1500,
    height: 1000,
    alt: { en: "Demo placeholder: vet visit", hi: "डेमो: पशु डॉक्टर" },
    caption: { en: "Demo: first aid for an injured cow", hi: "डेमो: घायल गाय का प्राथमिक इलाज" },
    demo: true,
  },
  {
    id: "demo-10",
    cause: "vastra",
    type: "image",
    src: art("night"),
    width: 1000,
    height: 1333,
    alt: { en: "Demo placeholder: coats", hi: "डेमो: कोट" },
    caption: { en: "Demo: coats sorted by size", hi: "डेमो: नाप के हिसाब से रखे कोट" },
    demo: true,
  },
];

export const demoWork: WorkItem[] = [
  {
    id: "demo-w1",
    cause: "vastra",
    date: "2026-12-06",
    place: { en: "Demo place: Station Road", hi: "डेमो जगह: स्टेशन रोड" },
    title: { en: "Demo: blanket drive", hi: "डेमो: कंबल ड्राइव" },
    media: { art: "vastra", alt: { en: "Demo placeholder", hi: "डेमो" } },
    demo: true,
  },
  {
    id: "demo-w2",
    cause: "gau",
    date: "2026-12-01",
    place: { en: "Demo place: Old Market", hi: "डेमो जगह: पुराना बाज़ार" },
    title: { en: "Demo: fodder round", hi: "डेमो: चारा सेवा" },
    media: { art: "gau", alt: { en: "Demo placeholder", hi: "डेमो" } },
    demo: true,
  },
  {
    id: "demo-w3",
    cause: "ann",
    date: "2026-11-24",
    place: { en: "Demo place: Hospital Gate", hi: "डेमो जगह: अस्पताल गेट" },
    title: { en: "Demo: khichdi for attendants", hi: "डेमो: तीमारदारों के लिए खिचड़ी" },
    media: { art: "ann", alt: { en: "Demo placeholder", hi: "डेमो" } },
    demo: true,
  },
  {
    id: "demo-w4",
    cause: "vastra",
    date: "2026-11-18",
    place: { en: "Demo place: Labour Chowk", hi: "डेमो जगह: लेबर चौक" },
    title: { en: "Demo: socks and caps", hi: "डेमो: मोज़े और टोपी" },
    media: { art: "night", alt: { en: "Demo placeholder", hi: "डेमो" } },
    demo: true,
  },
  {
    id: "demo-w5",
    cause: "gau",
    date: "2026-11-10",
    place: { en: "Demo place: Canal Road", hi: "डेमो जगह: नहर रोड" },
    title: { en: "Demo: gunny covers", hi: "डेमो: बोरी के कवर" },
    media: { art: "warm", alt: { en: "Demo placeholder", hi: "डेमो" } },
    demo: true,
  },
];
