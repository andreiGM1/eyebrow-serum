'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Heart,
  Award,
  RotateCcw,
  FileText,
} from 'lucide-react';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '@/lib/data';
import ProductCard from '@/components/product/ProductCard';
import EditorialHero from '@/components/home/EditorialHero';
import BotanicalIngredientsSection from '@/components/home/BotanicalIngredientsSection';

export default function HomePage() {
  const featuredProducts = INITIAL_PRODUCTS.filter((p) => p.is_featured);

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-obsidian-950 text-stone-900 dark:text-foreground overflow-x-clip transition-colors">
      
      {/* 1. CINEMATIC EDITORIAL SCROLL-DRIVEN MASK HERO */}
      <EditorialHero />

      {/* 2. CLARITY STRIP */}
      <section className="py-12 sm:py-16 bg-white/95 dark:bg-obsidian-900/95 border-b border-stone-200 dark:border-zinc-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-stone-800 dark:text-zinc-200">
          
          <div className="flex items-start gap-4 p-2">
            <div className="w-12 h-12 rounded-2xl bg-teal-800/10 border border-teal-700/20 flex items-center justify-center text-teal-800 dark:text-teal-300 flex-shrink-0">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg sm:text-xl text-stone-950 dark:text-white">
                Blând cu ochii sensibili
              </h3>
              <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 mt-1 leading-relaxed">
                Fără prostaglandine, fără usturime și fără pleoape înnegrite.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-2">
            <div className="w-12 h-12 rounded-2xl bg-teal-800/10 border border-teal-700/20 flex items-center justify-center text-teal-800 dark:text-teal-300 flex-shrink-0">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg sm:text-xl text-stone-950 dark:text-white">
                Aplicare în 30 de secunde
              </h3>
              <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 mt-1 leading-relaxed">
                Masaj ușor seara, cu absorbție rapidă și zero urme grase.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-2">
            <div className="w-12 h-12 rounded-2xl bg-teal-800/10 border border-teal-700/20 flex items-center justify-center text-teal-800 dark:text-teal-300 flex-shrink-0">
              <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg sm:text-xl text-stone-950 dark:text-white">
                Garanție 30 de zile
              </h3>
              <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 mt-1 leading-relaxed">
                Retur fără bătăi de cap. Plată cu cardul sau ramburs la livrare.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 3. CATEGORIES OVERVIEW */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-950 dark:text-white">
              Alege ritualul potrivit.
            </h2>
          </div>
          <Link
            href="/catalog"
            className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-1.5 group font-medium"
          >
            <span>Vezi toate produsele</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {INITIAL_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalog?category=${cat.slug}`}
              className="group bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 hover:border-teal-700/50 dark:hover:border-teal-400/50 rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-900/10 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-white group-hover:text-teal-800 dark:group-hover:text-teal-300 transition-colors leading-snug">
                  {cat.name}
                </h3>
                <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 mt-3 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-100 dark:border-zinc-800/80 flex items-center justify-between text-sm font-medium text-teal-800 dark:text-teal-300">
                <span>Explorează</span>
                <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS (BESTSELLERS) */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-950 dark:text-white">
              Produsele preferate.
            </h2>
          </div>
          <Link
            href="/catalog"
            className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-1.5 group font-medium"
          >
            <span>Vezi catalogul complet</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. INTERACTIVE BOTANICAL INGREDIENTS */}
      <BotanicalIngredientsSection />

      {/* 6. TRANSPARENCY, LAB STANDARDS & RISK-FREE GUARANTEES */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-600/20 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Standarde verificate &amp; Garanție completă</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-950 dark:text-white">
            Siguranță verificabilă. Zero compromisuri.
          </h2>
          <p className="text-base sm:text-lg text-stone-600 dark:text-zinc-300 leading-relaxed">
            Fără afirmații exagerate: formulă curată cu listă completă INCI, fabricație certificată ISO 22716 și retur garantat 30 de zile.
          </p>
        </div>

        {/* 4 Concrete Standards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10">
          {[
            { value: '0%', label: 'Hormoni sau prostaglandine' },
            { value: '100%', label: 'Lipide botanice presate la rece' },
            { value: 'ISO 22716', label: 'Certificare GMP de fabricație' },
            { value: '30 Zile', label: 'Garanție retur fără explicații' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 text-center space-y-1.5 shadow-sm"
            >
              <div className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight text-teal-800 dark:text-teal-400 tabular-nums">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-stone-600 dark:text-zinc-300">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* 3 Real Trust Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Award,
              title: 'Etichetă INCI 100% transparentă',
              text: 'Fiecare flacon conține exclusiv cele 4 uleiuri active declarate — fără apă, alcool, parabeni sau parfumuri sintetice care pot ustura ochii.',
              footer: 'Sigur pentru ochi sensibili',
            },
            {
              icon: FileText,
              title: 'Trasabilitate pe lot & Factură fiscală',
              text: 'Fiecare produs din sticlă brună anti-UV are cod de lot, termen de valabilitate clar și primești factură fiscală automată în cont și PDF.',
              footer: 'Control de calitate pe fiecare lot',
            },
            {
              icon: RotateCcw,
              title: 'Comandă fără risc oriunde în țară',
              text: 'Livrare 24–48h prin curier rapid sau în orice locker Easybox 24/7, cu plată securizată cu cardul, Google Pay ori ramburs la primire.',
              footer: 'Retur simplu timp de 30 de zile',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 hover:border-teal-700/40 p-7 rounded-2xl flex flex-col justify-between transition-all shadow-sm"
              >
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-2xl bg-teal-800/10 dark:bg-teal-400/10 flex items-center justify-center text-teal-800 dark:text-teal-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-stone-950 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 leading-relaxed">
                    {pillar.text}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{pillar.footer}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
