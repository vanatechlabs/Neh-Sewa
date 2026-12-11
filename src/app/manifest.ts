import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Neh Seva · नेह सेवा",
    short_name: "Neh Seva",
    description: "Small gifts. Real warmth. Ann Daan, Vastra Daan and Gau Seva.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF6EE",
    theme_color: "#17100B",
    icons: [
      { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
