'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Minimize2, ChevronDown } from 'lucide-react';

export default function EditorialHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const initialOverlayRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const expandedOverlayRef = useRef<HTMLDivElement>(null);

  const targetProgress = useRef(0);
  const currentProgress = useRef(0);
  const maskOffsetRef = useRef({ dx: 0, dy: 0 });

  useEffect(() => {
    let animId: number;
    let isRunning = true;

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

      if (Math.abs(diff) > 0.0003) {
        currentProgress.current += diff * 0.12;
      } else {
        currentProgress.current = targetProgress.current;
      }

      const p = currentProgress.current;

      // 1. GPU Scale Calculation:
      // The mask container stays centered in the hero and scales around the center of the eye (50.3%, 72.7%).
      // The video inside counter-scales by (1 / scale) and compensates the eye-to-viewport offset so it stays locked full-screen.
      const t = Math.min(1, Math.max(0, p / 0.68));
      const easeT = Math.pow(t, 1.65);
      const scale = 1.0 + easeT * 8.5;
      const invScale = 1 / scale;

      if (maskRef.current) {
        maskRef.current.style.transform = `translate3d(-50%, -50%, 0) scale3d(${scale}, ${scale}, 1)`;

        // Remove mask once completely off-screen to save composite pass
        if (p >= 0.72) {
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

      // 2. Initial Typography Opacity & Subtle Float-Up (Dissolves between 0 and 0.25)
      if (initialOverlayRef.current) {
        const initT = Math.min(1, Math.max(0, p / 0.25));
        const initOpacity = Math.max(0, 1 - initT);
        initialOverlayRef.current.style.opacity = String(initOpacity);
        initialOverlayRef.current.style.transform = `translate3d(0, ${-initT * 30}px, 0)`;
        initialOverlayRef.current.style.pointerEvents = initOpacity > 0.08 ? 'auto' : 'none';
      }

      // 3. Dark Scrim & Expanded Editorial Manifesto (Fades in between 0.50 and 0.80)
      const expT = Math.min(1, Math.max(0, (p - 0.50) / 0.30));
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
      window.removeEventListener('resize', updateMaskOffsets);
      window.removeEventListener('resize', updateTargetFromScroll);
      window.removeEventListener('scroll', updateTargetFromScroll);
    };
  }, []);

  const handleCollapse = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
      ref={containerRef}
      className="relative w-full h-[170dvh] bg-[#071513] text-white select-none"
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
            autoPlay
            loop
            muted
            playsInline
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

        {/* ──────── 3. INITIAL UNEXPANDED EDITORIAL OVERLAY ──────── */}
        <div
          ref={initialOverlayRef}
          className="absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-8 pt-24 sm:pt-28 pb-6 sm:pb-8"
          style={{ willChange: 'opacity, transform' }}
        >
          {/* Top Brand Title */}
          <div className="flex flex-col items-start max-w-full">
            <h1 className="font-sans font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter uppercase text-white leading-[0.88] scale-y-105 origin-left drop-shadow-md">
              EVERGREEN
            </h1>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2 text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#8DAFA0]">
              <span className="font-bold">BOTANICAL BIOLIPID</span>
              <span className="opacity-60">•</span>
              <span>EYEBROWS, LASHES &amp; ROOTS</span>
            </div>
          </div>

          {/* Bottom Bar: Scroll Hint + FILM Indicator */}
          <div className="flex items-end justify-between w-full">
            <div className="flex flex-col items-start">
              <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest pl-1">
                ↓ Scroll pentru a deschide
              </span>
            </div>

            <div className="text-right">
              <span className="font-sans font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter uppercase text-white leading-[0.85] block scale-y-105 drop-shadow-md">
                FILM
              </span>
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest flex items-center justify-end gap-1.5 mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                BOTANICAL 4K
              </span>
            </div>
          </div>
        </div>

        {/* ──────── 4. EXPANDED EDITORIAL OVERLAY (Manifesto & Flagship CTA) ──────── */}
        <div
          ref={expandedOverlayRef}
          className="absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-8 pt-24 sm:pt-28 pb-8 text-white pointer-events-none"
          style={{ opacity: 0, willChange: 'opacity, transform' }}
        >
          {/* Top: Editorial Manifesto Box */}
          <div className="max-w-2xl bg-black/50 backdrop-blur-md p-4 sm:p-6 rounded-2xl border border-white/15 self-start shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#8DAFA0] font-bold">
                SS2026 BOTANICAL BIOLIPID COLLECTION
              </span>
              <button
                onClick={handleCollapse}
                className="text-stone-300 hover:text-white text-xs font-mono flex items-center gap-1 uppercase tracking-wider p-1 cursor-pointer"
                title="Restrânge"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Restrânge</span>
              </button>
            </div>
            <p className="font-sans text-xs sm:text-sm md:text-base leading-relaxed tracking-wide text-stone-100 uppercase font-semibold">
              COLECȚIA NOASTRĂ BOTANICĂ REVELEAZĂ O NOUĂ REALITATE PENTRU REGENERAREA ȘI DENSITATEA FOLICULARĂ.
              MINIMALISM PUR, BIO-COMPATIBILITATE TOTALĂ ȘI ZERO HORMONI SINTETICI.
              EXTRACTE VIRGINE DE RICIN, ROZMARIN BIO-FERMENTAT ȘI ESTERI DE JOJOBA CE RESTRUCTUREAZĂ
              SPRÂNCENELE, GENELE ȘI PĂRUL ÎN FORMA LOR NATURALĂ PERFECTĂ.
            </p>
          </div>

          {/* Bottom: Direct Flagship Action Card */}
          <div className="w-full pt-2">
            <div className="p-3 sm:p-4 rounded-xl bg-black/75 backdrop-blur-md border border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xl">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block font-bold">
                  Seruri Active • Foliculi Sprâncene
                </span>
                <h3 className="font-serif font-bold text-base sm:text-lg text-white">
                  SER CREȘTERE SPRÂNCENE
                </h3>
                <p className="text-xs text-stone-300 font-sans mt-0.5 line-clamp-1 sm:line-clamp-none">
                  Activare foliculară în 30 de zile cu ricin virgin presat la rece și rozmarin bio-fermentat.
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-shrink-0">
                <Link
                  href="/product/evergrow-eyebrow-growth-serum-3ml"
                  className="min-h-[44px] px-5 py-2.5 rounded-lg bg-white hover:bg-stone-100 text-stone-950 font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl cursor-pointer"
                >
                  <span>Cumpără Acum</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={handleScrollToContent}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg bg-stone-900/80 hover:bg-stone-800 text-stone-200 border border-white/20 font-sans text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span>Continuă</span>
                  <ChevronDown className="w-4 h-4 animate-bounce" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
