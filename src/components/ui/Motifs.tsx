import { cn } from "@/lib/utils";

/** Concentric rings of dots, like a rangoli drawn with a fingertip. */
export function RangoliDots({ className, rings = 4 }: { className?: string; rings?: number }) {
  const circles = Array.from({ length: rings }, (_, i) => 30 + i * 22);
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none", className)}
    >
      {circles.map((r, i) => (
        <circle
          key={r}
          cx="100"
          cy="100"
          r={r}
          stroke="currentColor"
          strokeWidth={i % 2 === 0 ? 3.2 : 2.2}
          strokeLinecap="round"
          strokeDasharray={`0 ${i % 2 === 0 ? 9 : 7}`}
          opacity={1 - i * 0.16}
        />
      ))}
      <circle cx="100" cy="100" r="6" fill="currentColor" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <path
          key={deg}
          d="M100 82c5-8 5-18 0-26c-5 8-5 18 0 26Z"
          fill="currentColor"
          opacity="0.55"
          transform={`rotate(${deg} 100 100)`}
        />
      ))}
    </svg>
  );
}

/** Diagonal weave, like the stripes of a winter blanket. Fills its parent. */
export function WovenPattern({ className, id = "weave" }: { className?: string; id?: string }) {
  return (
    <svg aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <defs>
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="28" fill="currentColor" opacity="0.5" />
          <rect width="28" height="3" fill="currentColor" opacity="0.8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Soft warm glow, like a diya seen through a window. */
export function DiyaGlow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute rounded-full bg-[radial-gradient(circle,rgb(244_178_107/0.55)_0%,rgb(232_118_30/0.18)_35%,transparent_70%)] blur-2xl",
        className,
      )}
    />
  );
}

/** A thin wavy divider with a knot in the middle. */
export function ThreadDivider({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-6 w-full", className)}
      preserveAspectRatio="none"
    >
      <path
        d="M0 12c40 0 60-8 100-8s60 16 100 16 60-16 100-16 60 8 100 8"
        stroke="currentColor"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="200" cy="20" r="3" fill="currentColor" />
    </svg>
  );
}
