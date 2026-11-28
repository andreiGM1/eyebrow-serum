'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowRight,
  Star,
  CheckCircle2,
  Droplets,
  Heart,
} from 'lucide-react';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '@/lib/data';
import ProductCard from '@/components/product/ProductCard';
import EditorialHero from '@/components/home/EditorialHero';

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

      {/* 5. CLEAN BOTANICAL INGREDIENTS */}
      <section className="py-20 sm:py-24 bg-[#F2F7F5] dark:bg-obsidian-900 border-y border-stone-200 dark:border-zinc-800 px-4 sm:px-6 lg:px-8 transition-colors">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-950 dark:text-white">
              4 ingrediente pure. Zero hormoni.
            </h2>
            <p className="text-base sm:text-lg text-stone-600 dark:text-zinc-300 leading-relaxed">
              Doar extracte botanice presate la rece, alese pentru densitate vizibilă fără iritații.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                title: 'Ricin Virgin',
                source: 'Presat la rece • 85–90% acid ricinoleic',
                desc: 'Sigilează cuticula firului și hrănește intens rădăcina pentru fire mai groase.',
              },
              {
                title: 'Rozmarin Bio',
                source: 'Distilat cu abur',
                desc: 'Stimulează circulația locală și trezește foliculii inactivi din zonele rare.',
              },
              {
                title: 'Jojoba Pură',
                source: 'Nerafinată',
                desc: 'Curăță delicat porii și redă elasticitatea naturală fără să încarce pielea.',
              },
              {
                title: 'Vitamina E',
                source: 'Antioxidant natural',
                desc: 'Protejează firele noi împotriva ruperii și a factorilor externi zilnici.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-obsidian-950 border border-stone-200 dark:border-zinc-800 p-7 rounded-2xl space-y-3 hover:border-teal-700/40 transition-colors shadow-sm"
              >
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-stone-900 dark:text-white">
                  {item.title}
                </h3>
                <span className="text-xs sm:text-sm text-teal-800 dark:text-teal-400 block font-semibold">
                  {item.source}
                </span>
                <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. VERIFIED REVIEWS & SOCIAL PROOF */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="flex items-center justify-center gap-1 text-amber-500 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-amber-500 text-amber-500" />
            ))}
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-950 dark:text-white">
            Rezultate reale.
          </h2>
          <p className="text-base sm:text-lg text-stone-600 dark:text-zinc-300">
            Peste 500 de cliente cu achiziție verificată.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              author: 'Elena R., București',
              text: 'Folosesc serul de 6 săptămâni. Golurile din sprâncene s-au umplut complet cu fire noi și nu ustură deloc ochii.',
            },
            {
              author: 'Andreea M., Cluj-Napoca',
              text: 'Cel mai mare plus este că nu conține prostaglandine. Nicio iritație, nicio pleoapă înnegrită — doar rezultate naturale.',
            },
            {
              author: 'Ioana V., Iași',
              text: 'Am comandat cura completă. Rezultatele sunt spectaculoase, nu mai am nevoie deloc de creion de sprâncene.',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 hover:border-teal-700/40 p-7 rounded-2xl flex flex-col justify-between transition-all hover:-translate-y-1 shadow-sm"
            >
              <div>
                <div className="flex text-amber-500 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <p className="text-base text-stone-700 dark:text-zinc-200 leading-relaxed italic">
                  &ldquo;{item.text}&rdquo;
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                <span className="font-serif font-bold text-sm sm:text-base text-stone-900 dark:text-white">
                  {item.author}
                </span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verificat
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
