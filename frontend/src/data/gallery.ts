import type { GalleryItem, WorkItem } from "@/types";
import type { StaticImageData } from "next/image";
import mealPhoto from "@/assets/image/a1.webp";
import shawlPhoto from "@/assets/image/a2.webp";
import cookingPhoto from "@/assets/image/a3.webp";
import unloadingPhoto from "@/assets/image/about1.webp";
import packingPhoto from "@/assets/image/about2.webp";
import elderPhoto from "@/assets/image/about3.webp";
import fodderPhoto from "@/assets/image/gausewa.webp";
import blanketsPhoto from "@/assets/image/kapdadaan.webp";
import feedingPhoto from "@/assets/image/home-fodder.webp";
import kitchenPhoto from "@/assets/image/home-kitchen.webp";
import socksPhoto from "@/assets/image/home-socks.webp";
import streetCowPhoto from "@/assets/image/home-street-cow.webp";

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

/** A demo photo from src/assets/image, with its real pixel size. */
const photo = (img: StaticImageData) => ({ src: img.src, width: img.width, height: img.height });

export const demoGallery: GalleryItem[] = [
  {
    id: "demo-1",
    cause: "vastra",
    type: "image",
    ...photo(blanketsPhoto),
    alt: {
      en: "Handing warm blankets to an elder on a winter street",
      hi: "सर्दी की गली में एक बुज़ुर्ग को गरम कंबल देते हुए",
    },
    caption: { en: "Demo: evening blanket drive", hi: "डेमो: शाम की कंबल ड्राइव" },
    demo: true,
  },
  {
    id: "demo-2",
    cause: "ann",
    type: "image",
    ...photo(mealPhoto),
    alt: { en: "Handing a box of hot food to an elder", hi: "एक बुज़ुर्ग को गरम खाने का डिब्बा देते हुए" },
    caption: { en: "Demo: a hot meal, served with respect", hi: "डेमो: सम्मान के साथ गरम भोजन" },
    demo: true,
  },
  {
    id: "demo-3",
    cause: "gau",
    type: "image",
    ...photo(fodderPhoto),
    alt: { en: "Cows in gunny-bag covers eating green fodder", hi: "बोरी के कवर ओढ़े हरा चारा खाती गायें" },
    caption: { en: "Demo: morning fodder round", hi: "डेमो: सुबह का चारा" },
    demo: true,
  },
  {
    id: "demo-4",
    cause: "vastra",
    type: "image",
    ...photo(unloadingPhoto),
    alt: {
      en: "Unloading blankets and food from a car for a drive",
      hi: "ड्राइव के लिए कार से कंबल और खाना उतारते हुए",
    },
    caption: { en: "Demo: unloading for a street drive", hi: "डेमो: सड़क की ड्राइव के लिए सामान उतारते हुए" },
    demo: true,
  },
  {
    id: "demo-5",
    cause: "ann",
    type: "image",
    ...photo(packingPhoto),
    alt: { en: "Packing food kits into boxes", hi: "डिब्बों में खाने की किट पैक करते हुए" },
    caption: { en: "Demo: packing ration kits", hi: "डेमो: राशन किट पैक करते हुए" },
    demo: true,
  },
  {
    id: "demo-6",
    cause: "gau",
    type: "image",
    src: "/images/hero/v3-poster.jpg",
    width: 1280,
    height: 720,
    alt: { en: "Tying a warm gunny-bag cover on a calf", hi: "एक बछड़े को गरम बोरी का कवर बाँधते हुए" },
    caption: { en: "Demo: a warm cover for a calf", hi: "डेमो: बछड़े के लिए गरम कवर" },
    demo: true,
  },
  {
    id: "demo-7",
    cause: "vastra",
    type: "image",
    ...photo(shawlPhoto),
    alt: { en: "A smiling elder wrapped in a warm shawl", hi: "गरम शॉल ओढ़े मुस्कुराते एक बुज़ुर्ग" },
    caption: { en: "Demo: warm wear for the cold", hi: "डेमो: ठंड के लिए गरम कपड़े" },
    demo: true,
  },
  {
    id: "demo-8",
    cause: "ann",
    type: "image",
    ...photo(cookingPhoto),
    alt: { en: "Serving hot food from a large pot", hi: "बड़े बर्तन से गरम खाना परोसते हुए" },
    caption: { en: "Demo: cooking for a drive", hi: "डेमो: ड्राइव के लिए खाना बनाते हुए" },
    demo: true,
  },
  {
    id: "demo-9",
    cause: "vastra",
    type: "image",
    ...photo(elderPhoto),
    alt: { en: "Sitting and talking with an elder", hi: "एक बुज़ुर्ग के साथ बैठकर बात करते हुए" },
    caption: { en: "Demo: time with an elder", hi: "डेमो: एक बुज़ुर्ग के साथ कुछ पल" },
    demo: true,
  },
  {
    id: "demo-10",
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
];

export const demoWork: WorkItem[] = [
  {
    id: "demo-w1",
    cause: "vastra",
    date: "2026-12-06",
    place: { en: "Demo place: Station Road", hi: "डेमो जगह: स्टेशन रोड" },
    title: { en: "Demo: warm socks", hi: "डेमो: गरम मोज़े" },
    media: {
      src: socksPhoto.src,
      art: "vastra",
      alt: { en: "A pair of hand-knitted woollen socks", hi: "हाथ से बुने ऊनी मोज़ों की जोड़ी" },
    },
    demo: true,
  },
  {
    id: "demo-w2",
    cause: "gau",
    date: "2026-12-01",
    place: { en: "Demo place: Old Market", hi: "डेमो जगह: पुराना बाज़ार" },
    title: { en: "Demo: fodder round", hi: "डेमो: चारा सेवा" },
    media: {
      src: feedingPhoto.src,
      art: "gau",
      alt: { en: "Feeding green fodder to a young cow", hi: "एक छोटी गाय को हरा चारा खिलाते हुए" },
    },
    demo: true,
  },
  {
    id: "demo-w3",
    cause: "ann",
    date: "2026-11-24",
    place: { en: "Demo place: Hospital Gate", hi: "डेमो जगह: अस्पताल गेट" },
    title: { en: "Demo: khichdi for attendants", hi: "डेमो: तीमारदारों के लिए खिचड़ी" },
    media: {
      src: kitchenPhoto.src,
      art: "ann",
      alt: { en: "Cooks beside large steel pots", hi: "स्टील के बड़े बर्तनों के पास रसोइए" },
    },
    demo: true,
  },
  {
    id: "demo-w4",
    cause: "gau",
    date: "2026-11-18",
    place: { en: "Demo place: Labour Chowk", hi: "डेमो जगह: लेबर चौक" },
    title: { en: "Demo: a round for street cows", hi: "डेमो: सड़क की गायों की सेवा" },
    media: {
      src: streetCowPhoto.src,
      art: "gau",
      alt: { en: "A cow standing in a narrow street", hi: "एक तंग गली में खड़ी गाय" },
    },
    demo: true,
  },
  {
    id: "demo-w5",
    cause: "gau",
    date: "2026-11-10",
    place: { en: "Demo place: Canal Road", hi: "डेमो जगह: नहर रोड" },
    title: { en: "Demo: gunny covers", hi: "डेमो: बोरी के कवर" },
    media: { art: "gau", alt: { en: "Demo placeholder", hi: "डेमो" } },
    demo: true,
  },
];
