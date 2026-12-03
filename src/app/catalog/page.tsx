'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  SlidersHorizontal,
  ArrowUpDown,
  Search,
  RotateCcw,
  X,
  Check,
  ShoppingBag,
  ArrowRight,
  Star,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import { INITIAL_CATEGORIES } from '@/lib/data';
import { useProductsStore } from '@/lib/store/products-store';
import { useCart } from '@/lib/store/cart-context';

const FLAGSHIP_SERUM_ID = 'p1111111-1111-1111-1111-111111111111';
const SERUM_BUNDLE_CATEGORY_IDS = new Set([
  'c1111111-1111-1111-1111-111111111111', // Seruri Active
  'c3333333-3333-3333-3333-333333333333', // Pachete Tratament cu Ser
]);

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';

  const { products } = useProductsStore();
  const { addItem, openCart } = useCart();

  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [flagshipAdded, setFlagshipAdded] = useState(false);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileFilterOpen]);

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    if (slug === 'all') {
      router.push('/catalog', { scroll: false });
    } else {
      router.push(`/catalog?category=${slug}`, { scroll: false });
    }
  };

  const flagshipSerum = useMemo(
    () =>
      products.find((p) => p.id === FLAGSHIP_SERUM_ID) ||
      products.find((p) => p.slug === 'mag-evergrow-lash-brow-serum-3ml') ||
      products[0],
    [products]
  );

  // Filtered & sorted full list
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== 'all') {
          const cat = INITIAL_CATEGORIES.find((c) => c.slug === selectedCategory);
          if (cat && p.category_id !== cat.id) return false;
        }
        if (p.price > maxPrice) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            p.name.toLowerCase().includes(q) ||
            p.short_description.toLowerCase().includes(q) ||
            p.full_inci.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        // Always prioritize 3 ml flagship serum first when on featured sort
        if (a.id === FLAGSHIP_SERUM_ID) return -1;
        if (b.id === FLAGSHIP_SERUM_ID) return 1;
        return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
      });
  }, [products, selectedCategory, searchQuery, sortBy, maxPrice]);

  const activeFiltersCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (maxPrice < 500 ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0);

  const isDefaultCatalogView =
    selectedCategory === 'all' &&
    !searchQuery.trim() &&
    maxPrice === 500 &&
    sortBy === 'featured';

  // Split products below the 3 ml spotlight into:
  // 1) Other Serums & Treatment Packs
  // 2) Complementary Routine & Accessories
  const otherSerumsAndPacks = useMemo(
    () =>
      products.filter(
        (p) => p.id !== flagshipSerum?.id && SERUM_BUNDLE_CATEGORY_IDS.has(p.category_id)
      ),
    [products, flagshipSerum?.id]
  );

  const complementaryProducts = useMemo(
    () =>
      products.filter(
        (p) => p.id !== flagshipSerum?.id && !SERUM_BUNDLE_CATEGORY_IDS.has(p.category_id)
      ),
    [products, flagshipSerum?.id]
  );

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setMaxPrice(500);
    router.push('/catalog', { scroll: false });
  };

  const handleAddFlagship = () => {
    if (!flagshipSerum || flagshipSerum.stock <= 0) return;
    addItem(flagshipSerum, 1);
    setFlagshipAdded(true);
    setTimeout(() => {
      setFlagshipAdded(false);
      openCart();
    }, 550);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] py-8 sm:py-14 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto space-y-10 sm:space-y-14">
        {/* Clean Apple Catalog Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D2D2D7] dark:border-white/15">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] block">
              EVERGREEN &amp; ISLE • Catalog
            </span>
            <h1 className="font-sans text-3xl sm:text-5xl font-semibold tracking-tight">
              Formula principală și rutina completă.
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#6E6E73] dark:text-[#A1A1A6] max-w-md">
            Începe cu serul de 3 ml fără prostaglandine și completează tratamentul cu elixirul intensiv sau accesoriile dedicate.
          </p>
        </div>

        {/* FLAGSHIP SPOTLIGHT: SERUM 3 ML (Shown in default view or Serums view without restrictive filters) */}
        {flagshipSerum &&
          (selectedCategory === 'all' || selectedCategory === 'seruri-active') &&
          !searchQuery.trim() &&
          flagshipSerum.price <= maxPrice && (
            <section
              aria-label="Produsul principal - Ser 3 ml"
              className="bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-3xl overflow-hidden border border-[#D2D2D7]/70 dark:border-white/10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                {/* Left Image */}
                <div className="lg:col-span-5 relative aspect-square w-full bg-[#ECECEE] dark:bg-black/40 overflow-hidden">
                  <Image
                    src={flagshipSerum.images[0] || '/images/mag-evergrow-bottle.png'}
                    alt={flagshipSerum.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover scale-[1.06]"
                  />
                  <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 dark:bg-black/75 backdrop-blur-md text-[11px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] shadow-sm">
                    <Sparkles className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
                    <span>Produs Principal • Bestseller</span>
                  </div>
                </div>

                {/* Right Content */}
                <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 space-y-6">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      <span className="font-semibold text-[#BF4800] dark:text-[#FF9F0A] uppercase tracking-wider">
                        Cură 90 de zile • 3 ml
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-[#1D1D1F] dark:text-[#F5F5F7] font-medium">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {flagshipSerum.rating.toFixed(2)} ({flagshipSerum.review_count} recenzii)
                      </span>
                    </div>

                    <h2 className="font-sans text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">
                      {flagshipSerum.name}
                    </h2>

                    <p className="text-sm sm:text-base text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed max-w-2xl">
                      {flagshipSerum.short_description}
                    </p>
                  </div>

                  {/* Key Highlights */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                    {[
                      'Ricin Virgin (85–90% acid ricinoleic)',
                      'Rozmarin Bio & Jojoba presată la rece',
                      'Vitamina E activă fără prostaglandine',
                      'Aplicator roll-on precis din oțel',
                    ].map((point) => (
                      <div key={point} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>

                  {/* Price & Actions */}
                  <div className="pt-4 border-t border-[#D2D2D7] dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-sans text-3xl font-semibold tabular-nums">
                          {flagshipSerum.price.toFixed(2)} RON
                        </span>
                        {flagshipSerum.compare_at_price && (
                          <span className="text-sm text-[#6E6E73] line-through tabular-nums">
                            {flagshipSerum.compare_at_price.toFixed(2)} RON
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] flex items-center gap-1.5 mt-0.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        În stoc • Livrare 24–48h prin curier sau Easybox
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleAddFlagship}
                        disabled={flagshipSerum.stock <= 0}
                        className={`min-h-[48px] px-6 py-3 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98] touch-manipulation cursor-pointer ${
                          flagshipAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#0071E3] hover:bg-[#0077ED] text-white'
                        }`}
                      >
                        {flagshipAdded ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Adăugat în coș</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-4 h-4" />
                            <span>Adaugă în coș</span>
                          </>
                        )}
                      </button>

                      <Link
                        href={`/product/${flagshipSerum.slug}`}
                        className="min-h-[48px] px-5 py-3 rounded-xl border border-[#D2D2D7] dark:border-white/15 bg-white dark:bg-black/40 hover:border-[#86868B] font-medium text-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>Detalii &amp; pachete</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

        {/* COMPACT MOBILE FILTER BAR */}
        <div className="sm:hidden space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Caută ser sau ingredient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-[#D2D2D7] dark:border-white/15 rounded-xl pl-10 pr-3 py-2.5 text-base focus:outline-none focus:border-[#0071E3]"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-[#D2D2D7] dark:border-white/15 font-medium text-xs flex items-center gap-2 active:scale-95 touch-manipulation cursor-pointer"
              aria-label="Deschide opțiunile de filtrare și sortare"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF]" />
              <span>Filtre</span>
              {activeFiltersCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#0071E3] text-white text-[10px] font-bold flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 touch-manipulation">
            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-black'
                  : 'bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[#6E6E73] dark:text-[#A1A1A6]'
              }`}
            >
              Toate
            </button>
            {INITIAL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.slug)}
                className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-all cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-black'
                    : 'bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[#6E6E73] dark:text-[#A1A1A6]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* DESKTOP FILTER & CATEGORY BAR */}
        <div className="hidden sm:block bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4 items-center">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Caută ser, accesoriu sau ingredient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#0071E3]"
              />
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-[#86868B] flex-shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full bg-white dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#0071E3]"
              >
                <option value="featured">Sortare: Recomandate</option>
                <option value="rating">Sortare: Cele mai apreciate</option>
                <option value="price-asc">Sortare: Preț crescător</option>
                <option value="price-desc">Sortare: Preț descrescător</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] flex-shrink-0 tabular-nums">
                Max: <strong className="text-[#1D1D1F] dark:text-white">{maxPrice} RON</strong>
              </div>
              <input
                type="range"
                min="40"
                max="500"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-[#D2D2D7] dark:bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#0071E3]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-3 border-t border-[#D2D2D7] dark:border-white/10 flex-wrap">
            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-black'
                  : 'bg-white dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
              }`}
            >
              Toate produsele
            </button>

            {INITIAL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.slug)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-black'
                    : 'bg-white dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto text-xs text-[#0071E3] dark:text-[#2997FF] hover:underline flex items-center gap-1 cursor-pointer pl-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Resetează</span>
              </button>
            )}
          </div>
        </div>

        {/* STRUCTURED DEFAULT VIEW: 1. OTHER SERUMS & BUNDLES -> 2. COMPLEMENTARY PRODUCTS */}
        {isDefaultCatalogView ? (
          <div className="space-y-14">
            {/* Group 1: Other Serums & Treatment Sets */}
            {otherSerumsAndPacks.length > 0 && (
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#D2D2D7] dark:border-white/15">
                  <div>
                    <h2 className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight">
                      Celelalte seruri &amp; cure intensive
                    </h2>
                    <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                      Formule nocturne concentrate și pachete extinse de 6 luni.
                    </p>
                  </div>
                  <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                    {otherSerumsAndPacks.length} produse
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {otherSerumsAndPacks.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            )}

            {/* Group 2: Complementary Care & Accessories */}
            {complementaryProducts.length > 0 && (
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#D2D2D7] dark:border-white/15">
                  <div>
                    <h2 className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight">
                      Produse complementare pentru rutină
                    </h2>
                    <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                      Demachiere blândă, micro-stimulare și aplicatoare de precizie pentru absorbție maximă.
                    </p>
                  </div>
                  <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                    {complementaryProducts.length} produse
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {complementaryProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          /* FILTERED / CATEGORY / SEARCH RESULTS VIEW */
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
              <span>
                Afișăm <strong className="text-[#1D1D1F] dark:text-white">{filteredProducts.length}</strong> produse
              </span>
              <span className="hidden sm:inline">Livrare 24–48h prin curier sau Easybox</span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-3xl p-8">
                <SlidersHorizontal className="w-10 h-10 text-[#86868B] mx-auto mb-3" />
                <h3 className="font-sans text-lg font-semibold">
                  Niciun produs nu corespunde filtrelor selectate
                </h3>
                <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1 max-w-sm mx-auto">
                  Resetează filtrele pentru a vedea întreaga gamă EVERGREEN &amp; ISLE.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium text-sm transition-colors cursor-pointer"
                >
                  Resetează filtrele
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MOBILE BOTTOM SHEET FILTER DRAWER */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 sm:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in"
            onClick={() => setIsMobileFilterOpen(false)}
          />

          <div className="fixed inset-x-0 bottom-0 z-50 bg-white dark:bg-[#161618] rounded-t-3xl max-h-[85dvh] overflow-y-auto p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl space-y-5 animate-in slide-in-from-bottom duration-300 border-t border-[#D2D2D7] dark:border-white/15">
            <div className="flex items-center justify-between pb-3 border-b border-[#D2D2D7] dark:border-white/10">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#0071E3]" />
                <h3 className="font-sans font-semibold text-base">Filtrează &amp; Sortează</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-full text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white"
                aria-label="Închide sertarul de filtre"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block">
                Sortare Produse
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-[#D2D2D7] dark:border-white/15 rounded-xl px-3.5 py-3 text-base focus:outline-none focus:border-[#0071E3]"
              >
                <option value="featured">Recomandate</option>
                <option value="rating">Cele mai apreciate</option>
                <option value="price-asc">Preț crescător</option>
                <option value="price-desc">Preț descrescător</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-[#6E6E73] dark:text-[#A1A1A6]">Preț Maxim</span>
                <span className="font-semibold tabular-nums">{maxPrice} RON</span>
              </div>
              <input
                type="range"
                min="40"
                max="500"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-2 bg-[#D2D2D7] dark:bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#0071E3]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block">
                Categorie
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleCategorySelect('all')}
                  className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-medium text-left transition-all flex items-center justify-between touch-manipulation ${
                    selectedCategory === 'all'
                      ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3] dark:text-[#2997FF]'
                      : 'border-[#D2D2D7] dark:border-white/15 bg-[#F5F5F7] dark:bg-[#1C1C1E]'
                  }`}
                >
                  <span>Toate</span>
                  {selectedCategory === 'all' && <Check className="w-4 h-4" />}
                </button>
                {INITIAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-medium text-left transition-all flex items-center justify-between touch-manipulation ${
                      selectedCategory === cat.slug
                        ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3] dark:text-[#2997FF]'
                        : 'border-[#D2D2D7] dark:border-white/15 bg-[#F5F5F7] dark:bg-[#1C1C1E]'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    {selectedCategory === cat.slug && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#D2D2D7] dark:border-white/10 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 min-h-[48px] py-3 px-4 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium text-sm text-center"
              >
                Vezi rezultatele ({filteredProducts.length})
              </button>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[48px] px-4 py-3 rounded-xl border border-[#D2D2D7] dark:border-white/15 text-xs font-medium"
                >
                  Resetează
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center justify-center text-sm">
          Se încarcă catalogul...
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
