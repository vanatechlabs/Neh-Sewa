"use client";

import { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { mainNav } from "@/data/nav";
import { useScrollDirection } from "@/hooks/useScrollDirection";
import { Button } from "@/components/ui/Button";
import { FullLogo } from "@/components/ui/Logo";
import { MagneticButton } from "@/components/ui/MagneticButton";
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
                "shrink-0 self-start rounded-md transition-[margin] duration-500 ease-out-expo",
                pill ? "mt-0.5" : "mt-2",
              )}
            >
              <FullLogo
                locale={locale}
                tone={pill ? "dark" : "light"}
                priority
                height={pill ? 60 : 84}
                className="transition-[width,height] duration-500 ease-out-expo"
              />
            </Link>

            <ul className="hidden items-center gap-2.5 xl:flex">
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
                      className={cn(
                        "group/link relative block px-3 py-2 text-[0.92rem] font-medium tracking-[-0.01em] transition-colors duration-300",
                        pill
                          ? "text-ink/75 hover:text-saffron-deep"
                          : "text-ivory/90 [text-shadow:0_1px_12px_rgb(0_0_0/0.55)] hover:text-ember",
                        active && (pill ? "text-ink" : "text-ivory"),
                      )}
                    >
                      {t(item.key)}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-3 -bottom-0.5 h-0.5 origin-center rounded-full bg-saffron transition-transform duration-300 ease-out-expo",
                          active ? "scale-x-100" : "scale-x-0 group-hover/link:scale-x-100",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2.5">
              <LanguageSwitch tone={pill ? "dark" : "light"} className="hidden sm:inline-flex" />
              <MagneticButton className="hidden sm:inline-flex" strength={0.2}>
                <Button href="/donate" size="sm" variant="donate">
                  {tc("donate")}
                </Button>
              </MagneticButton>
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
