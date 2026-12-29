"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { mainNav } from "@/data/nav";
import { useScrollDirection } from "@/hooks/useScrollDirection";
import { Button } from "@/components/ui/Button";
import { FullLogo } from "@/components/ui/Logo";
import { RollText } from "@/components/ui/RollText";
import { LanguageSwitch } from "./LanguageSwitch";
import { MegaMenu } from "./MegaMenu";
import { MobileMenu } from "./MobileMenu";
import { cn } from "@/lib/utils";

/**
 * At the top: a full-width, transparent bar over the hero, with a large logo
 * that may hang a little below it.
 * Once you scroll: it morphs into a rounded, ivory floating pill (same height),
 * and the logo settles inside it. It stays visible in both scroll directions.
 */
export function Navbar() {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const { scrolled } = useScrollDirection(40);
  const [menuOpen, setMenuOpen] = useState(false);
  // The full-screen menu mounts after load (or on first tap) to keep hydration light.
  const [menuMounted, setMenuMounted] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close menus when the route changes (adjusting state during render, not in an effect).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setMegaOpen(false);
  }

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!window.matchMedia("(max-width: 1279px)").matches) return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => setMenuMounted(true));
    return () => cancel(id);
  }, []);

  const openMenu = () => {
    if (menuMounted) {
      setMenuOpen(true);
      return;
    }
    setMenuMounted(true);
    // Let the closed state paint once so the wipe can animate.
    requestAnimationFrame(() => requestAnimationFrame(() => setMenuOpen(true)));
  };

  const pill = scrolled; // shape: full-width bar → rounded pill

  // Gliding underline under the desktop links (moved directly, so hovering never re-renders).
  const listRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const targetRef = useRef<HTMLElement | null>(null); // the link the line is on (or heading to)
  const activeLink = () =>
    listRef.current?.querySelector<HTMLElement>("[data-nav-link][data-active]") ?? null;
  const glideTo = useCallback((link: HTMLElement | null) => {
    const list = listRef.current;
    const bar = barRef.current;
    if (!list || !bar) return;
    targetRef.current = link;
    if (!link) {
      bar.style.opacity = "0";
      bar.dataset.shown = "";
      return;
    }
    const inset = 12; // matches the links' px-3
    const box = list.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    const left = r.left - box.left + inset;
    const right = box.right - r.right + inset;
    if (!bar.dataset.shown) {
      // Appear in place the first time, then glide between links.
      bar.style.transition = "none";
      bar.style.left = `${left}px`;
      bar.style.right = `${right}px`;
      void bar.offsetWidth;
      bar.style.transition = "";
      bar.dataset.shown = "1";
    }
    // Inchworm: the edge in the direction of travel leads, the other edge follows,
    // so the line stretches toward the new link and then pulls in behind it.
    const goingRight = left > parseFloat(bar.style.left || "0");
    bar.style.transitionDelay = goingRight ? "110ms, 0ms, 0ms" : "0ms, 110ms, 0ms"; // left, right, opacity
    bar.style.left = `${left}px`;
    bar.style.right = `${right}px`;
    bar.style.opacity = "1";
  }, []);

  // Re-aim the line whenever the links can move: on load, after navigation, once fonts
  // load, on resize, and after the bar ↔ pill morph. It stays on the hovered link, if any.
  useEffect(() => {
    const settle = () => {
      const list = listRef.current;
      if (!list) return;
      glideTo(
        list.matches(":hover")
          ? targetRef.current
          : list.querySelector<HTMLElement>("[data-nav-link][data-active]"),
      );
    };
    settle();
    const afterMorph = window.setTimeout(settle, 550);
    void document.fonts?.ready.then(settle);
    window.addEventListener("resize", settle);
    return () => {
      window.clearTimeout(afterMorph);
      window.removeEventListener("resize", settle);
    };
  }, [pathname, locale, pill, glideTo]);

  useEffect(() => {
    if (!megaOpen) return;
    const onDown = (e: PointerEvent) => {
      const nav = document.getElementById("site-nav");
      if (nav && !nav.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [megaOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 z-[60] transition-[top,padding] duration-500 ease-out-expo",
          pill ? "top-3 px-3 sm:px-4" : "top-10 px-0",
        )}
      >
        <nav
          id="site-nav"
          aria-label={t("label")}
          className={cn(
            "relative mx-auto border transition-[max-width,border-radius,background-color,border-color,box-shadow,color] duration-500 ease-out-expo",
            pill ? "max-w-[84rem] rounded-[2.4rem]" : "max-w-full rounded-none",
            pill
              ? "border-ink/10 bg-ivory/90 text-ink shadow-[0_18px_50px_-20px_rgb(23_16_11/0.45)] backdrop-blur-xl"
              : "border-transparent bg-transparent text-ivory",
          )}
        >
          <div
            className={cn(
              "mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-6 transition-[padding] duration-500 ease-out-expo",
              pill ? "pr-2 pl-3 sm:pl-4" : "px-[clamp(1rem,4vw,3rem)]",
            )}
          >
            <Link
              href="/"
              className={cn(
                "flex shrink-0 items-center gap-4 self-start rounded-md transition-[margin] duration-500 ease-out-expo",
                pill ? "mt-1" : "mt-1.5",
              )}
            >
              <FullLogo
                locale={locale}
                tone={pill ? "dark" : "light"}
                priority
                height={pill ? 56 : 76}
                className="transition-[width,height] duration-500 ease-out-expo"
              />
              {/* Tagline: shown when there is room next to the links (or when they are folded away). */}
              <span className="hidden items-center gap-4 min-[1440px]:flex sm:max-xl:flex">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-10 w-px transition-colors duration-500",
                    pill ? "bg-ink/15" : "bg-ivory/40",
                  )}
                />
                <span
                  className={cn(
                    "text-[0.85rem] leading-[1.3] font-semibold tracking-[-0.005em] transition-colors duration-500",
                    pill ? "text-ink-soft" : "text-ivory [text-shadow:0_1px_10px_rgb(0_0_0/0.55)]",
                  )}
                >
                  {t("tagline1")}
                  <br />
                  {t("tagline2")}
                </span>
              </span>
            </Link>

            <ul
              ref={listRef}
              onPointerOver={(e) => glideTo((e.target as Element).closest<HTMLElement>("[data-nav-link]"))}
              onPointerLeave={() => glideTo(activeLink())}
              onFocus={(e) => glideTo((e.target as Element).closest<HTMLElement>("[data-nav-link]"))}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) glideTo(activeLink());
              }}
              className="relative hidden items-center gap-2.5 xl:flex"
            >
              {/* One underline that travels to the hovered link and returns to the current page. */}
              <span
                ref={barRef}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-0.5 left-0 h-[2.5px] rounded-full bg-[linear-gradient(90deg,#f7a552,#e8761e_55%,#c9471a)] opacity-0 shadow-[0_0_12px_rgb(232_118_30/0.65)] transition-[left,right,opacity] duration-[450ms] ease-out-expo"
              />
              {mainNav.map((item) => {
                if (item.key === "seva") {
                  return (
                    <MegaMenu
                      key={item.key}
                      open={megaOpen}
                      onOpenChange={setMegaOpen}
                      active={pathname.startsWith("/services")}
                      solid={pill}
                    />
                  );
                }
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      data-nav-link=""
                      data-active={active || undefined}
                      className={cn(
                        "group/nav relative block px-3 py-2 text-[0.92rem] font-medium tracking-[-0.01em] transition-colors duration-300",
                        pill ? "text-night" : "text-ivory/90 [text-shadow:0_1px_12px_rgb(0_0_0/0.55)]",
                        active && !pill && "text-ivory",
                      )}
                    >
                      <RollText
                        text={t(item.key)}
                        hoverClassName={pill ? "text-saffron-deep" : "text-ember"}
                        perLetter={locale !== "hi"}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2.5">
              <LanguageSwitch tone={pill ? "dark" : "light"} className="hidden sm:inline-flex" />
              <Button href="/donate" size="sm" variant="donate" className="hidden sm:inline-flex">
                {tc("donate")}
              </Button>
              <button
                type="button"
                onClick={openMenu}
                aria-expanded={menuOpen}
                aria-controls={menuMounted ? "mobile-menu" : undefined}
                aria-label={t("openMenu")}
                className={cn(
                  "grid size-11 place-items-center rounded-full border transition-colors duration-300 xl:hidden",
                  pill
                    ? "border-ink/15 text-ink hover:bg-ink hover:text-ivory"
                    : "border-ivory/30 bg-night/20 text-ivory backdrop-blur-md hover:bg-ivory hover:text-ink",
                )}
              >
                <Menu aria-hidden="true" className="size-5" />
              </button>
            </div>
          </div>
        </nav>
      </header>
      {menuMounted && <MobileMenu open={menuOpen} onClose={closeMenu} />}
    </>
  );
}
