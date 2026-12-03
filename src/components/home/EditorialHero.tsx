'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Star } from 'lucide-react';

export default function EditorialHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const initialOverlayRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const expandedOverlayRef = useRef<HTMLDivElement>(null);

  const targetProgress = useRef(0);
  const currentProgress = useRef(0);
  const maskOffsetRef = useRef({ dx: 0, dy: 0 });

  useEffect(() => {
    let animId: number;
    let isRunning = true;

    const videoEl = videoRef.current;
    const removeGestureListeners = () => {
      window.removeEventListener('touchstart', handleGesturePlay);
      window.removeEventListener('touchend', handleGesturePlay);
      window.removeEventListener('pointerdown', handleGesturePlay);
    };

    const tryPlayVideo = () => {
      if (!videoEl) return;
      videoEl.defaultMuted = true;
      videoEl.muted = true;
      videoEl.playsInline = true;
      videoEl.setAttribute('muted', '');
      videoEl.setAttribute('playsinline', '');
      videoEl.setAttribute('webkit-playsinline', '');

      if (videoEl.paused) {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              removeGestureListeners();
            })
            .catch(() => {
              // Autoplay blocked (e.g. iOS Low Power Mode) — gesture listeners stay armed
            });
        }
      } else {
        removeGestureListeners();
      }
    };

    function handleGesturePlay() {
      tryPlayVideo();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        tryPlayVideo();
      }
    };

    if (videoEl) {
      tryPlayVideo();
      videoEl.addEventListener('loadedmetadata', tryPlayVideo);
      videoEl.addEventListener('loadeddata', tryPlayVideo);
      videoEl.addEventListener('canplay', tryPlayVideo);
    }
    window.addEventListener('touchstart', handleGesturePlay, { passive: true });
    window.addEventListener('touchend', handleGesturePlay, { passive: true });
    window.addEventListener('pointerdown', handleGesturePlay, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const updateMaskOffsets = () => {
      if (!maskRef.current || !viewportRef.current) return;
      const mw = maskRef.current.offsetWidth;
      const mh = maskRef.current.offsetHeight;
      const ch = viewportRef.current.offsetHeight;
      // maskRef sits centered at left: 50%, top: 54% while zooming from (50.3%, 72.7%)
      maskOffsetRef.current = {
        dx: -0.003 * mw,
        dy: -(0.04 * ch + 0.227 * mh),
      };
    };

    const updateTargetFromScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const maxScroll = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      targetProgress.current = Math.min(1, scrolled / maxScroll);
    };

    updateMaskOffsets();
    updateTargetFromScroll();
    currentProgress.current = targetProgress.current;

    window.addEventListener('resize', updateMaskOffsets);
    window.addEventListener('resize', updateTargetFromScroll);
    window.addEventListener('scroll', updateTargetFromScroll, { passive: true });

    // GPU-accelerated 60/120 FPS transform loop (ZERO scroll blocking, ZERO React re-renders)
    const updateMotion = () => {
      if (!isRunning) return;

      const diff = targetProgress.current - currentProgress.current;

      if (Math.abs(diff) > 0.0002) {
        currentProgress.current += diff * 0.06;
      } else {
        currentProgress.current = targetProgress.current;
      }

      const p = currentProgress.current;

      // 1. GPU Scale Calculation:
      // The mask container stays centered in the hero and scales around the center of the eye (50.3%, 72.7%).
      // The video inside counter-scales by (1 / scale) and compensates the eye-to-viewport offset so it stays locked full-screen.
      const t = Math.min(1, Math.max(0, p / 0.72));
      const easeT = Math.pow(t, 1.5);
      const scale = 1.0 + easeT * 8.5;
      const invScale = 1 / scale;

      if (maskRef.current) {
        maskRef.current.style.transform = `translate3d(-50%, -50%, 0) scale3d(${scale}, ${scale}, 1)`;

        // Remove mask once completely off-screen to save composite pass
        if (p >= 0.76) {
          if (maskRef.current.style.webkitMaskImage !== 'none') {
            maskRef.current.style.webkitMaskImage = 'none';
            maskRef.current.style.maskImage = 'none';
          }
        } else {
          if (maskRef.current.style.webkitMaskImage !== 'url("/images/hero-user-mask.png")') {
            maskRef.current.style.webkitMaskImage = 'url(/images/hero-user-mask.png)';
            maskRef.current.style.maskImage = 'url(/images/hero-user-mask.png)';
          }
        }
      }

      if (videoRef.current) {
        const { dx, dy } = maskOffsetRef.current;
        videoRef.current.style.transform = `translate3d(-50%, -50%, 0) scale3d(${invScale}, ${invScale}, 1) translate3d(${dx}px, ${dy}px, 0)`;
      }

      // 2a. Bottom scroll hint fades out smoothly at the start of scroll (0 -> 0.14)
      if (scrollHintRef.current) {
        const hintOpacity = Math.max(0, 1 - Math.min(1, p / 0.14));
        scrollHintRef.current.style.opacity = String(hintOpacity);
      }

      // 2b. Centered EVERGREEN Title appears later during the zoom (0.12 -> 0.26) and disappears again (0.38 -> 0.54)
      if (initialOverlayRef.current) {
        let titleOpacity = 0;
        let titleY = 18;
        if (p >= 0.12 && p < 0.26) {
          const inT = (p - 0.12) / 0.14;
          titleOpacity = inT;
          titleY = (1 - inT) * 18;
        } else if (p >= 0.26 && p <= 0.38) {
          titleOpacity = 1;
          titleY = 0;
        } else if (p > 0.38 && p <= 0.54) {
          const outT = (p - 0.38) / 0.16;
          titleOpacity = 1 - outT;
          titleY = -outT * 24;
        }
        initialOverlayRef.current.style.opacity = String(titleOpacity);
        initialOverlayRef.current.style.transform = `translate3d(0, ${titleY}px, 0)`;
      }

      // 3. Dark Scrim & Expanded Flagship Serum Details (Fades in between 0.56 and 0.84)
      const expT = Math.min(1, Math.max(0, (p - 0.56) / 0.28));
      if (scrimRef.current) {
        scrimRef.current.style.opacity = String(expT);
      }
      if (expandedOverlayRef.current) {
        expandedOverlayRef.current.style.opacity = String(expT);
        expandedOverlayRef.current.style.transform = `translate3d(0, ${(1 - expT) * 20}px, 0)`;
        expandedOverlayRef.current.style.pointerEvents = expT > 0.5 ? 'auto' : 'none';
      }

      animId = requestAnimationFrame(updateMotion);
    };

    animId = requestAnimationFrame(updateMotion);

    return () => {
      isRunning = false;
      cancelAnimationFrame(animId);
      if (videoEl) {
        videoEl.removeEventListener('loadedmetadata', tryPlayVideo);
        videoEl.removeEventListener('loadeddata', tryPlayVideo);
        videoEl.removeEventListener('canplay', tryPlayVideo);
      }
      removeGestureListeners();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', updateMaskOffsets);
      window.removeEventListener('resize', updateTargetFromScroll);
      window.removeEventListener('scroll', updateTargetFromScroll);
    };
  }, []);

  const handleScrollToContent = () => {
    if (containerRef.current) {
      const next = containerRef.current.nextElementSibling;
      if (next) {
        next.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: containerRef.current.offsetHeight, behavior: 'smooth' });
      }
    }
  };

  return (
    <div
      id="editorial-hero"
      ref={containerRef}
      className="relative w-full h-[260dvh] bg-[#071513] text-white select-none"
    >
      <div
        ref={viewportRef}
        className="sticky top-0 w-full h-[100dvh] overflow-hidden"
      >
        {/* ──────── 1. GPU-ACCELERATED MASKED VIDEO CONTAINER ──────── */}
        <div
          ref={maskRef}
          className="absolute left-1/2 top-[54%] w-[min(88vw,560px)] aspect-[772/454] overflow-hidden pointer-events-none"
          style={{
            transform: 'translate3d(-50%, -50%, 0) scale3d(1, 1, 1)',
            transformOrigin: '50.3% 72.7%',
            WebkitMaskImage: 'url(/images/hero-user-mask.png)',
            WebkitMaskSize: '100% 100%',
            WebkitMaskPosition: 'center center',
            WebkitMaskRepeat: 'no-repeat',
            maskImage: 'url(/images/hero-user-mask.png)',
            maskSize: '100% 100%',
            maskPosition: 'center center',
            maskRepeat: 'no-repeat',
            willChange: 'transform',
          }}
        >
          <video
            ref={videoRef}
            src="/videos/evergreen-isle-hero.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            controls={false}
            x5-playsinline="true"
            className="absolute w-[100vw] h-[100dvh] min-w-[100vw] min-h-[100dvh] max-w-none max-h-none object-cover"
            style={{
              left: '50.3%',
              top: '72.7%',
              transform: 'translate3d(-50%, -50%, 0) scale3d(1, 1, 1) translate3d(calc(-0.003 * min(88vw, 560px)), calc(-4dvh - 0.227 * min(88vw, 560px) * 454 / 772), 0)',
              transformOrigin: '50% 50%',
              willChange: 'transform',
            }}
          >
            <source src="/videos/evergreen-isle-hero.mp4" type="video/mp4" />
          </video>
        </div>

        {/* ──────── 2. AMBIENT DARK LUXURY SCRIM ──────── */}
        <div
          ref={scrimRef}
          className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/40 to-black/90 pointer-events-none"
          style={{ opacity: 0, willChange: 'opacity' }}
        />

        {/* ──────── 3. DELAYED CENTERED BRAND TITLE (Fades in & out mid-zoom) ──────── */}
        <div
          ref={initialOverlayRef}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4 pointer-events-none"
          style={{ opacity: 0, willChange: 'opacity, transform' }}
        >
          <h1 className="font-sans font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter uppercase text-white leading-[0.88] scale-y-105 drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
            EVERGREEN
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-3 text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#A2C2B4] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            <span className="font-bold">BOTANICAL BIOLIPID</span>
            <span className="opacity-60">•</span>
            <span>EYEBROWS, LASHES &amp; ROOTS</span>
          </div>
        </div>

        {/* Bottom-Left Scroll Hint */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-6 left-4 sm:bottom-8 sm:left-8 z-20 pointer-events-none"
          style={{ willChange: 'opacity' }}
        >
          <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest">
            ↓ Scroll pentru a deschide
          </span>
        </div>

        {/* ──────── 4. EXPANDED EDITORIAL OVERLAY (Flagship Serum Details) ──────── */}
        <div
          ref={expandedOverlayRef}
          className="absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-8 pt-28 sm:pt-32 pb-6 sm:pb-8 text-white pointer-events-none"
          style={{ opacity: 0, willChange: 'opacity, transform' }}
        >
          {/* Top-Left: Apple-inspired Bold Flagship Serum Callout */}
          <div className="max-w-xl bg-black/30 backdrop-blur-md p-5 sm:p-7 rounded-2xl border border-white/10 self-start shadow-2xl space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em]">
              <span className="text-emerald-400 font-bold">SER ACTIV • 3 ML / 90 ZILE</span>
              <span className="text-white/25">•</span>
              <span className="text-amber-400 flex items-center gap-1 font-semibold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                4.96 (142)
              </span>
            </div>

            <h2 className="font-sans font-bold text-3xl sm:text-4xl md:text-[2.75rem] text-white tracking-tight leading-[1.05]">
              Lash &amp; Brow Serum.
            </h2>

            <p className="font-sans font-medium text-base sm:text-xl md:text-2xl text-stone-200 tracking-tight leading-snug">
              Până la 78% mai puțină cădere. 100% botanic, fără prostaglandine.
            </p>

            <p className="text-xs sm:text-sm text-stone-400 font-normal tracking-wide pt-0.5">
              Ricin virgin • Rozmarin bio • Jojoba • Vitamina E
            </p>
          </div>

          {/* Bottom: Apple-style Minimal Flagship Purchase Bar */}
          <div className="w-full pt-2">
            <div className="p-4 sm:px-7 sm:py-5 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-sans font-bold text-2xl sm:text-3xl text-white tracking-tight">
                    195 LEI
                  </span>
                  <span className="font-sans text-sm sm:text-base text-stone-400 line-through">
                    245 LEI
                  </span>
                  <span className="text-sm sm:text-base text-emerald-400 font-medium">
                    • Cură 90 zile
                  </span>
                </div>
                <p className="text-sm sm:text-base text-stone-300 font-sans">
                  Transport gratuit • Garanție 30 zile
                </p>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <Link
                  href="/product/mag-evergrow-lash-brow-serum-3ml"
                  className="min-h-[46px] px-6 py-3 rounded-full bg-white hover:bg-stone-100 text-stone-950 font-sans font-semibold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl cursor-pointer"
                >
                  <span>Cumpără acum</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={handleScrollToContent}
                  className="min-h-[46px] px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 font-sans font-medium text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span>Continuă</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
