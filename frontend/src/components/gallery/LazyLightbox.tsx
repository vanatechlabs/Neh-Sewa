"use client";

import dynamic from "next/dynamic";
import type { GalleryItem } from "@/types";

// The lightbox library and its CSS load only when someone opens a photo.
const Lightbox = dynamic(() => import("./Lightbox").then((m) => m.Lightbox), { ssr: false });

interface LazyLightboxProps {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
}

export function LazyLightbox({ items, index, onClose }: LazyLightboxProps) {
  if (index < 0) return null;
  return <Lightbox items={items} index={index} onClose={onClose} />;
}
