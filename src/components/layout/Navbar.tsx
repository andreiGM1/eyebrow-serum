'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  User,
  FlaskConical,
  ArrowRight,
  Sun,
  Moon,
  Layers,
  Compass,
} from 'lucide-react';
import { useCart } from '@/lib/store/cart-context';
import { useTheme } from '@/lib/store/theme-context';
import { useAuth } from '@/lib/store/auth-context';
import { INITIAL_PRODUCTS } from '@/lib/data';
import { Product } from '@/lib/types';

export default function Navbar() {
  const router = useRouter();
  const { totalItemsCount, openCart } = useCart();
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const megaMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const pathname = usePathname();
  const isHome = pathname === '/';
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);

  useEffect(() => {
    if (!isHome) {
      setIsScrolledPastHero(true);
      return;
    }
    const handleScroll = () => {
      // Keep header completely transparent while over the dark hero, transitioning when reaching light sections
      const heroEl = document.getElementById('editorial-hero');
      const past = heroEl ? heroEl.getBoundingClientRect().bottom <= 110 : window.scrollY > window.innerHeight * 2.4;
      setIsScrolledPastHero((prev) => (prev !== past ? past : prev));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHome]);

  const isHeroTransparent = isHome && !isScrolledPastHero;

  // Lock body scroll when mobile menu or search is open
  useEffect(() => {
    if (isMobileMenuOpen || isSearchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen, isSearchOpen]);

  // Debounced search logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(() => {
      const q = searchQuery.toLowerCase().trim();
      const results = INITIAL_PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.short_description.toLowerCase().includes(q) ||
          p.full_inci.toLowerCase().includes(q) ||
          p.benefits.some((b) => b.toLowerCase().includes(q))
      );
      setSearchResults(results.slice(0, 5));
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleOpenSearch = () => {
    setIsSearchOpen(true);
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  };

  useEffect(() => {
    const handleCustomOpen = () => handleOpenSearch();
    window.addEventListener('open-search-modal', handleCustomOpen);
    return () => window.removeEventListener('open-search-modal', handleCustomOpen);
  }, []);

  const handleCloseSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleMegaMenuEnter = () => {
    if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    setIsMegaMenuOpen(true);
  };

  const handleMegaMenuLeave = () => {
    megaMenuTimeoutRef.current = setTimeout(() => {
      setIsMegaMenuOpen(false);
    }, 250);
  };

  const handleCategoryNavClick = () => {
    if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    setIsMegaMenuOpen(false);
  };

  return (
    <>
      {/* Top Navbar Wrapper: Unified Apple-style frosted glass seamless bar */}
      <div
        className={`${
          isHome ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
        } z-40 transition-colors duration-500 ease-out ${
          isHeroTransparent
            ? 'bg-[#071513]/75 backdrop-blur-xl backdrop-saturate-150 border-b border-white/[0.06]'
            : 'bg-white/80 dark:bg-[#071513]/80 backdrop-blur-xl backdrop-saturate-150 border-b border-stone-200/70 dark:border-white/10 shadow-sm'
        }`}
      >
        {/* Top Notification Bar (Black Friday Marketing Banner) */}
        <div
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('open-marketing-popup'));
            }
          }}
          className={
            isHeroTransparent
              ? 'text-[10px] sm:text-xs py-1.5 px-3 sm:px-4 text-center text-white/90 font-sans tracking-tight sm:tracking-wider uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer hover:text-white select-none'
              : 'bg-[#1C1714]/90 dark:bg-black/25 text-[10px] sm:text-xs py-1.5 px-3 sm:px-4 text-center text-white font-sans tracking-tight sm:tracking-wider uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer hover:bg-[#28211D] dark:hover:bg-black/40 select-none'
          }
          title="Apasă pentru a deschide oferta Black Friday"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping flex-shrink-0" />
          <span className="font-medium truncate sm:whitespace-normal flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-stone-200 text-[9px] font-mono font-bold tracking-widest flex-shrink-0">
              NEWSLETTER VIP
            </span>
            <span className="inline sm:hidden">50 LEI CADOU + CADOURI GRATUITE &rarr;</span>
            <span className="hidden sm:inline">ABONEAZĂ-TE: 50 LEI CADOU + PÂNĂ LA 3 CADOURI GRATUITE • COD BLACKFRIDAY50 &rarr;</span>
          </span>
        </div>

        {/* Main Header */}
        <header className="bg-transparent transition-colors duration-500">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">

            {/* Mobile Menu Button - Accessible 44px+ touch target with instant response */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className={
                isHeroTransparent
                  ? 'lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 active:scale-95 focus:outline-none transition-all shadow-sm touch-manipulation cursor-pointer flex-shrink-0'
                  : 'lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 rounded-xl border border-stone-200/80 dark:border-zinc-800 bg-stone-50/80 dark:bg-obsidian-900 text-stone-800 dark:text-zinc-200 hover:text-teal-600 dark:hover:text-teal-400 hover:border-teal-500/40 active:scale-95 active:bg-teal-500/10 focus:outline-none transition-all shadow-sm touch-manipulation cursor-pointer flex-shrink-0'
              }
              aria-label="Deschide Meniul Principal"
              title="Meniu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Brand Logo - Responsive sizing preventing overflow on 360px viewports */}
            <Link href="/" className="flex flex-col items-start group min-w-0 flex-shrink">
              <span
                className={
                  isHeroTransparent
                    ? 'text-base sm:text-2xl font-serif tracking-[0.14em] sm:tracking-[0.2em] font-bold text-white group-hover:text-teal-200 transition-colors truncate drop-shadow-md'
                    : 'text-base sm:text-2xl font-serif tracking-[0.14em] sm:tracking-[0.2em] font-bold text-[#143D36] dark:text-[#E8F3F0] group-hover:text-teal-600 dark:group-hover:text-teal-300 transition-colors truncate'
                }
              >
                EVERGREEN &amp; ISLE
              </span>
              <span
                className={
                  isHeroTransparent
                    ? 'text-[7.5px] sm:text-[9.5px] uppercase tracking-[0.25em] sm:tracking-[0.32em] text-[#A2C2B4] font-sans font-medium mt-0.5 truncate'
                    : 'text-[7.5px] sm:text-[9.5px] uppercase tracking-[0.25em] sm:tracking-[0.32em] text-[#658777] dark:text-[#8EAE9E] font-sans font-medium mt-0.5 truncate'
                }
              >
                NATURAL SKINCARE
              </span>
            </Link>

            {/* Desktop Navigation Links & Mega Menu Trigger */}
            <nav className="hidden lg:flex items-center space-x-7 text-sm font-medium tracking-wide">

              {/* Mega Menu Parent: Catalog */}
              <div
                className="relative"
                onMouseEnter={handleMegaMenuEnter}
                onMouseLeave={handleMegaMenuLeave}
              >
                <Link
                  href="/catalog"
                  onClick={handleCategoryNavClick}
                  className={
                    isHeroTransparent
                      ? 'flex items-center gap-1.5 text-white/95 hover:text-white py-6 transition-colors group cursor-pointer drop-shadow-sm'
                      : 'flex items-center gap-1.5 text-stone-700 dark:text-zinc-300 hover:text-teal-600 dark:hover:text-teal-400 py-6 transition-colors group cursor-pointer'
                  }
                >
                  <Layers className={`w-4 h-4 transition-transform duration-300 ${isHeroTransparent ? 'text-white' : 'text-stone-500 dark:text-zinc-400'} group-hover:rotate-12`} />
                  <span>CATALOG PRODUSE</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMegaMenuOpen ? 'rotate-180 text-teal-400' : ''}`} />
                </Link>

                {/* Simplified Apple-inspired Catalog Dropdown */}
                {isMegaMenuOpen && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-[560px] bg-white dark:bg-[#161618] border border-[#D2D2D7] dark:border-white/15 rounded-2xl shadow-2xl p-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                    {/* Featured 3 ml Flagship Serum */}
                    <Link
                      href="/product/mag-evergrow-lash-brow-serum-3ml"
                      onClick={handleCategoryNavClick}
                      className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-[#D2D2D7]/70 dark:border-white/10 hover:border-[#0071E3] transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 relative rounded-xl overflow-hidden bg-white dark:bg-black/40 flex-shrink-0 border border-[#D2D2D7]/60 dark:border-white/10">
                          <Image
                            src="/images/mag-evergrow-bottle.png"
                            alt="Ser Creștere Sprâncene & Gene (3 ml)"
                            fill
                            sizes="48px"
                            className="object-cover scale-[1.06]"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] block">
                            Produs principal • 90 zile
                          </span>
                          <div className="text-sm font-sans font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                            Ser Creștere Sprâncene &amp; Gene (3 ml)
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                          195 RON
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#0071E3] group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </Link>

                    {/* 2 Simple Columns mirroring Catalog */}
                    <div className="grid grid-cols-2 gap-6 pt-1">
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#A1A1A6]">
                          Celelalte seruri &amp; cure
                        </div>
                        <div className="flex flex-col space-y-1.5 text-sm">
                          <Link
                            href="/product/mag-evergrow-night-intensive-elixir-5ml"
                            onClick={handleCategoryNavClick}
                            className="text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors py-0.5"
                          >
                            Elixir intensiv de noapte (5 ml)
                          </Link>
                          <Link
                            href="/product/mag-evergrow-duo-pack-6-months"
                            onClick={handleCategoryNavClick}
                            className="text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors py-0.5"
                          >
                            Duo Pack 6 Luni (2 × 3 ml)
                          </Link>
                          <Link
                            href="/product/mag-atelier-regeneration-complete-kit"
                            onClick={handleCategoryNavClick}
                            className="text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors py-0.5"
                          >
                            Kit Regenerare Completă
                          </Link>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#A1A1A6]">
                          Produse complementare
                        </div>
                        <div className="flex flex-col space-y-1.5 text-sm">
                          <Link
                            href="/product/mag-precision-dermaroller-025"
                            onClick={handleCategoryNavClick}
                            className="text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors py-0.5"
                          >
                            Dermaroller Titan 0.25mm
                          </Link>
                          <Link
                            href="/product/mag-botanical-cleansing-oil-100ml"
                            onClick={handleCategoryNavClick}
                            className="text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors py-0.5"
                          >
                            Ulei demachiant botanic (100 ml)
                          </Link>
                          <Link
                            href="/product/mag-micellar-gentle-foam-150ml"
                            onClick={handleCategoryNavClick}
                            className="text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors py-0.5"
                          >
                            Spumă micelară &amp; aplicatoare
                          </Link>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#D2D2D7] dark:border-white/10 flex items-center justify-between">
                      <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                        Livrare 24–48h prin curier sau Easybox
                      </span>
                      <Link
                        href="/catalog"
                        onClick={handleCategoryNavClick}
                        className="text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline flex items-center gap-1"
                      >
                        <span>Vezi tot catalogul</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/about"
                className={
                  isHeroTransparent
                    ? 'text-white/90 hover:text-white transition-colors flex items-center gap-1.5 drop-shadow-sm'
                    : 'text-stone-700 dark:text-zinc-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors flex items-center gap-1.5'
                }
              >
                <Compass className="w-3.5 h-3.5" />
                <span>ATELIER BOTANIC</span>
              </Link>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="text-teal-300 hover:text-white flex items-center gap-1.5 text-xs font-mono transition-colors font-bold px-2.5 py-1 rounded-lg bg-white/10 border border-white/20"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-teal-300" />
                  <span>ADMIN</span>
                </Link>
              )}
            </nav>

            {/* Right Action Icons: Theme Toggle (desktop only), Search, Account, Cart */}
            <div className="flex items-center space-x-1 sm:space-x-3 md:space-x-4">

              {/* LIGHT / DARK MODE TOGGLE BUTTON */}
              <button
                onClick={toggleTheme}
                className={
                  isHeroTransparent
                    ? 'relative p-2.5 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-white transition-all shadow-sm group focus:outline-none hidden md:flex'
                    : 'relative p-2.5 rounded-full border border-stone-300 dark:border-teal-700/40 bg-stone-100 dark:bg-obsidian-900 hover:bg-stone-200 dark:hover:bg-zinc-800 text-stone-800 dark:text-teal-300 transition-all shadow-sm group focus:outline-none hidden md:flex'
                }
                aria-label={`Comută pe modul ${theme === 'dark' ? 'luminos' : 'întunecat'}`}
                title={`Comută pe modul ${theme === 'dark' ? 'Light Mode (Ivory)' : 'Dark Mode (Obsidian)'}`}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-300 group-hover:rotate-90 group-hover:scale-110 transition-all duration-300" />
                ) : (
                  <Moon className={`w-4 h-4 ${isHeroTransparent ? 'text-white' : 'text-teal-800'} group-hover:-rotate-45 group-hover:scale-110 transition-all duration-300`} />
                )}
              </button>

              {/* Search Trigger */}
              <button
                onClick={handleOpenSearch}
                className={
                  isHeroTransparent
                    ? 'min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 text-white hover:text-teal-200 transition-colors rounded-full hover:bg-white/10 active:scale-95 touch-manipulation cursor-pointer'
                    : 'min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 text-stone-700 dark:text-zinc-300 hover:text-teal-800 dark:hover:text-teal-300 transition-colors rounded-full hover:bg-stone-100 dark:hover:bg-zinc-800/50 active:scale-95 touch-manipulation cursor-pointer'
                }
                aria-label="Căutare produse"
              >
                <Search className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>

              {/* Account Icon */}
              <Link
                href="/account"
                className={
                  isHeroTransparent
                    ? 'min-w-[44px] min-h-[44px] items-center justify-center p-2.5 text-white hover:text-teal-200 transition-colors rounded-full hover:bg-white/10 hidden sm:flex'
                    : 'min-w-[44px] min-h-[44px] items-center justify-center p-2.5 text-stone-700 dark:text-zinc-300 hover:text-teal-800 dark:hover:text-teal-300 transition-colors rounded-full hover:bg-stone-100 dark:hover:bg-zinc-800/50 hidden sm:flex'
                }
                aria-label="Contul meu"
              >
                <User className="w-4 h-4" />
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                onClick={openCart}
                className={
                  isHeroTransparent
                    ? 'relative min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 bg-white/15 hover:bg-white/25 border border-white/30 text-white rounded-full transition-all shadow-sm group active:scale-95 touch-manipulation cursor-pointer backdrop-blur-sm'
                    : 'relative min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 bg-teal-800/10 hover:bg-teal-800/20 border border-teal-800/30 text-stone-900 dark:text-zinc-100 rounded-full transition-all shadow-sm group active:scale-95 touch-manipulation cursor-pointer'
                }
                aria-label="Coș de cumpărături"
              >
                <ShoppingBag className="w-5 h-5 sm:w-4 sm:h-4 group-hover:scale-110 transition-transform" />
                {totalItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-lg border border-black animate-bounce">
                    {totalItemsCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Dynamic Search Modal Overlay */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-start justify-center pt-20 px-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-obsidian-900 border border-stone-300 dark:border-teal-700/40 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-stone-200 dark:border-zinc-800 flex items-center gap-3">
              <Search className="w-5 h-5 text-teal-700 dark:text-teal-400 flex-shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Caută produse, ingrediente active (ricin, rozmarin, peptide)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 text-base focus:outline-none"
              />
              <button
                onClick={handleCloseSearch}
                className="p-1 text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Search Results */}
            <div className="max-h-96 overflow-y-auto p-4 divide-y divide-stone-200 dark:divide-zinc-800/60">
              {searchQuery.trim() === '' ? (
                <div className="py-8 text-center text-stone-500 dark:text-zinc-500 text-sm">
                  Tastați denumirea produsului sau un ingredient cheie pentru căutare live.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="py-8 text-center text-stone-600 dark:text-zinc-400 text-sm">
                  Nu am găsit niciun produs care să conțină &quot;{searchQuery}&quot;.
                </div>
              ) : (
                searchResults.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      handleCloseSearch();
                      router.push(`/product/${product.slug}`);
                    }}
                    className="py-3 flex items-center justify-between hover:bg-stone-100 dark:hover:bg-zinc-800/40 px-3 rounded-lg cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 relative rounded-md overflow-hidden bg-stone-100 dark:bg-zinc-950 flex-shrink-0 border border-stone-200 dark:border-zinc-800">
                        <Image
                          src={product.images[0] || '/images/mag-evergrow-bottle.png'}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-stone-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                          {product.name}
                        </div>
                        <div className="text-xs text-stone-500 dark:text-zinc-400 line-clamp-1">
                          {product.short_description}
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 pl-4">
                      <div className="text-sm font-serif font-bold text-teal-800 dark:text-teal-400">
                        {product.price.toFixed(2)} RON
                      </div>
                      <span className="text-[10px] text-stone-500 dark:text-zinc-500">TVA inclus</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="bg-stone-50 dark:bg-obsidian-950 p-3 border-t border-stone-200 dark:border-zinc-800/80 text-center">
              <Link
                href="/catalog"
                onClick={handleCloseSearch}
                className="text-xs text-teal-700 dark:text-teal-400 font-semibold hover:underline"
              >
                Vezi toate produsele din catalog &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu with Theme Toggle - GPU-accelerated instant opening */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ease-out ${isMobileMenuOpen
            ? 'opacity-100 pointer-events-auto visible'
            : 'opacity-0 pointer-events-none invisible'
          }`}
        aria-hidden={!isMobileMenuOpen}
      >
        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ease-out ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'
            }`}
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={`fixed inset-y-0 left-0 max-w-xs w-full bg-white dark:bg-obsidian-900 border-r border-stone-200 dark:border-teal-700/20 p-5 sm:p-6 flex flex-col justify-between shadow-2xl overflow-y-auto transform transition-transform duration-300 ease-out will-change-transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-zinc-800">
              <div className="flex flex-col items-start">
                <span className="font-serif font-bold text-lg text-[#143D36] dark:text-[#E8F3F0] tracking-[0.16em]">
                  EVERGREEN &amp; ISLE
                </span>
                <span className="text-[9px] uppercase tracking-[0.28em] text-[#658777] dark:text-[#8EAE9E] font-sans font-medium">
                  NATURAL SKINCARE
                </span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 rounded-xl text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-800 transition-all active:scale-95 touch-manipulation cursor-pointer"
                aria-label="Închide meniul"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Theme toggle in mobile drawer (entire card is clickable) */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full my-4 p-3.5 min-h-[48px] rounded-xl bg-stone-50 dark:bg-obsidian-950 [@media(hover:hover)]:hover:bg-stone-100 dark:[@media(hover:hover)]:hover:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex items-center justify-between shadow-sm transition-all active:scale-[0.98] touch-manipulation cursor-pointer text-left"
              aria-label={`Comută pe modul ${theme === 'dark' ? 'luminos' : 'întunecat'}`}
            >
              <div className="flex items-center gap-2.5">
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-teal-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
                <span className="text-xs font-mono text-stone-800 dark:text-zinc-200 font-semibold">
                  {theme === 'dark' ? 'Mod Dark (Obsidian)' : 'Mod Light (Fildeș)'}
                </span>
              </div>
              <span
                aria-hidden="true"
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center flex-shrink-0 ${
                  theme === 'dark' ? 'bg-teal-700 justify-end' : 'bg-stone-300 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </span>
            </button>

            {/* Quick direct links */}
            <div className="mt-3 flex flex-col space-y-2.5">
              {/* Direct Cart Button inside drawer for mobile */}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openCart();
                }}
                className="flex items-center justify-between p-3 rounded-xl bg-stone-100 dark:bg-obsidian-950 hover:bg-stone-200 dark:hover:bg-zinc-800 border border-stone-200 dark:border-zinc-800 text-stone-800 dark:text-zinc-200 text-xs font-semibold transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <span>Deschide Coșul de Cumpărături</span>
                </div>
                {totalItemsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-teal-800 text-white text-[10px] font-bold">
                    {totalItemsCount}
                  </span>
                )}
              </button>

              <div className="pt-2">
                <Link
                  href="/catalog"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-sm text-stone-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-400 font-serif font-bold flex items-center justify-between py-1"
                >
                  <span>Catalog Complet Produse</span>
                  <ArrowRight className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                </Link>

                <div className="mt-1 pl-3 border-l-2 border-stone-200 dark:border-zinc-800 flex flex-col space-y-1.5">
                  <Link
                    href="/product/mag-evergrow-lash-brow-serum-3ml"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF] py-1 transition-colors"
                  >
                    Serul Principal 3 ml (195 RON)
                  </Link>
                  <Link
                    href="/catalog?category=seruri-active"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-xs text-stone-600 dark:text-zinc-400 hover:text-teal-700 dark:hover:text-teal-300 py-1 transition-colors"
                  >
                    Celelalte seruri &amp; cure
                  </Link>
                  <Link
                    href="/catalog?category=aplicatoare-accesorii"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-xs text-stone-600 dark:text-zinc-400 hover:text-teal-700 dark:hover:text-teal-300 py-1 transition-colors"
                  >
                    Produse complementare
                  </Link>
                </div>
              </div>

              <div className="pt-2 border-t border-stone-200 dark:border-zinc-800/80 flex flex-col space-y-2">
                <Link
                  href="/about"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-xs text-stone-700 dark:text-zinc-300 hover:text-teal-700 dark:hover:text-teal-400 py-1 transition-colors flex items-center gap-2"
                >
                  <Compass className="w-3.5 h-3.5 text-stone-500 dark:text-zinc-400" />
                  <span>Atelier & Filosofie Botanică</span>
                </Link>

                <Link
                  href={user ? "/account" : "/auth/login"}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-xs text-stone-700 dark:text-zinc-300 hover:text-teal-700 dark:hover:text-teal-400 py-1 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-stone-500 dark:text-zinc-400" />
                    <span>{user ? "Contul Meu & Facturi" : "Autentificare / Înregistrare"}</span>
                  </div>
                  {user && (
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">Conectat</span>
                  )}
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-xs text-teal-800 dark:text-teal-300 hover:underline py-1.5 transition-colors font-mono flex items-center gap-2 font-bold bg-teal-800/10 px-2.5 rounded-lg border border-teal-800/30"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400/80" />
                    <span>Panou Administrare</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 text-[11px] text-stone-500 dark:text-zinc-500">
            <p className="font-semibold text-stone-800 dark:text-zinc-300">Evergreen &amp; Isle • Natural Skincare</p>
            <p className="mt-0.5 text-[10px]">Formule Botanice Pure • Conform Regulament Cosmetic UE</p>
          </div>
        </div>
      </div>
    </>
  );
}
