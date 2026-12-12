import type { Metadata } from "next";
import { AboutPreview } from "@/components/home/AboutPreview";
import { BlogPreview } from "@/components/home/BlogPreview";
import { DonateCards } from "@/components/home/DonateCards";
import { FinalBanner } from "@/components/home/FinalBanner";
import { GalleryShowcase } from "@/components/home/GalleryShowcase";
import { HelpersCarousel } from "@/components/home/HelpersCarousel";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ImpactStats } from "@/components/home/ImpactStats";
import { RecentWork } from "@/components/home/RecentWork";
import { ServicesStack } from "@/components/home/ServicesStack";
import { RibbonMarquee } from "@/components/home/RibbonMarquee";
import { TrustStrip } from "@/components/home/TrustStrip";
import { VisionMission } from "@/components/home/VisionMission";
import { YarnLine } from "@/components/motion/YarnLine";
import { demoGallery, demoWork, galleryItems, recentWork } from "@/data/gallery";
import { demoHelpers, helpers } from "@/data/helpers";
import { demoHisaab, hisaabEntries } from "@/data/hisaab";
import { initLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { pad2, withDemo } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/", page: "home" });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  await initLocale(params);

  // Number only the sections that will actually render (data-driven ones hide when empty).
  const order = [
    "about",
    "services",
    withDemo(hisaabEntries, demoHisaab).length > 0 && "impact",
    "how",
    "donate",
    withDemo(galleryItems, demoGallery).length > 0 && "gallery",
    withDemo(helpers, demoHelpers).length > 0 && "helpers",
    "vision",
    withDemo(recentWork, demoWork).length > 0 && "work",
    "blog",
  ].filter(Boolean);
  const n = (key: string) => pad2(order.indexOf(key) + 1);

  return (
    <>
      <HeroCarousel />
      <TrustStrip />
      {/* The yarn thread links every section knot below the hero. */}
      <div className="relative">
        <YarnLine />
        <AboutPreview number={n("about")} />
        <RibbonMarquee />
        <ServicesStack number={n("services")} />
        <ImpactStats number={n("impact")} />
        <HowItWorks number={n("how")} />
        <DonateCards number={n("donate")} />
        <GalleryShowcase number={n("gallery")} />
        <HelpersCarousel number={n("helpers")} />
        <VisionMission number={n("vision")} />
        <RecentWork number={n("work")} />
        <BlogPreview number={n("blog")} />
        <FinalBanner />
      </div>
    </>
  );
}
