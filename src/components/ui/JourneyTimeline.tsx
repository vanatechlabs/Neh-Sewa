"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { useLocale } from "next-intl";
import talkPhoto from "@/assets/image/about3.webp";
import scanPhoto from "@/assets/image/direct.webp";
import givePhoto from "@/assets/image/kapdadaan.webp";
import billsPhoto from "@/assets/image/open.webp";
import proofPhoto from "@/assets/image/proof.webp";
import type { L } from "@/types";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn, pad2, tx } from "@/lib/utils";

export interface JourneyStep {
  title: string;
  text: string;
}

/** One photo per step, in order. `focus` keeps the important part in view when cropped. */
const PHOTOS: { src: StaticImageData; alt: L; focus: string }[] = [
  {
    src: talkPhoto,
    alt: {
      en: "Sitting beside an elderly woman on the street and listening to her",
      hi: "सड़क किनारे एक बुज़ुर्ग महिला के पास बैठकर उनकी बात सुनते हुए",
    },
    focus: "object-[center_38%]",
  },
  {
    src: scanPhoto,
    alt: {
      en: "Scanning a UPI QR code with a phone, blankets stacked behind",
      hi: "फ़ोन से UPI QR कोड स्कैन करते हुए, पीछे रखे कंबल",
    },
    focus: "object-[center_70%]",
  },
  {
    src: billsPhoto,
    alt: {
      en: "Writing down bills next to stacked blankets and boxes",
      hi: "कंबलों और डिब्बों के पास बैठकर बिल लिखते हुए",
    },
    focus: "object-[center_45%]",
  },
  {
    src: givePhoto,
    alt: {
      en: "Handing folded blankets to an elderly woman",
      hi: "एक बुज़ुर्ग महिला को तह किए हुए कंबल देते हुए",
    },
    focus: "object-[62%_center]",
  },
  {
    src: proofPhoto,
    alt: {
      en: "Taking a photo of an elderly woman wrapped in a new blanket",
      hi: "नया कंबल ओढ़े एक बुज़ुर्ग महिला की फ़ोटो लेते हुए",
    },
    focus: "object-[center_40%]",
  },
];

/** Fixed positions (percent of the night sky), so server and browser agree. */
const STARS = [
  [4, 30, 3],
  [11, 62, 2],
  [17, 14, 2],
  [23, 46, 3],
  [31, 72, 2],
  [36, 24, 2],
  [44, 52, 2],
  [52, 12, 3],
  [58, 66, 2],
  [64, 34, 2],
  [71, 56, 3],
  [77, 18, 2],
  [84, 74, 2],
  [89, 40, 3],
  [94, 22, 2],
  [97, 60, 2],
];

/** The travelling light stays at this height of the screen. */
const EYE_LINE = 0.62;

/**
 * "From an idea to a warm night": the sky turns from day to night down the
 * section while a small light follows a thread from step to step and finally
 * lights up the windows of a house. Without motion everything is already lit.
 */
export function JourneyTimeline({ heading, steps }: { heading: React.ReactNode; steps: JourneyStep[] }) {
  const root = useRef<HTMLElement>(null);
  const locale = useLocale();

  useGSAP(
    () => {
      const section = root.current;
      const track = section?.querySelector<HTMLElement>(".jt-track");
      const svg = section?.querySelector<SVGSVGElement>(".jt-svg");
      const base = section?.querySelector<SVGPathElement>(".jt-base");
      const line = section?.querySelector<SVGPathElement>(".jt-line");
      const light = section?.querySelector<HTMLElement>(".jt-light");
      const house = section?.querySelector<SVGElement>(".jt-door");
      if (!section || !track || !svg || !base || !line || !light || !house) return;

      const stops = [...gsap.utils.toArray<HTMLElement>(".jt-node", section), house];
      const lamps = [...gsap.utils.toArray<HTMLElement>(".jt-step", section), section];
      let height = 0;
      let length = 0;
      let stopY: number[] = [];
      /** Path points sorted by y, to find the light's place for any height. */
      let table: { y: number; x: number; at: number }[] = [];

      /** Threads the path through the numbered stops and into the house. */
      const layout = () => {
        const box = track.getBoundingClientRect();
        const points = stops.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
        });
        const swing = box.width >= 768 ? 110 : 12;
        let from = { x: points[0].x, y: 0 };
        let d = `M${from.x} 0`;
        points.forEach((to, i) => {
          const dy = to.y - from.y;
          const side = i === 0 ? 0 : i % 2 ? swing : -swing;
          d += `C${from.x + side} ${from.y + dy * 0.35} ${to.x + side} ${to.y - dy * 0.35} ${to.x} ${to.y}`;
          from = to;
        });
        svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
        base.setAttribute("d", d);
        line.setAttribute("d", d);
        height = from.y;
        svg.querySelector("#jt-thread")?.setAttribute("y2", `${height}`);
        length = line.getTotalLength();
        stopY = points.map((p) => p.y);
        table = Array.from({ length: Math.ceil(length / 10) + 1 }, (_, i) => {
          const at = Math.min(i * 10, length);
          const p = line.getPointAtLength(at);
          return { x: p.x, y: p.y, at };
        });
      };

      const travel = { p: 0 };
      let moving = false;
      const draw = () => {
        if (!moving) return;
        const y = travel.p * height;
        const next = Math.max(
          1,
          table.findIndex((point) => point.y >= y),
        );
        const a = table[next - 1];
        const b = table[next] ?? a;
        const k = b.y > a.y ? gsap.utils.clamp(0, 1, (y - a.y) / (b.y - a.y)) : 0;
        line.style.strokeDasharray = `${length}`;
        line.style.strokeDashoffset = `${length - (a.at + (b.at - a.at) * k)}`;
        gsap.set(light, { x: a.x + (b.x - a.x) * k, y });
        lamps.forEach((lamp, i) => {
          lamp.dataset.lit = y >= stopY[i] - 4 ? "true" : "false";
        });
      };

      layout();
      const observer = new ResizeObserver(() => {
        layout();
        draw();
        ScrollTrigger.refresh();
      });
      observer.observe(track);

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        moving = true;
        draw();
        gsap.set(light, { autoAlpha: 1 });
        gsap.to(travel, {
          p: 1,
          ease: "none",
          onUpdate: draw,
          scrollTrigger: {
            trigger: track,
            start: `top ${EYE_LINE * 100}%`,
            end: () => `top+=${height} ${EYE_LINE * 100}%`,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        const drift = { trigger: section, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo(".jt-sun", { y: -60 }, { y: 520, ease: "none", scrollTrigger: drift });
        gsap.fromTo(".jt-moon", { y: 180 }, { y: -80, ease: "none", scrollTrigger: drift });

        gsap.utils.toArray<HTMLElement>(".jt-step", section).forEach((step, i) => {
          const wide = window.matchMedia("(min-width: 768px)").matches;
          const side = wide && i % 2 === 0 ? -1 : 1;
          const tl = gsap.timeline({
            scrollTrigger: { trigger: step, start: "top 78%", once: true },
          });
          tl.from(step.querySelector(".jt-card"), {
            x: wide ? side * 90 : 0,
            y: wide ? 0 : 50,
            rotation: wide ? side * 3 : 0,
            opacity: 0,
            duration: 1,
          });
          // The photo is uncovered from the bottom up while it settles into place.
          tl.from(
            step.querySelector(".jt-photo"),
            { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "power3.inOut" },
            0.15,
          ).from(step.querySelector(".jt-zoom"), { scale: 1.35, duration: 1.7, ease: "power2.out" }, 0.15);
        });

        return () => {
          moving = false;
          line.style.strokeDasharray = "";
          line.style.strokeDashoffset = "";
          lamps.forEach((lamp) => (lamp.dataset.lit = "true"));
        };
      });

      return () => observer.disconnect();
    },
    { scope: root, dependencies: [steps.length] },
  );

  return (
    <section
      ref={root}
      data-lit="true"
      className="group/night relative isolate overflow-hidden bg-[linear-gradient(180deg,#f1e3cc_0%,#f6dcb0_18%,#f3b878_36%,#dd7a45_52%,#8c3a2a_66%,#3a1a1a_80%,#17100b_100%)] pt-12 md:pt-16"
    >
      {/* Sky */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="jt-sun absolute top-[16%] right-[6%] size-28 rounded-full bg-[#ffe2a8] shadow-[0_0_90px_40px_rgb(255_214_140/0.75)] md:right-[12%] md:size-44" />
        <div className="absolute inset-x-0 bottom-0 h-[34%]">
          {STARS.map(([x, y, size], i) => (
            <span
              key={x}
              className="absolute rounded-full bg-[#ffe9c2] motion-safe:animate-pulse"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: size,
                height: size,
                animationDelay: `${(i % 5) * 0.45}s`,
                animationDuration: `${2.4 + (i % 4) * 0.6}s`,
              }}
            />
          ))}
          <div className="jt-moon absolute top-[38%] right-[9%] size-14 rounded-full bg-[#fbeccb] shadow-[0_0_60px_14px_rgb(251_236_203/0.35)] md:top-[22%] md:right-[16%] md:size-24">
            <span className="absolute top-[22%] left-[26%] size-[18%] rounded-full bg-[#e6d3ab]" />
            <span className="absolute top-[52%] left-[56%] size-[24%] rounded-full bg-[#e6d3ab]" />
          </div>
        </div>
      </div>

      <div className="container-x">{heading}</div>

      <div className="jt-track relative mt-5 md:mt-6">
        <svg
          aria-hidden="true"
          className="jt-svg pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
        >
          {/* Dark thread by day, glowing thread by night. */}
          <defs>
            <linearGradient id="jt-thread" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1800">
              <stop offset="0" stopColor="#8c2f1b" />
              <stop offset="0.3" stopColor="#8c2f1b" />
              <stop offset="0.5" stopColor="#ffd894" />
              <stop offset="1" stopColor="#f4b26b" />
            </linearGradient>
          </defs>
          <path
            className="jt-base"
            stroke="#fbf6ee"
            strokeOpacity="0.55"
            strokeWidth="3"
            strokeDasharray="2 10"
            strokeLinecap="round"
          />
          <path className="jt-line" stroke="url(#jt-thread)" strokeWidth="9" strokeLinecap="round" />
        </svg>

        <div className="container-x">
          <ol className="relative mx-auto max-w-4xl pt-8">
            {steps.map((step, i) => {
              const photo = PHOTOS[i % PHOTOS.length];
              const left = i % 2 === 0;
              return (
                <li
                  key={step.title}
                  data-lit="true"
                  className="jt-step group/step relative grid grid-cols-[2.75rem_1fr] items-center gap-4 pb-6 md:grid-cols-[1fr_4.5rem_1fr] md:gap-8 md:pb-0 md:not-first:-mt-36"
                >
                  <span
                    aria-hidden="true"
                    className="jt-node grid size-11 place-items-center rounded-full border-2 border-ivory bg-ivory font-bold text-maroon tabular-nums transition-[background-color,color,box-shadow,scale] duration-500 group-data-[lit=true]/step:scale-110 group-data-[lit=true]/step:bg-maroon group-data-[lit=true]/step:text-ivory group-data-[lit=true]/step:shadow-[0_0_0_8px_rgb(244_178_107/0.35),0_0_34px_8px_rgb(255_200_120/0.7)] md:col-start-2 md:row-start-1 md:size-14 md:justify-self-center md:text-lg"
                  >
                    {pad2(i + 1)}
                  </span>
                  <article
                    className={cn(
                      "jt-card overflow-hidden rounded-2xl bg-ivory shadow-warm-lg md:row-start-1",
                      left ? "md:col-start-1" : "md:col-start-3",
                    )}
                  >
                    <div className="jt-photo relative aspect-[16/9] overflow-hidden md:aspect-[16/10]">
                      <div className="jt-zoom absolute inset-0">
                        <Image
                          src={photo.src}
                          alt={tx(photo.alt, locale)}
                          fill
                          placeholder="blur"
                          sizes="(min-width: 1024px) 460px, (min-width: 768px) 44vw, 85vw"
                          className={cn(
                            "object-cover transition-transform duration-1000 ease-out-expo motion-safe:group-hover/step:scale-105",
                            photo.focus,
                          )}
                        />
                      </div>
                    </div>
                    <div className="p-4 md:p-5">
                      <h3 className="font-serif text-xl font-medium text-ink md:text-2xl">{step.title}</h3>
                      <p className="mt-1 text-[0.95rem] leading-relaxed text-pretty text-ink-soft">
                        {step.text}
                      </p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Village at night; the light ends its journey in the middle house. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 380"
          preserveAspectRatio="xMidYMax slice"
          className="relative mt-4 block h-44 w-full overflow-visible md:mt-0 md:h-60"
        >
          <defs>
            <radialGradient id="jt-warm">
              <stop offset="0" stopColor="#ffc873" stopOpacity="0.75" />
              <stop offset="1" stopColor="#e8761e" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d="M0 300C220 230 420 270 640 262S1080 220 1290 262s230 10 310-4v122H0Z" fill="#2b1712" />
          <g fill="#0d0806">
            <path d="M250 330v-70l55-44 55 44v70ZM400 330v-52h96v52ZM1110 330v-60h110v60ZM1250 330v-74l52-42 52 42v74Z" />
            <path d="M540 330v-86h7v86ZM544 176c42 0 54 82 0 82s-42-82 0-82ZM1060 330v-70h7v70ZM1064 196c36 0 46 72 0 72s-36-72 0-72Z" />
            <path d="M0 326c300-18 560-4 800-4s540-14 800 4v54H0Z" />
          </g>
          <g
            className="opacity-20 transition-opacity delay-300 duration-1000 group-data-[lit=true]/night:opacity-100"
            fill="#ffc873"
          >
            <path d="M293 270h24v24h-24ZM422 294h18v18h-18ZM456 294h18v18h-18ZM1134 290h20v20h-20ZM1176 290h20v20h-20ZM1290 268h24v24h-24Z" />
          </g>
          <circle
            cx="800"
            cy="262"
            r="210"
            fill="url(#jt-warm)"
            className="opacity-0 transition-opacity duration-1000 group-data-[lit=true]/night:opacity-100"
          />
          <path d="M706 328v-96l94-74 94 74v96Z" fill="#3a1c12" />
          <path
            d="M690 240l110-88 110 88"
            stroke="#8c2f1b"
            strokeWidth="14"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="opacity-15 transition-opacity duration-700 group-data-[lit=true]/night:opacity-100">
            <path className="jt-door" d="M780 328v-58a20 20 0 0 1 40 0v58Z" fill="#ffd894" />
            <path d="M728 258h30v32h-30ZM842 258h30v32h-30Z" fill="#ffc873" />
          </g>
          <path d="M743 258v32M728 274h30M857 258v32M842 274h30" stroke="#3a1c12" strokeWidth="3" />
        </svg>

        <span
          aria-hidden="true"
          className="jt-light invisible absolute top-0 left-0 -mt-3 -ml-3 size-6 rounded-full bg-[#fff3d6] opacity-0 shadow-[0_0_0_5px_rgb(255_200_115/0.55),0_0_36px_14px_rgb(255_170_70/0.75)]"
        />
      </div>
    </section>
  );
}
