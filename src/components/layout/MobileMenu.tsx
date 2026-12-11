"use client";

import { useEffect, useRef } from "react";
import { Phone, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { legalNav, mainNav } from "@/data/nav";
import { site } from "@/data/site";
import { useLenis } from "@/components/motion/SmoothScroll";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { FullLogo } from "@/components/ui/Logo";
import { RangoliDots } from "@/components/ui/Motifs";
import { LanguageSwitch } from "./LanguageSwitch";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn, telUrl, whatsappUrl } from "@/lib/utils";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/** Full-screen menu with large staggered links. */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const tf = useTranslations("floating");
  const locale = useLocale();
  const pathname = usePathname();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const tel = telUrl();
  const wa = whatsappUrl(tf("whatsappText"));

  // Lock scroll, focus the close button, close on Escape, keep focus inside.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    // Wait a frame so the dialog is visible (it fades in from visibility: hidden) before focusing.
    const focusFrame = requestAnimationFrame(() => closeBtn.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && root.current) {
        const focusables = root.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prev;
      lenis?.start();
      document.querySelector<HTMLElement>('button[aria-controls="mobile-menu"]')?.focus();
    };
  }, [open, onClose, lenis]);

  useGSAP(
    () => {
      if (!open) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".mm-link",
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: "power4.out", delay: 0.15 },
        );
        gsap.fromTo(".mm-foot", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.5 });
      });
    },
    { scope: root, dependencies: [open] },
  );

  return (
    <div
      ref={root}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={t("label")}
      inert={!open}
      data-lenis-prevent=""
      className={cn(
        "fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-night text-ivory xl:hidden",
        // Visible at once when opening (so focus can move in), hidden only after the wipe when closing.
        open
          ? "visible [clip-path:circle(150%_at_calc(100%_-_3rem)_3rem)] [transition:clip-path_700ms_var(--ease-out-expo),visibility_0s]"
          : "invisible [clip-path:circle(0%_at_calc(100%_-_3rem)_3rem)] [transition:clip-path_700ms_var(--ease-out-expo),visibility_0s_linear_700ms]",
      )}
    >
      <RangoliDots className="absolute -right-32 -bottom-32 size-[28rem] text-saffron/15" />
      <div className="container-x flex h-20 shrink-0 items-center justify-between pt-3">
        <Link href="/" onClick={onClose}>
          <FullLogo locale={locale} />
        </Link>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label={t("closeMenu")}
          className="grid size-12 place-items-center rounded-full border border-ivory/20 hover:bg-ivory hover:text-ink"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      <nav aria-label={t("label")} className="container-x relative flex-1 py-8">
        <ul className="space-y-1">
          {mainNav.map((item, i) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <li key={item.key} className="overflow-hidden">
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "mm-link flex items-baseline gap-4 py-1.5 font-serif text-[clamp(2rem,8.5vw,3.5rem)] leading-[1.1] font-medium tracking-tight hi:leading-[1.3]",
                    active ? "text-ember" : "text-ivory hover:text-ember",
                  )}
                >
                  <span className="text-sm font-bold text-sand/50 tabular-nums">0{i + 1}</span>
                  {t(item.key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mm-foot container-x relative shrink-0 space-y-6 border-t border-ivory/10 py-8">
        <div className="flex flex-wrap items-center gap-3">
          <Button href="/donate" variant="donate" size="lg" onClick={onClose}>
            {tc("donateNow")}
          </Button>
          <LanguageSwitch tone="light" size="lg" />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-sand/80">
          {tel && (
            <a href={tel} className="inline-flex items-center gap-2 hover:text-ivory">
              <Phone aria-hidden="true" className="size-4" />
              {site.owner.phoneDisplay}
            </a>
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-ivory"
            >
              <WhatsAppIcon className="size-4" />
              {tc("whatsappUs")}
            </a>
          )}
          {legalNav.map((item) => (
            <Link key={item.key} href={item.href} onClick={onClose} className="hover:text-ivory">
              {t(item.key)}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
