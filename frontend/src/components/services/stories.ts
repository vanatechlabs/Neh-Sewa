import type { StaticImageData } from "next/image";
import elderPhoto from "@/assets/image/a2.webp";
import potPhoto from "@/assets/image/a3.webp";
import sortingPhoto from "@/assets/image/about1.webp";
import packingPhoto from "@/assets/image/about2.webp";
import childrenPhoto from "@/assets/image/ann-children.webp";
import mealPhoto from "@/assets/image/ann-meal.webp";
import needPhoto from "@/assets/image/ann-need.webp";
import rationPhoto from "@/assets/image/ann-ration.webp";
import servingPhoto from "@/assets/image/ann-serving.webp";
import aataPhoto from "@/assets/image/anndan.webp";
import gauCarePhoto from "@/assets/image/gau-care.webp";
import gauCoverPhoto from "@/assets/image/gau-cover.webp";
import gauFodderPhoto from "@/assets/image/gau-fodder.webp";
import gauPhoto from "@/assets/image/gausewa.webp";
import kapdaPhoto from "@/assets/image/kapdadaan.webp";
import billsPhoto from "@/assets/image/open.webp";
import blanketsPhoto from "@/assets/image/private.webp";
import type { AirKind } from "@/components/services/PhotoAir";
import type { L, Service } from "@/types";

interface Picture {
  photo: StaticImageData | string;
  /** Tailwind object-position class: the part of the photo to keep in view. */
  focus?: string;
}

interface ServiceStory {
  hero: StaticImageData;
  heroFocus?: string;
  /** Lighter shade and no rangoli over the hero photo. */
  clearHero?: boolean;
  /** The moving air over the hero photo, and where it sits. */
  air: { kind: AirKind; className: string };
  need: Picture & { alt: L };
  /** One photo per step of `service.approach`, in the same order. */
  steps: (Picture & { alt: L })[];
  /** By donation item id. Items without a photo show their icon. */
  items: Record<string, Picture | undefined>;
}

const billsStep = {
  photo: billsPhoto,
  alt: { en: "Writing down the bills of a drive", hi: "ड्राइव के बिल लिखते हुए" },
  focus: "object-[center_45%]",
};

/** The photos of each sewa page. Swap these when real drive photos are ready. */
export const serviceStories: Record<Service["slug"], ServiceStory> = {
  "ann-daan": {
    hero: servingPhoto,
    heroFocus: "object-[72%_18%]",
    clearHero: true,
    air: {
      kind: "steam",
      className: "bottom-[47%] left-[8%] h-[53%] w-[84%] md:left-[16%] md:w-[66%]",
    },
    need: {
      photo: needPhoto,
      alt: {
        en: "Many open hands around two palms full of rice",
        hi: "चावल से भरी हथेलियों के चारों ओर फैले कई हाथ",
      },
    },
    steps: [
      {
        photo: childrenPhoto,
        alt: { en: "Children sitting in a row and eating from bowls", hi: "क़तार में बैठकर कटोरों से खाते बच्चे" },
        focus: "object-[center_40%]",
      },
      {
        photo: potPhoto,
        alt: { en: "Fresh, steaming rice in a large pot", hi: "बड़े बर्तन में भाप उठता ताज़ा चावल" },
      },
      {
        photo: rationPhoto,
        alt: { en: "Handing over a box of dry ration", hi: "सूखे राशन का डिब्बा देते हुए" },
        focus: "object-[center_35%]",
      },
      billsStep,
    ],
    items: {
      meal: { photo: mealPhoto },
      "ration-kit": { photo: packingPhoto, focus: "object-[center_80%]" },
      aata: { photo: aataPhoto },
    },
  },
  "kapda-daan": {
    hero: kapdaPhoto,
    heroFocus: "object-[24%_center] lg:object-[center_20%]",
    air: { kind: "mist", className: "inset-x-0 top-0 h-[54%] w-full" },
    need: {
      photo: elderPhoto,
      alt: { en: "An elder in a woollen cap and shawl", hi: "ऊनी टोपी और शॉल पहने एक बुज़ुर्ग" },
    },
    steps: [
      {
        photo: blanketsPhoto,
        alt: { en: "Loading new blankets into a car", hi: "गाड़ी में नए कंबल रखते हुए" },
        focus: "object-[70%_center]",
      },
      {
        photo: sortingPhoto,
        alt: { en: "Sorting blankets and warm things together", hi: "मिलकर कंबल और गरम सामान छाँटते हुए" },
        focus: "object-[center_72%]",
      },
      {
        photo: "/images/hero/v2-poster.jpg",
        alt: {
          en: "Wrapping a warm blanket around an elder in a quiet lane",
          hi: "शांत गली में एक बुज़ुर्ग को गरम कंबल ओढ़ाते हुए",
        },
      },
      billsStep,
    ],
    items: {
      blanket: { photo: blanketsPhoto, focus: "object-[68%_center]" },
      socks: { photo: elderPhoto },
    },
  },
  "gau-sewa": {
    hero: gauPhoto,
    air: { kind: "dust", className: "inset-0 size-full" },
    need: {
      photo: "/images/hero/v3-poster.jpg",
      alt: { en: "A calf in a shed on a cold, misty evening", hi: "ठंडी, धुंध भरी शाम में छप्पर के नीचे एक बछड़ा" },
    },
    steps: [
      {
        photo: gauFodderPhoto,
        alt: { en: "A cow and a calf eating green fodder", hi: "हरा चारा खाते हुए गाय और बछड़ा" },
      },
      {
        photo: gauCoverPhoto,
        alt: { en: "A cow wearing a stitched gunny-bag cover", hi: "बोरी से सिला कवर ओढ़े एक गाय" },
      },
      {
        photo: gauCarePhoto,
        alt: { en: "Gently holding and checking a cow", hi: "प्यार से गाय को सँभालते और देखते हुए" },
      },
      billsStep,
    ],
    items: {
      fodder: { photo: gauFodderPhoto },
      "gunny-cover": { photo: gauCoverPhoto },
      care: { photo: gauCarePhoto },
    },
  },
};
