"use client";

import { useEffect, useRef } from "react";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

interface SuccessProps {
  title: string;
  text: string;
  note?: string;
  action?: { label: string; onClick: () => void };
}

/** Animated tick with a calm confirmation. Focus moves to the heading. */
export function Success({ title, text, note, action }: SuccessProps) {
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline()
          .fromTo(".ok-ring", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.7, ease: "power2.inOut" })
          .fromTo(
            ".ok-tick",
            { drawSVG: "0%" },
            { drawSVG: "100%", duration: 0.45, ease: "power3.out" },
            "-=0.15",
          )
          .fromTo(".ok-badge", { scale: 0.85 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.5)" }, "<")
          .fromTo(
            ".ok-copy > *",
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, stagger: 0.08, duration: 0.6 },
            "-=0.3",
          );
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      role="status"
      className="rounded-[28px] border border-leaf/25 bg-leaf/[0.06] p-8 text-center md:p-12"
    >
      <svg viewBox="0 0 96 96" aria-hidden="true" className="ok-badge mx-auto size-24 text-leaf">
        <circle
          className="ok-ring"
          cx="48"
          cy="48"
          r="42"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          className="ok-tick"
          d="M30 49.5 42.5 62 67 35"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="ok-copy mx-auto mt-6 max-w-lg">
        <h2 ref={heading} tabIndex={-1} className="text-3xl font-extrabold text-ink outline-none">
          {title}
        </h2>
        <p className="mt-3 text-lg text-ink">{text}</p>
        {note && <p className="mt-3 text-sm text-ink-soft">{note}</p>}
        {action && (
          <Button variant="outline" className="mt-8" onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </div>
    </div>
  );
}

interface FailureProps {
  title: string;
  text: string;
  detail?: string;
  whatsapp?: string | null;
  whatsappLabel: string;
}

/** Shown when the email could not be sent: never a dead end, always WhatsApp. */
export function Failure({ title, text, detail, whatsapp, whatsappLabel }: FailureProps) {
  return (
    <div role="alert" className="rounded-[22px] border border-maroon/25 bg-maroon/[0.06] p-6">
      <p className="flex items-center gap-2 text-lg font-extrabold text-maroon">
        <CircleAlert aria-hidden="true" className="size-5" />
        {title}
      </p>
      {detail && <p className="mt-2 font-semibold text-ink">{detail}</p>}
      <p className="mt-1 text-ink-soft">{text}</p>
      {whatsapp && (
        <Button href={whatsapp} variant="leaf" className="mt-5" icon={<WhatsAppIcon className="size-5" />}>
          {whatsappLabel}
        </Button>
      )}
    </div>
  );
}
