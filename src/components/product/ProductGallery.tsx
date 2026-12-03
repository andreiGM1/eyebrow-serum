'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ZoomIn, ShieldCheck, Sparkles, Droplets, ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });

  // Touch swipe gesture tracking for mobile viewports
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  const minSwipeDistance = 40;

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsZoomed(false);
    setTouchEndX(null);
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && selectedIndex < images.length - 1) {
      setSelectedIndex((prev) => prev + 1);
    }
    if (isRightSwipe && selectedIndex > 0) {
      setSelectedIndex((prev) => prev - 1);
    }
  };

  const activeImage = images[selectedIndex] || '/images/mag-evergrow-bottle.png';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePosition({ x, y });
  };

  return (
    <div className="space-y-4">
      {/* Main Apple-Clean Image Frame with Edge-to-Edge Zoom & Hover Inspect */}
      <div
        className="relative aspect-square w-full rounded-3xl overflow-hidden bg-[#F5F5F7] dark:bg-[#1C1C1E] cursor-crosshair group touch-manipulation select-none"
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <Image
          src={activeImage}
          alt={productName}
          fill
          priority
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 640px"
          className={`object-cover object-center transition-transform duration-300 ease-out ${
            isZoomed ? 'scale-150' : 'scale-[1.06]'
          }`}
          style={
            isZoomed
              ? {
                  transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                }
              : undefined
          }
        />

        {/* Minimalist Floating Pills */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none z-10">
          <div className="px-3 py-1.5 rounded-full bg-white/85 dark:bg-black/65 backdrop-blur-md text-[11px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-1.5 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
            <span>100% Extracte Botanice</span>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-white/85 dark:bg-black/65 backdrop-blur-md text-[11px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-1.5 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Fără Prostaglandine</span>
          </div>
        </div>

        {/* Swipe arrow controls on mobile */}
        {images.length > 1 && (
          <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none sm:hidden z-10">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (selectedIndex > 0) setSelectedIndex(selectedIndex - 1);
              }}
              disabled={selectedIndex === 0}
              className={`w-9 h-9 rounded-full bg-white/90 dark:bg-black/75 backdrop-blur-md flex items-center justify-center shadow-md pointer-events-auto transition-opacity active:scale-95 ${
                selectedIndex === 0 ? 'opacity-0 pointer-events-none' : 'opacity-90'
              }`}
              aria-label="Imaginea anterioară"
            >
              <ChevronLeft className="w-4 h-4 text-[#1D1D1F] dark:text-white" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (selectedIndex < images.length - 1) setSelectedIndex(selectedIndex + 1);
              }}
              disabled={selectedIndex === images.length - 1}
              className={`w-9 h-9 rounded-full bg-white/90 dark:bg-black/75 backdrop-blur-md flex items-center justify-center shadow-md pointer-events-auto transition-opacity active:scale-95 ${
                selectedIndex === images.length - 1 ? 'opacity-0 pointer-events-none' : 'opacity-90'
              }`}
              aria-label="Imaginea următoare"
            >
              <ChevronRight className="w-4 h-4 text-[#1D1D1F] dark:text-white" />
            </button>
          </div>
        )}

        {/* Subtle Zoom Indicator (Desktop) */}
        <div className="hidden sm:flex items-center justify-center absolute bottom-4 right-4 w-9 h-9 rounded-full bg-white/85 dark:bg-black/65 backdrop-blur-md text-[#1D1D1F] dark:text-[#F5F5F7] opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none shadow-sm">
          <ZoomIn className="w-4 h-4" />
        </div>
      </div>

      {/* Apple Pagination Dots / Thumbnails */}
      {images.length > 1 && (
        <>
          <div className="flex sm:hidden items-center justify-center gap-2 py-1">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  selectedIndex === idx
                    ? 'w-6 bg-[#0071E3] dark:bg-[#2997FF]'
                    : 'w-2 bg-[#D2D2D7] dark:bg-white/25'
                }`}
                aria-label={`Vezi imaginea ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar touch-manipulation">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative min-w-[64px] min-h-[64px] sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[#F5F5F7] dark:bg-[#1C1C1E] transition-all flex-shrink-0 active:scale-95 cursor-pointer border ${
                  selectedIndex === idx
                    ? 'border-[#0071E3] ring-2 ring-[#0071E3]/30'
                    : 'border-[#D2D2D7] dark:border-white/15 opacity-70 hover:opacity-100'
                }`}
                aria-label={`Selectează imaginea ${idx + 1}`}
              >
                <Image
                  src={img}
                  alt={`${productName} miniatură ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover scale-[1.06]"
                />
              </button>
            ))}
          </div>
        </>
      )}

      {/* Clean Technical Formula Footnote */}
      <div className="px-4 py-3 rounded-2xl bg-[#F5F5F7] dark:bg-[#1C1C1E] text-xs text-[#6E6E73] dark:text-[#A1A1A6] flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 min-w-0">
          <Droplets className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF] flex-shrink-0" />
          <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
            100% lipide presate la rece • Zero apă adăugată
          </span>
        </span>
        <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1A6] flex-shrink-0">
          ISO 22716 GMP
        </span>
      </div>
    </div>
  );
}
