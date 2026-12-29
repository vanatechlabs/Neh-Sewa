import { ArrowUpRight } from "lucide-react";
import type { Media } from "@/types";
import { Link } from "@/i18n/navigation";
import { LightUpText } from "@/components/motion/LightUpText";
import { Artwork } from "@/components/ui/Artwork";

export interface TipNote {
  href: string;
  title: string;
  text: string;
  cover: Media;
}

/** Tips as large quotes on a dark section. Words light up on scroll; each links to its post. */
export function TipNotes({ tips }: { tips: TipNote[] }) {
  return (
    <ul className="mt-8 divide-y divide-ivory/15 border-y border-ivory/15 md:mt-10">
      {tips.map((tip) => (
        <li
          key={tip.href}
          className="grid items-center gap-5 py-7 md:grid-cols-12 md:gap-6 md:py-9 lg:gap-10"
        >
          <LightUpText className="border-l-2 border-saffron pl-5 font-serif text-[clamp(1.15rem,1.9vw,1.55rem)] leading-relaxed text-pretty text-ivory md:col-span-7 lg:col-span-8 hi:leading-[1.7]">
            {tip.text}
          </LightUpText>
          <Link href={tip.href} className="group flex items-center gap-4 md:col-span-5 lg:col-span-4">
            <Artwork
              media={tip.cover}
              className="size-16 shrink-0 rounded-2xl md:size-20"
              imgClassName="transition-transform duration-700 ease-out-expo motion-safe:group-hover:scale-110"
              sizes="160px"
              hideChip
            />
            <span className="flex-1 leading-snug font-semibold text-sand transition-colors group-hover:text-ember">
              {tip.title}
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-5 shrink-0 text-ember transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
