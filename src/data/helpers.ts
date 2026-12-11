import type { Helper } from "@/types";

/**
 * Helpers and testimonials. Add ONLY real people who have given you
 * written permission to show their name, face and words.
 * Videos go in /public/videos, captions (.vtt) next to them.
 */
export const helpers: Helper[] = [
  // {
  //   id: "asha",
  //   name: { en: "Asha", hi: "आशा" },
  //   role: "volunteer",
  //   city: { en: "Your City", hi: "आपका शहर" },
  //   quote: { en: "Her words, exactly as she said them.", hi: "उनके शब्द, जैसे उन्होंने कहे।" },
  //   video: "/videos/asha.mp4",
  //   poster: { src: "/images/helpers/asha.jpg", art: "warm", alt: { en: "Asha", hi: "आशा" } },
  //   captions: { en: "/videos/asha.en.vtt", hi: "/videos/asha.hi.vtt" },
  //   consent: true,
  // },
];

/* ──────────────── DEMO DATA: shown only in development ──────────────── */

export const demoHelpers: Helper[] = [
  {
    id: "demo-h1",
    name: { en: "Demo Volunteer", hi: "डेमो वॉलंटियर" },
    role: "volunteer",
    city: { en: "Demo City", hi: "डेमो शहर" },
    quote: {
      en: "Demo text. A real volunteer's words will appear here once they agree.",
      hi: "डेमो लेख। किसी वॉलंटियर की सहमति के बाद उनके शब्द यहाँ दिखेंगे।",
    },
    poster: { art: "vastra", alt: { en: "Demo placeholder", hi: "डेमो" } },
    consent: true,
    demo: true,
  },
  {
    id: "demo-h2",
    name: { en: "Demo Donor", hi: "डेमो दानदाता" },
    role: "donor",
    city: { en: "Demo City", hi: "डेमो शहर" },
    quote: {
      en: "Demo text. Real donor feedback goes here, with permission.",
      hi: "डेमो लेख। अनुमति के साथ असली दानदाता की बात यहाँ आएगी।",
    },
    poster: { art: "ann", alt: { en: "Demo placeholder", hi: "डेमो" } },
    consent: true,
    demo: true,
  },
  {
    id: "demo-h3",
    name: { en: "Demo Partner", hi: "डेमो साथी" },
    role: "partner",
    city: { en: "Demo City", hi: "डेमो शहर" },
    quote: {
      en: "Demo text. A local partner such as a cook or vet could speak here.",
      hi: "डेमो लेख। यहाँ कोई स्थानीय साथी, जैसे हलवाई या पशु डॉक्टर, बात कर सकते हैं।",
    },
    poster: { art: "gau", alt: { en: "Demo placeholder", hi: "डेमो" } },
    consent: true,
    demo: true,
  },
  {
    id: "demo-h4",
    name: { en: "Demo Volunteer", hi: "डेमो वॉलंटियर" },
    role: "volunteer",
    city: { en: "Demo City", hi: "डेमो शहर" },
    quote: {
      en: "Demo text. Keep quotes short and in the person's own words.",
      hi: "डेमो लेख। बात छोटी रखें और उसी व्यक्ति के शब्दों में।",
    },
    poster: { art: "night", alt: { en: "Demo placeholder", hi: "डेमो" } },
    consent: true,
    demo: true,
  },
  {
    id: "demo-h5",
    name: { en: "Demo Donor", hi: "डेमो दानदाता" },
    role: "donor",
    city: { en: "Demo City", hi: "डेमो शहर" },
    quote: {
      en: "Demo text. Add captions so people can follow without sound.",
      hi: "डेमो लेख। कैप्शन ज़रूर जोड़ें ताकि बिना आवाज़ के भी बात समझ आए।",
    },
    poster: { art: "warm", alt: { en: "Demo placeholder", hi: "डेमो" } },
    consent: true,
    demo: true,
  },
];
