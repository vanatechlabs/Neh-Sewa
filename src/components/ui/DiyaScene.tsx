"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/** Back to front, so nearer diyas overlap the ones behind. */
const DIYAS = [
  { x: 235, y: 650, s: 0.62 },
  { x: 565, y: 650, s: 0.62 },
  { x: 130, y: 775, s: 0.95 },
  { x: 670, y: 775, s: 0.95 },
  { x: 400, y: 800, s: 1.55 },
];
/** The big one is lit first, then the light spreads outwards. */
const LIGHTING_ORDER = [4, 2, 3, 0, 1];

/** Marigold strings: x position and number of flowers. */
const STRANDS = [
  { x: 70, n: 7 },
  { x: 180, n: 5 },
  { x: 290, n: 3 },
  { x: 400, n: 2 },
  { x: 510, n: 3 },
  { x: 620, n: 5 },
  { x: 730, n: 7 },
];

const SPARKS = [
  { x: 380, y: 640, r: 3 },
  { x: 425, y: 660, r: 2.2 },
  { x: 130, y: 690, r: 2.4 },
  { x: 670, y: 690, r: 2.4 },
  { x: 235, y: 590, r: 2 },
  { x: 565, y: 590, r: 2 },
  { x: 402, y: 620, r: 2.6 },
  { x: 655, y: 700, r: 1.8 },
];

/**
 * Night scene with marigold strings and diyas. The diyas are lit one by one
 * when the scene is first seen, then flicker while it is on screen.
 * Without motion it is a still picture with every diya already lit.
 */
export function DiyaScene({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const flames = q(".ds-flame");
        const glows = q(".ds-glow");
        // GSAP works out SVG origins itself; CSS `transform-box` would apply them twice.
        gsap.set([...flames, ...q(".ds-flicker")], { transformOrigin: "50% 100%" });
        gsap.set(glows, { transformOrigin: "50% 50%" });
        q(".ds-strand").forEach((el, i) => gsap.set(el, { svgOrigin: `${STRANDS[i].x} 0` }));

        const lit = <T,>(list: T[]) => LIGHTING_ORDER.map((i) => list[i]);

        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 65%", once: true } })
          .fromTo(
            lit(flames),
            { scale: 0 },
            { scale: 1, duration: 0.8, ease: "back.out(2.2)", stagger: 0.28 },
            0.1,
          )
          .fromTo(
            lit(glows),
            { opacity: 0, scale: 0.3 },
            { opacity: 1, scale: 1, duration: 1.3, ease: "power2.out", stagger: 0.28 },
            0.15,
          )
          .fromTo(q(".ds-floor"), { opacity: 0 }, { opacity: 1, duration: 2 }, 0.3);

        // Endless movement only runs while the scene is on screen.
        const loop = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            toggleActions: "play pause resume pause",
          },
        });
        q(".ds-flicker").forEach((el, i) => {
          loop.to(
            el,
            {
              keyframes: [
                { scaleX: 0.92, scaleY: 1.08, rotation: 2.5 },
                { scaleX: 1.05, scaleY: 0.94, rotation: -2 },
                { scaleX: 0.96, scaleY: 1.04, rotation: -3 },
                { scaleX: 1, scaleY: 1, rotation: 0 },
              ],
              duration: 1.9 + i * 0.23,
              ease: "sine.inOut",
              repeat: -1,
            },
            0,
          );
        });
        q(".ds-strand").forEach((el, i) => {
          loop.fromTo(
            el,
            { rotation: -1.6 },
            { rotation: 1.6, duration: 2.6 + (i % 3) * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true },
            0,
          );
        });
        q(".ds-spark").forEach((el, i) => {
          loop.fromTo(
            el,
            { x: 0, y: 0, opacity: 0 },
            {
              keyframes: {
                y: [0, -110, -230, -360],
                x: [0, i % 2 ? 16 : -16, i % 2 ? -10 : 12, i % 2 ? 22 : -20],
                opacity: [0, 0.95, 0.6, 0],
              },
              duration: 4.2 + (i % 4) * 0.7,
              ease: "none",
              repeat: -1,
              repeatDelay: 0.5,
            },
            2 + i * 0.65,
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden="true" className={cn("overflow-hidden bg-night", className)}>
      <svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
        <defs>
          <linearGradient id="ds-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a160e" />
            <stop offset="0.55" stopColor="#3a1c10" />
            <stop offset="1" stopColor="#5a2614" />
          </linearGradient>
          <radialGradient id="ds-glow">
            <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.85" />
            <stop offset="0.3" stopColor="#e8761e" stopOpacity="0.42" />
            <stop offset="1" stopColor="#e8761e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ds-clay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b5432a" />
            <stop offset="1" stopColor="#6e2414" />
          </linearGradient>
          <linearGradient id="ds-fire" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#e8761e" />
            <stop offset="0.5" stopColor="#ffc46b" />
            <stop offset="1" stopColor="#ffe9c2" />
          </linearGradient>
        </defs>

        <rect width="800" height="1000" fill="url(#ds-sky)" />
        <ellipse
          className="ds-floor"
          cx="400"
          cy="960"
          rx="560"
          ry="190"
          fill="url(#ds-glow)"
          opacity="0.8"
        />

        {/* Marigold strings */}
        {STRANDS.map(({ x, n }, s) => (
          <g key={x} className="ds-strand">
            <path d={`M${x} 0V${n * 46 + 26}`} stroke="#7f9c4b" strokeWidth="2" />
            {Array.from({ length: n }, (_, i) => {
              const color = (i + s) % 2 ? "#f2a127" : "#e8761e";
              return (
                <g key={i} transform={`translate(${x} ${24 + i * 46})`}>
                  <circle r="16" fill="none" stroke={color} strokeWidth="11" strokeDasharray="8.4 1.65" />
                  <circle r="13" fill={color} />
                  <circle r="7" fill="#8c2f1b" fillOpacity="0.35" />
                </g>
              );
            })}
            <path d={`M${x} ${n * 46 + 4}c14 14 14 32 0 48c-14-16-14-34 0-48Z`} fill="#5f8a3a" />
          </g>
        ))}

        {DIYAS.map(({ x, y, s }) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <circle className="ds-glow" cy="-50" r="190" fill="url(#ds-glow)" />
            <ellipse cy="80" rx="72" ry="10" fill="#17100b" fillOpacity="0.45" />
            <path d="M-92 0c8 52 48 80 92 80s84-28 92-80z" fill="url(#ds-clay)" />
            <path
              d="M-66 30h132"
              stroke="#f4b26b"
              strokeOpacity="0.8"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="0 14.6"
            />
            <path
              d="M-42 54h84"
              stroke="#fbf6ee"
              strokeOpacity="0.5"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="0 14"
            />
            <ellipse rx="92" ry="13" fill="#e8761e" />
            <ellipse rx="80" ry="8" fill="#5a2010" />
            <path d="M0 2v-14" stroke="#fbf6ee" strokeWidth="5" strokeLinecap="round" />
            <g className="ds-flame">
              <g className="ds-flicker">
                <path d="M0 -4c-27-20-20-58 0-98c20 40 27 78 0 98z" fill="url(#ds-fire)" />
                <path d="M0 -8c-12-12-9-32 0-52c9 20 12 40 0 52z" fill="#fffaf0" />
              </g>
            </g>
          </g>
        ))}

        <g fill="#ffd08a">
          {SPARKS.map(({ x, y, r }, i) => (
            <circle key={i} className="ds-spark" cx={x} cy={y} r={r} opacity="0" />
          ))}
        </g>
      </svg>
    </div>
  );
}
