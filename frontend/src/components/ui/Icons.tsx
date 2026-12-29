import {
  Footprints,
  HandHeart,
  Heart,
  Shirt,
  ShieldCheck,
  Soup,
  Sprout,
  Stethoscope,
  Wheat,
  type LucideProps,
} from "lucide-react";
import type { CauseId, IconName } from "@/types";

type IconProps = { className?: string };

export function WhatsAppIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.23 8.23Zm4.51-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

function BlanketIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="4" width="18" height="6" rx="2" />
      <rect x="3" y="14" width="18" height="6" rx="2" />
      <path d="M7 7h.01M11 7h.01M15 7h.01M7 17h10" />
    </svg>
  );
}

function CoatIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M9 3 12 6l3-3 4 2.5L21 13l-3 1v7H6v-7l-3-1 2-7.5Z" />
      <path d="M12 6v15M9.5 13h.01M9.5 17h.01" />
    </svg>
  );
}

const lucideMap: Partial<Record<IconName, React.ComponentType<LucideProps>>> = {
  bowl: Soup,
  wheat: Wheat,
  shirt: Shirt,
  socks: Footprints,
  grass: Sprout,
  shield: ShieldCheck,
  heart: Heart,
  stethoscope: Stethoscope,
};

export function ItemIcon({ name, className }: { name: IconName; className?: string }) {
  if (name === "blanket") return <BlanketIcon className={className} />;
  if (name === "coat") return <CoatIcon className={className} />;
  const Icon = lucideMap[name] ?? HandHeart;
  return <Icon aria-hidden="true" className={className} />;
}

export function CauseIcon({ cause, className }: { cause: CauseId; className?: string }) {
  if (cause === "ann") return <Soup aria-hidden="true" className={className} />;
  if (cause === "vastra") return <BlanketIcon className={className} />;
  return <Sprout aria-hidden="true" className={className} />;
}
