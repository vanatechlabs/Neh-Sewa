"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { heroSlides } from "@/data/hero";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { PRELOADED_EVENT } from "@/components/layout/Preloader";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { artSrc, cn, pad2, tx } from "@/lib/utils";

/** Seconds each slide stays before moving on. */
const DURATION = 6;

interface HeroApi {
  goTo: (index: number, dir: 1 | -1) => void;
  step: (dir: 1 | -1) => void;
  setRunning: (running: boolean) => void;
  setSound: (on: boolean) => void;
}

export function HeroCarousel() {
  const t = useTranslations("hero");
  const tm = useTranslations("meta");
  const locale = useLocale();
  const reduced = useReducedMotion();
  const total = heroSlides.length;

  const root = useRef<HTMLElement>(null);
  const api = useRef<HeroApi | null>(null);
  const runningRef = useRef(false);
  // The visitor wants sound unless they switch it off; browsers may still force mute until a click.
  const wantSound = useRef(true);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const [index, setIndex] = useState(0);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [inView, setInView] = useState(true);
  const [focusWithin, setFocusWithin] = useState(false);
  const [muted, setMuted] = useState(true);

  // Autoplay is off by default for reduced-motion visitors; the button can still start it.
  const playing = userPlaying ?? !reduced;
  const running = playing && inView && !focusWithin;

  useGSAP(
    (_context, contextSafe) => {
      const scope = root.current;
      if (!scope || !contextSafe) return;

      const hindi = locale === "hi";
      const hiddenWord = hindi ? { y: "0.5em", opacity: 0 } : { yPercent: 115 };
      const shownWord = hindi ? { y: 0, opacity: 1 } : { yPercent: 0 };
      const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const titles = gsap.utils.toArray<HTMLElement>(".hero-title", scope);
      const copies = gsap.utils.toArray<HTMLElement>(".hero-copy", scope);
      const medias = gsap.utils.toArray<HTMLElement>(".hero-media", scope);
      const zooms = gsap.utils.toArray<HTMLElement>(".hero-zoom", scope);
      const bars = gsap.utils.toArray<HTMLElement>(".hero-bar", scope);

      let current = 0;
      let busy = false;
      let started = false;
      let progress: gsap.core.Tween | null = null;
      let kenBurns: gsap.core.Tween | null = null;
      let splits: (SplitText | null)[] = [];
      const slideDuration = (i: number) => heroSlides[i]?.duration ?? DURATION;
      const videoAt = (i: number) => medias[i]?.querySelector("video") ?? null;

      copies.forEach((copy, i) => gsap.set(copy, { autoAlpha: i === current ? 1 : 0 }));

      if (motion) {
        // One entry per slide (text-less slides have no title, so null).
        splits = copies.map((copy) => {
          const el = copy.querySelector<HTMLElement>(".hero-title");
          return el
            ? SplitText.create(el, {
                type: "words",
                wordsClass: "split-word",
                ...(hindi ? {} : { mask: "words" as const }),
              })
            : null;
        });
        // Everything starts hidden; the intro (or a slide change) brings it in.
        splits.forEach((split) => split && gsap.set(split.words, hiddenWord));
        // The subtitle (.hero-text) stays visible from first paint: it is the LCP element.
        titles.forEach((title) => gsap.set(title, { opacity: 1 }));
        gsap.set(copies[current].querySelectorAll(".hero-fade:not(.hero-text)"), { opacity: 0, y: 24 });
        gsap.set(".hero-ui", { opacity: 0, y: 20 });
      } else {
        gsap.set(".hero-ui", { opacity: 1 });
      }

      // Browsers block sound until the visitor has clicked or tapped once on the site.
      // If that happens, keep playing muted; the sound button turns it on with one click.
      const playMutedFallback = (video: HTMLVideoElement) => {
        video.muted = true;
        setMuted(true);
        void video.play().catch(() => undefined);
      };
      const startVideo = (video: HTMLVideoElement) => {
        video.muted = !wantSound.current;
        setMuted(video.muted);
        video.play().catch(() => {
          if (!video.muted) playMutedFallback(video);
        });
      };

      const applyRunning = () => {
        // The current slide's video plays only while the slideshow runs and is on screen.
        const video = videoAt(current);
        if (video) {
          if (runningRef.current && started) {
            if (video.paused) video.play().catch(() => playMutedFallback(video));
          } else video.pause();
        }
        if (!progress) return;
        if (runningRef.current) progress.resume();
        else progress.pause();
      };

      let followVideo: (() => void) | null = null;
      const stopFollowing = () => {
        if (followVideo) gsap.ticker.remove(followVideo);
        followVideo = null;
      };

      const startProgress = (i: number) => {
        progress?.kill();
        progress = null;
        stopFollowing();
        gsap.set(bars, { scaleX: 0 });

        // Video slides play once from the start; the bar follows the video and the
        // slideshow moves on only when it ends.
        const video = videoAt(i);
        if (video) {
          video.loop = false;
          video.currentTime = 0;
          const bar = bars[i];
          followVideo = () => {
            if (video.duration) gsap.set(bar, { scaleX: video.currentTime / video.duration });
          };
          gsap.ticker.add(followVideo);
          video.onended = () => {
            if (current === i) goTo((i + 1) % total, 1);
          };
          if (runningRef.current && started) startVideo(video);
          else video.pause();
          return;
        }

        progress = gsap.fromTo(
          bars[i],
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: slideDuration(i),
            ease: "none",
            paused: true,
            onComplete: () => goTo((current + 1) % total, 1),
          },
        );
        applyRunning();
      };

      const goTo = contextSafe((next: number, dir: 1 | -1) => {
        const prev = current;
        if (next === prev || busy) return;
        busy = true;
        current = next;
        setIndex(next);

        medias.forEach((m, i) => {
          gsap.set(m, { zIndex: i === prev ? 1 : 0 });
          const video = videoAt(i);
          if (!video) return;
          if (i === next) video.currentTime = 0;
          else if (i !== prev) {
            video.onended = null;
            video.pause();
          }
        });

        if (!motion) {
          gsap.set(medias[next], { zIndex: 2, clipPath: "inset(0% 0% 0% 0%)" });
          gsap.set(copies[prev], { autoAlpha: 0 });
          gsap.set(copies[next], { autoAlpha: 1 });
          videoAt(prev)?.pause();
          busy = false;
          startProgress(next);
          return;
        }

        const tl = gsap.timeline({
          onComplete: () => {
            busy = false;
            gsap.set(zooms[prev], { xPercent: 0 });
            videoAt(prev)?.pause();
          },
        });

        // Media: clip-path wipe in the travel direction, with a Ken Burns zoom.
        tl.fromTo(
          medias[next],
          { zIndex: 2, clipPath: dir === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut" },
          0,
        );
        tl.to(zooms[prev], { xPercent: -dir * 8, duration: 1.3, ease: "power4.inOut" }, 0);
        kenBurns?.kill();
        // Ken Burns on stills only; a 720p video would just get blurry when zoomed.
        kenBurns = videoAt(next)
          ? gsap.fromTo(
              zooms[next],
              { xPercent: dir * 6 },
              { xPercent: 0, scale: 1, duration: 1.3, ease: "power4.out" },
            )
          : gsap.fromTo(
              zooms[next],
              { scale: 1.22, xPercent: dir * 6 },
              { scale: 1, xPercent: 0, duration: slideDuration(next) + 2, ease: "power2.out" },
            );

        // Copy: old words leave, new words arrive one by one.
        tl.to(
          splits[prev]?.words ?? [],
          {
            ...(hindi ? { y: "-0.4em", opacity: 0 } : { yPercent: -115 }),
            duration: 0.5,
            stagger: 0.02,
            ease: "power3.in",
          },
          0,
        );
        tl.to(
          copies[prev].querySelectorAll(".hero-fade"),
          { opacity: 0, y: -14, duration: 0.4, ease: "power2.in" },
          0,
        );
        tl.set(copies[prev], { autoAlpha: 0 }, 0.6);
        tl.set(copies[next], { autoAlpha: 1 }, 0.55);
        tl.fromTo(
          splits[next]?.words ?? [],
          hiddenWord,
          { ...shownWord, duration: 1, stagger: hindi ? 0.07 : 0.05, ease: "power4.out" },
          0.6,
        );
        tl.fromTo(
          copies[next].querySelectorAll(".hero-fade"),
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" },
          0.8,
        );

        startProgress(next);
      });

      const intro = contextSafe(() => {
        if (started) return;
        started = true;
        if (!motion) {
          startProgress(current);
          return;
        }
        gsap
          .timeline()
          .to(
            splits[current]?.words ?? [],
            { ...shownWord, duration: 1.2, stagger: hindi ? 0.08 : 0.06, ease: "power4.out" },
            0.15,
          )
          .to(
            copies[current].querySelectorAll(".hero-fade:not(.hero-text)"),
            { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 },
            0.5,
          )
          .to(".hero-ui", { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.75);
        if (!videoAt(current)) {
          kenBurns = gsap.fromTo(
            zooms[current],
            { scale: 1.18 },
            { scale: 1, duration: slideDuration(current) + 2, ease: "power1.out" },
          );
        }
        startProgress(current);
      });

      api.current = {
        goTo,
        step: (dir) => goTo((current + dir + total) % total, dir),
        setRunning: contextSafe(() => applyRunning()),
        setSound: (on) => {
          wantSound.current = on;
          const video = videoAt(current);
          if (!video) return;
          video.muted = !on;
          setMuted(video.muted);
          if (on && video.paused && runningRef.current) void video.play().catch(() => undefined);
        },
      };

      const html = document.documentElement;
      if (html.classList.contains("preloaded") || !html.classList.contains("motion-ok")) intro();
      else window.addEventListener(PRELOADED_EVENT, intro, { once: true });

      return () => {
        window.removeEventListener(PRELOADED_EVENT, intro);
        stopFollowing();
        api.current = null;
      };
    },
    { scope: root, dependencies: [locale, total] },
  );

  // Keep the timer in step with play/pause, visibility and keyboard focus.
  useEffect(() => {
    runningRef.current = running;
    api.current?.setRunning(running);
  }, [running]);

  // Pause the timer and the video while the hero is off screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = (dir: 1 | -1) => api.current?.step(dir);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("a, button")) return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1);
  };

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label={t("region")}
      onKeyDown={onKeyDown}
      onFocus={(e) => {
        // Pause for keyboard users only; clicking a control with the mouse should not stop the video.
        if ((e.target as Element).matches(":focus-visible")) setFocusWithin(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipe.current = null;
      }}
      data-cursor="drag"
      className="relative isolate flex min-h-[100svh] touch-pan-y flex-col overflow-hidden bg-night text-ivory"
    >
      <h1 className="sr-only">
        {tm("siteName")}: {tm("tagline")}
      </h1>

      {/* Media stack */}
      <div className="absolute inset-0 -z-20">
        {heroSlides.map((slide, i) => (
          <div
            key={slide.id}
            className="hero-media absolute inset-0 overflow-hidden"
            style={{
              clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 100%)",
              zIndex: i === 0 ? 1 : 0,
            }}
            aria-hidden="true"
          >
            <div className="hero-zoom absolute inset-0 will-change-transform">
              {slide.media.video ? (
                <video
                  className="h-full w-full object-cover"
                  src={slide.media.video}
                  poster={slide.media.src || artSrc(slide.media.art)}
                  muted
                  playsInline
                  preload={i === 0 ? "auto" : "metadata"}
                />
              ) : (
                <Artwork media={slide.media} className="h-full w-full bg-night" priority={i === 0} hideChip />
              )}
            </div>
            {/* A light, see-through tint on every slide, a soft shade under the navbar and the
                controls, and on text slides a little more on the left where the copy sits. */}
            <div className="absolute inset-0 bg-night/15" />
            <div className="absolute inset-x-0 top-0 h-44 bg-[linear-gradient(180deg,rgb(23_16_11/0.45),transparent)]" />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-[linear-gradient(0deg,rgb(23_16_11/0.7),transparent)]" />
            {!slide.textless && (
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(23_16_11/0.6)_0%,rgb(23_16_11/0.3)_45%,transparent_75%)]" />
            )}
          </div>
        ))}
      </div>

      <div className="container-x relative flex flex-1 flex-col justify-end pt-40 pb-8 md:pb-10 short:pt-36 short:pb-6">
        {/* Slide copy, stacked in one grid cell */}
        <div className="grid max-w-5xl [text-shadow:0_2px_24px_rgb(0_0_0/0.35)]">
          {heroSlides.map((slide, i) => {
            const active = i === index;
            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={t("slideOf", { current: i + 1, total })}
                aria-hidden={!active}
                inert={!active}
                className={cn("hero-copy col-start-1 row-start-1", i !== 0 && "invisible opacity-0")}
              >
                {slide.textless ? (
                  // Media-only slide (the opening video): the title is for screen readers.
                  <h2 className="sr-only">{tx(slide.title, locale)}</h2>
                ) : (
                  <>
                    <p data-animate={i === 0 ? "" : undefined} className="hero-fade eyebrow text-ember">
                      {tx(slide.eyebrow, locale)}
                    </p>
                    <h2
                      data-animate={i === 0 ? "" : undefined}
                      className="hero-title mt-6 text-hero font-extrabold text-balance hi:max-w-4xl short:mt-4"
                    >
                      {tx(slide.title, locale)}
                    </h2>
                    <p className="hero-fade hero-text mt-6 max-w-xl text-lg text-pretty text-sand/90 md:text-xl short:mt-4 short:md:text-lg">
                      {tx(slide.text, locale)}
                    </p>
                    <div
                      data-animate={i === 0 ? "" : undefined}
                      className="hero-fade mt-9 flex flex-wrap gap-3 short:mt-6"
                    >
                      <MagneticButton strength={0.2}>
                        <Button href={`/donate?cause=${slide.id}`} variant="donate" size="lg">
                          {t("ctaDonate")}
                        </Button>
                      </MagneticButton>
                      <Button href={slide.href} variant="ghost" size="lg">
                        {t("ctaLearn")}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-12 flex items-center justify-between gap-6 border-t border-ivory/20 pt-3 [text-shadow:0_1px_10px_rgb(0_0_0/0.6)] md:mt-16 short:md:mt-8">
          <div
            data-animate=""
            className="hero-ui flex flex-1 gap-3 sm:gap-6"
            role="group"
            aria-label={t("region")}
          >
            {heroSlides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => api.current?.goTo(i, i > index ? 1 : -1)}
                aria-current={i === index ? "true" : undefined}
                className="group flex min-w-0 flex-1 flex-col gap-2 text-left sm:max-w-56"
              >
                <span className="flex items-baseline gap-2 text-sm">
                  <span
                    className={cn(
                      "font-bold tabular-nums transition-colors",
                      i === index ? "text-ember" : "text-sand/60",
                    )}
                  >
                    {pad2(i + 1)}
                  </span>
                  <span
                    className={cn(
                      "sr-only truncate font-semibold transition-colors sm:not-sr-only sm:inline",
                      i === index ? "text-ivory" : "text-sand/60 group-hover:text-ivory",
                    )}
                  >
                    {tx(slide.eyebrow, locale)}
                  </span>
                </span>
                <span className="relative h-0.5 w-full overflow-hidden rounded-full bg-ivory/20">
                  <span
                    className="hero-bar absolute inset-0 origin-left bg-saffron"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
              </button>
            ))}
          </div>

          <div data-animate="" className="hero-ui flex shrink-0 items-center gap-2">
            {heroSlides[index]?.media.video && (
              <button
                type="button"
                onClick={() => api.current?.setSound(muted)}
                aria-label={muted ? t("soundOn") : t("soundOff")}
                aria-pressed={!muted}
                className="relative grid size-11 place-items-center rounded-full border border-ivory/25 transition-colors hover:bg-ivory hover:text-ink"
              >
                {muted && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-full border border-ember/70"
                  />
                )}
                {muted ? (
                  <VolumeX aria-hidden="true" className="size-4" />
                ) : (
                  <Volume2 aria-hidden="true" className="size-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setUserPlaying(!playing)}
              aria-label={playing ? t("pause") : t("play")}
              aria-pressed={!playing}
              className="grid size-11 place-items-center rounded-full border border-ivory/25 transition-colors hover:bg-ivory hover:text-ink"
            >
              {playing ? (
                <Pause aria-hidden="true" className="size-4" />
              ) : (
                <Play aria-hidden="true" className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={t("prev")}
              className="hidden size-11 place-items-center rounded-full border border-ivory/25 transition-colors hover:bg-ivory hover:text-ink sm:grid"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={t("next")}
              className="grid size-11 place-items-center rounded-full bg-ivory text-ink transition-colors hover:bg-saffron"
            >
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live={running ? "off" : "polite"}>
        {t("slideOf", { current: index + 1, total })}: {tx(heroSlides[index].title, locale)}
      </p>
    </section>
  );
}
