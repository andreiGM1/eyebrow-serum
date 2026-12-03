'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

interface IngredientItem {
  title: string;
  source: string;
  desc: string;
  image: string;
}

const INGREDIENTS: IngredientItem[] = [
  {
    title: 'Ricin Virgin',
    source: 'Presat la rece • 85–90% acid ricinoleic',
    desc: 'Sigilează cuticula firului și hrănește intens rădăcina pentru fire mai groase.',
    image: '/images/ingredient-castor.jpg',
  },
  {
    title: 'Rozmarin Bio',
    source: 'Distilat cu abur',
    desc: 'Stimulează circulația locală și trezește foliculii inactivi din zonele rare.',
    image: '/images/ingredient-rosemary.jpg',
  },
  {
    title: 'Jojoba Pură',
    source: 'Nerafinată',
    desc: 'Curăță delicat porii și redă elasticitatea naturală fără să încarce pielea.',
    image: '/images/ingredient-jojoba.jpg',
  },
  {
    title: 'Vitamina E',
    source: 'Antioxidant natural',
    desc: 'Protejează firele noi împotriva ruperii și a factorilor externi zilnici.',
    image: '/images/ingredient-vitamin-e.jpg',
  },
];

export default function BotanicalIngredientsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  // Automatic background rotation on mobile and when desktop pointer is idle
  useEffect(() => {
    if (isHovering) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % INGREDIENTS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isHovering, activeIndex]);

  return (
    <section className="relative overflow-hidden py-24 sm:py-28 bg-[#071513] text-white border-y border-white/10 px-4 sm:px-6 lg:px-8">
      {/* Stacked Full-Bleed Dynamic Background Photos */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        {INGREDIENTS.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={item.title}
              className={`absolute inset-0 transition-all duration-700 ease-out ${
                isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              }`}
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="100vw"
                priority={idx === 0}
                className="object-cover object-center"
              />
            </div>
          );
        })}

        {/* Atmospheric Scrim so background photo stays lush while text stays crisp */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071513]/80 via-[#071513]/50 to-[#071513]/85" />
        <div className="absolute inset-0 bg-black/25" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white drop-shadow-sm">
            4 ingrediente pure. Zero hormoni.
          </h2>
          <p className="text-base sm:text-lg text-white/80 leading-relaxed">
            Doar extracte botanice presate la rece, alese pentru densitate vizibilă fără iritații.
          </p>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
          onMouseLeave={() => setIsHovering(false)}
        >
          {INGREDIENTS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={item.title}
                onMouseEnter={() => {
                  setIsHovering(true);
                  setActiveIndex(idx);
                }}
                onClick={() => setActiveIndex(idx)}
                className={`group rounded-2xl p-6 sm:p-7 space-y-4 border transition-all duration-300 cursor-pointer touch-manipulation backdrop-blur-md ${
                  isActive
                    ? 'bg-black/60 border-white/45 shadow-2xl -translate-y-1'
                    : 'bg-black/35 border-white/15 hover:bg-black/50 hover:border-white/30'
                }`}
              >
                {/* Compact Category Thumbnail Strip */}
                <div className="flex items-center justify-between gap-3">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/20 flex-shrink-0">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <span
                    className={`h-1.5 w-8 rounded-full transition-colors duration-300 ${
                      isActive ? 'bg-emerald-400' : 'bg-white/20'
                    }`}
                  />
                </div>

                <div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-white">
                    {item.title}
                  </h3>
                  <span className="text-xs sm:text-sm text-emerald-400 block font-semibold mt-1">
                    {item.source}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Mobile Auto-Cycle Progress Dots */}
        <div className="flex items-center justify-center gap-2 pt-1">
          {INGREDIENTS.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex ? 'w-7 bg-emerald-400' : 'w-2 bg-white/30'
              }`}
              aria-label={`Afișează ${item.title}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
