import type { HeroSlide } from "@/types";

/**
 * Hero slides: three videos shown without text, in this order: v3 (Gau Seva),
 * v1 (Ann Daan), v2 (Vastra Daan). Each plays once with sound when the browser
 * allows, then the next one starts. `eyebrow` is the label under the slide and
 * `title` is read out to screen readers only.
 *
 * Sources: /public/v1.mp4, v2.mp4, v3.mp4, compressed to /videos/hero-v*-sound.mp4
 * (under 4 MB each), posters from their first frames. Use only videos you made
 * or have permission to use. To show a heading and buttons on a slide again,
 * remove `textless` and fill in `text`.
 */
export const heroSlides: HeroSlide[] = [
  {
    id: "gau",
    textless: true,
    duration: 10,
    href: "/services/gau-seva",
    media: {
      art: "gau",
      src: "/images/hero/v3-poster.jpg",
      video: "/videos/hero-v3-sound.mp4",
      alt: {
        en: "A woman tying a warm gunny-bag cover on a calf in a cowshed",
        hi: "गौशाला में एक बछड़े को गरम बोरी का कवर बाँधती एक महिला",
      },
    },
    eyebrow: { en: "Gau Seva", hi: "गौ सेवा" },
    title: { en: "Warm covers for calves in winter", hi: "सर्दी में बछड़ों के लिए गरम कवर" },
    text: { en: "", hi: "" },
  },
  {
    id: "ann",
    textless: true,
    duration: 10,
    href: "/services/ann-daan",
    media: {
      art: "ann",
      src: "/images/hero/v1-poster.jpg",
      video: "/videos/hero-v1-sound.mp4",
      alt: {
        en: "A woman serving hot food to people sitting by the road on a winter evening",
        hi: "सर्दी की शाम सड़क किनारे बैठे लोगों को गरम खाना परोसती एक महिला",
      },
    },
    eyebrow: { en: "Ann Daan", hi: "अन्न दान" },
    title: { en: "A warm meal, served with respect", hi: "सम्मान के साथ, एक गरम थाली" },
    text: { en: "", hi: "" },
  },
  {
    id: "vastra",
    textless: true,
    duration: 10,
    href: "/services/vastra-daan",
    media: {
      art: "vastra",
      src: "/images/hero/v2-poster.jpg",
      video: "/videos/hero-v2-sound.mp4",
      alt: {
        en: "A woman wrapping a warm shawl around an elderly woman and a sweater around a child",
        hi: "एक बुज़ुर्ग महिला को गरम शॉल और एक बच्चे को स्वेटर पहनाती एक महिला",
      },
    },
    eyebrow: { en: "Vastra Daan", hi: "वस्त्र दान" },
    title: { en: "No one should sleep cold tonight", hi: "आज रात कोई ठंड में न सोए" },
    text: { en: "", hi: "" },
  },
];
