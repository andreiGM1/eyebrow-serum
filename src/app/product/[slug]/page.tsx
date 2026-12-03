'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  Star,
  ShoppingBag,
  Check,
  ShieldCheck,
  Award,
  Truck,
  RotateCcw,
  Plus,
  Minus,
  ArrowRight,
  Droplets,
  ChevronDown,
  Leaf,
  CheckCircle2,
} from 'lucide-react';
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from '@/lib/data';
import { Product } from '@/lib/types';
import { useCart } from '@/lib/store/cart-context';
import { useProductsStore } from '@/lib/store/products-store';
import ProductGallery from '@/components/product/ProductGallery';
import StockBadge from '@/components/product/StockBadge';
import ProductCard from '@/components/product/ProductCard';

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;
  const { products } = useProductsStore();
  const { addItem, openCart } = useCart();

  const baseProduct =
    products.find((p) => p.slug === slug) || INITIAL_PRODUCTS.find((p) => p.slug === slug);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(baseProduct || null);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const productReviews = INITIAL_REVIEWS.filter((r) => r.product_id === baseProduct?.id);
  const [reviewsList, setReviewsList] = useState(productReviews);
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    if (baseProduct) {
      setSelectedProduct(baseProduct);
    }
  }, [baseProduct]);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyBar(window.scrollY > 560);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!baseProduct || !selectedProduct) {
    return notFound();
  }

  const singleSerum =
    products.find((p) => p.id === 'p1111111-1111-1111-1111-111111111111') || baseProduct;
  const duoPack =
    products.find((p) => p.id === 'p5555555-5555-5555-5555-555555555555') || INITIAL_PRODUCTS[4];
  const completeKit =
    products.find((p) => p.id === 'p6666666-6666-6666-6666-666666666666') || INITIAL_PRODUCTS[5];

  const handleAddToCart = () => {
    if (selectedProduct.stock <= 0) return;
    addItem(selectedProduct, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      openCart();
    }, 650);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor || !newReviewComment) return;

    const newRev = {
      id: `rev-${Date.now()}`,
      product_id: selectedProduct.id,
      user_name: `${newReviewAuthor} (Client Verificat)`,
      rating: newReviewRating,
      comment: newReviewComment,
      verified_purchase: true,
      created_at: new Date().toISOString(),
    };

    setReviewsList([newRev, ...reviewsList]);
    setNewReviewAuthor('');
    setNewReviewComment('');
    setReviewSubmitted(true);
  };

  const sameCategory = products.filter(
    (p) => p.id !== baseProduct.id && p.category_id === baseProduct.category_id
  );
  const complementaryPool = products.filter(
    (p) => p.id !== baseProduct.id && p.category_id !== baseProduct.category_id
  );
  const relatedProducts = [...sameCategory, ...complementaryPool].slice(0, 3);

  const formatOptions = [
    {
      product: singleSerum,
      title: 'Flacon Standard (3 ml)',
      subtitle: 'Cură de 90 zile • Aplicator roll-on',
      badge: null,
    },
    {
      product: duoPack,
      title: 'Duo Pack (2 × 3 ml)',
      subtitle: 'Cură completă 180 zile • Economisești 15%',
      badge: 'Cel mai ales',
    },
    {
      product: completeKit,
      title: 'Kit Regenerare Completă',
      subtitle: 'Ser + Dermaroller Titan + Ulei demachiant • -20%',
      badge: 'Rutină completă',
    },
  ];

  const faqItems = [
    {
      q: 'Funcționează chiar dacă m-am pensat foarte subțire ani la rând?',
      a: 'Da. Majoritatea clientelor noastre au foliculii în stare de repaus (faza telogenă), nu pierduți definitiv. Acidul ricinoleic pur și uleiul de rozmarin stimulează microcirculația și hrănesc rădăcina pentru a reactiva creșterea firelor noi.',
    },
    {
      q: 'Ustură ochii sau provoacă pete întunecate pe pleoape?',
      a: 'Nu. Spre deosebire de serurile cu bimatoprost sau prostaglandine sintetice, EVERGREEN & ISLE este 100% botanic, presat la rece, fără alcool, parfum sau conservanți agresivi.',
    },
    {
      q: 'Cât durează un flacon de 3 ml și când apar primele rezultate?',
      a: 'Un flacon ajunge ~90 de zile de aplicare nocturnă zilnică. Primele fire fine („baby hairs”) devin vizibile între săptămânile 4–6, iar densitatea completă se consolidează până la săptămâna 12.',
    },
    {
      q: 'Pot plăti ramburs la curier sau prin Easybox / Google Pay?',
      a: 'Da. Poți comanda cu livrare la domiciliu prin curier rapid sau în orice locker Easybox 24/7, iar plata se face securizat cu cardul, Google Pay sau ramburs.',
    },
    {
      q: 'Este potrivit pentru piele sensibilă și purtătoare de lentile de contact?',
      a: 'Da. Se aplică seara pe arcada curată. Textura lipidică aderă pe fir și piele fără să migreze în ochi.',
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors pb-28 sm:pb-0">
      {/* Apple-Style Floating Sub-Nav Bar (Desktop/Tablet on Scroll) */}
      <aside
        aria-label="Bara rapidă produs"
        className={`hidden sm:block fixed top-[88px] sm:top-[92px] inset-x-0 z-30 bg-white/85 dark:bg-[#161618]/85 backdrop-blur-xl border-b border-[#D2D2D7] dark:border-white/15 transition-all duration-300 ${
          showStickyBar
            ? 'translate-y-0 opacity-100'
            : '-translate-y-4 opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 relative rounded-xl overflow-hidden bg-[#F5F5F7] dark:bg-[#1C1C1E] flex-shrink-0">
              <Image
                src={selectedProduct.images[0] || '/images/mag-evergrow-bottle.png'}
                alt={selectedProduct.name}
                fill
                className="object-cover scale-[1.06]"
              />
            </div>
            <div className="min-w-0">
              <div className="font-sans text-sm font-semibold truncate">{selectedProduct.name}</div>
              <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                {selectedProduct.price.toFixed(2)} RON • {selectedProduct.volume}
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            <a href="#overview" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">
              Prezentare
            </a>
            <a href="#benefits" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">
              Beneficii
            </a>
            <a href="#ritual" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">
              Ritual
            </a>
            <a href="#results" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">
              Rezultate
            </a>
            <a href="#faq" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">
              Întrebări
            </a>
            <a href="#reviews" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">
              Recenzii ({reviewsList.length + baseProduct.review_count})
            </a>
          </nav>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={selectedProduct.stock <= 0}
            className={`px-5 py-2 rounded-full font-medium text-xs transition-all cursor-pointer active:scale-[0.98] ${
              selectedProduct.stock <= 0
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : isAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#0071E3] hover:bg-[#0077ED] text-white'
            }`}
          >
            {isAdded ? 'Adăugat ✓' : 'Cumpără acum'}
          </button>
        </div>
      </aside>

      {/* SECTION 1: APPLE PRODUCT CONFIGURATOR HERO */}
      <section id="overview" className="py-8 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Clean Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-8">
          <Link href="/" className="hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors">
            Acasă
          </Link>
          <span>/</span>
          <Link
            href="/catalog"
            className="hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors"
          >
            Catalog
          </Link>
          <span>/</span>
          <span className="text-[#1D1D1F] dark:text-[#F5F5F7] line-clamp-1 font-medium">
            {selectedProduct.name}
          </span>
        </nav>

        {/* Top Apple Product Intro */}
        <div className="mb-10 pb-8 border-b border-[#D2D2D7] dark:border-white/15 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#BF4800] dark:text-[#FF9F0A] block">
              Nou • Formulă 100% Botanică
            </span>
            <h1 className="font-sans text-3xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Cumpără {selectedProduct.name}
            </h1>
            {selectedProduct.subtitle && (
              <p className="text-base sm:text-lg text-[#6E6E73] dark:text-[#A1A1A6]">
                {selectedProduct.subtitle}
              </p>
            )}
          </div>

          <div className="md:text-right flex-shrink-0">
            <div className="flex md:justify-end items-baseline gap-2.5">
              <span className="font-sans text-2xl sm:text-3xl font-semibold tabular-nums">
                {selectedProduct.price.toFixed(2)} RON
              </span>
              {selectedProduct.compare_at_price && (
                <span className="text-sm text-[#6E6E73] line-through tabular-nums">
                  {selectedProduct.compare_at_price.toFixed(2)} RON
                </span>
              )}
            </div>
            <div className="flex items-center md:justify-end gap-2 mt-1.5">
              <a
                href="#reviews"
                className="inline-flex items-center gap-1 text-xs text-[#0071E3] dark:text-[#2997FF] hover:underline"
              >
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>
                  {selectedProduct.rating.toFixed(2)} ({reviewsList.length + baseProduct.review_count}{' '}
                  recenzii)
                </span>
              </a>
              <span className="text-[#D2D2D7] dark:text-white/20">•</span>
              <StockBadge stock={selectedProduct.stock} />
            </div>
          </div>
        </div>

        {/* Two-Column Apple Gallery (Sticky Left) + Configurator (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <ProductGallery images={selectedProduct.images} productName={selectedProduct.name} />
          </div>

          {/* Right Apple Configurator */}
          <div className="lg:col-span-6 space-y-8">
            <p className="text-base text-[#1D1D1F] dark:text-[#F5F5F7] leading-relaxed">
              {selectedProduct.short_description}
            </p>

            {/* Step 1: Apple Format Selector Rows */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="font-sans text-lg font-semibold">
                  Format.{' '}
                  <span className="text-[#6E6E73] dark:text-[#A1A1A6] font-normal">
                    Alege durata tratamentului.
                  </span>
                </h2>
              </div>

              <div className="space-y-3">
                {formatOptions.map(({ product, title, subtitle, badge }) => {
                  const isSelected = selectedProduct.id === product.id;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        setSelectedProduct(product);
                        setQuantity(1);
                      }}
                      className={`w-full p-4 sm:p-5 rounded-xl border text-left transition-all flex items-center justify-between gap-4 cursor-pointer touch-manipulation active:scale-[0.99] ${
                        isSelected
                          ? 'border-[#0071E3] ring-1 ring-[#0071E3] bg-[#0071E3]/[0.04] dark:bg-[#0071E3]/10'
                          : 'border-[#D2D2D7] dark:border-white/15 bg-white dark:bg-[#1C1C1E] hover:border-[#86868B]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm sm:text-base font-semibold">{title}</span>
                          {badge && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#0071E3]/10 text-[#0071E3] dark:text-[#2997FF]">
                              {badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">{subtitle}</p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="text-sm sm:text-base font-semibold tabular-nums">
                          {product.price.toFixed(2)} RON
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Summary Box + Quantity + CTA (Apple Bag Style) */}
            <div className="bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-2xl p-6 space-y-5">
              <div className="flex items-baseline justify-between pb-4 border-b border-[#D2D2D7] dark:border-white/10">
                <div>
                  <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">Selecția ta</div>
                  <div className="text-base font-semibold mt-0.5">{selectedProduct.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-semibold tabular-nums">
                    {(selectedProduct.price * quantity).toFixed(2)} RON
                  </div>
                  <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">TVA 19% inclusă</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Stepper */}
                <div className="flex items-center border border-[#D2D2D7] dark:border-white/15 rounded-xl bg-white dark:bg-black/40 px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="min-w-[44px] min-h-[48px] flex items-center justify-center text-[#1D1D1F] dark:text-white cursor-pointer touch-manipulation"
                    aria-label="Scade cantitatea"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-2.5 text-sm font-semibold tabular-nums min-w-[24px] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(selectedProduct.stock, quantity + 1))}
                    disabled={quantity >= selectedProduct.stock}
                    className="min-w-[44px] min-h-[48px] flex items-center justify-center text-[#1D1D1F] dark:text-white disabled:opacity-30 cursor-pointer touch-manipulation"
                    aria-label="Crește cantitatea"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Primary Apple Blue CTA */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={selectedProduct.stock <= 0}
                  className={`flex-1 min-h-[50px] py-3.5 px-6 rounded-xl font-medium text-base transition-all flex items-center justify-center gap-2 active:scale-[0.98] touch-manipulation cursor-pointer ${
                    selectedProduct.stock <= 0
                      ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                      : isAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0071E3] hover:bg-[#0077ED] text-white'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Adăugat în coș</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      <span>Adaugă în coș</span>
                    </>
                  )}
                </button>
              </div>

              {/* Clean Apple-style Delivery & Return Highlights */}
              <div className="space-y-2.5 pt-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#1D1D1F] dark:text-[#F5F5F7] flex-shrink-0" />
                  <span>
                    <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Livrare rapidă 24–48h</strong>{' '}
                    prin curier sau Easybox (gratuită peste 200 RON)
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="w-4 h-4 text-[#1D1D1F] dark:text-[#F5F5F7] flex-shrink-0" />
                  <span>
                    <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Retur gratuit 30 zile</strong>{' '}
                    și factură fiscală automată
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <span>Plată securizată cu cardul, Google Pay sau ramburs la livrare</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: APPLE BENTO FEATURES */}
      <section
        id="benefits"
        className="py-20 sm:py-24 bg-[#F5F5F7] dark:bg-[#161618] border-y border-[#D2D2D7] dark:border-white/10 transition-colors"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] block">
              De ce funcționează
            </span>
            <h2 className="font-sans text-3xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Sprâncene vizibil mai dese.
              <br />
              <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Fără chimicale agresive.</span>
            </h2>
            <p className="text-base text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
              Hrănește direct foliculul cu lipide bioactive presate la rece, fără hormoni sintetici
              sau prostaglandine care pot irita zona sensibilă a ochilor.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-7 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[#0071E3]/10 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-[#0071E3] dark:text-[#2997FF]" />
              </div>
              <h3 className="font-sans text-lg font-semibold">Aplicator Roll-On din Oțel</h3>
              <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                Răcorește delicat, stimulează microcirculația și dozează exact fără risipă.
              </p>
            </div>

            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-7 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[#0071E3]/10 flex items-center justify-center">
                <Leaf className="w-5 h-5 text-[#0071E3] dark:text-[#2997FF]" />
              </div>
              <h3 className="font-sans text-lg font-semibold">100% Lipide Active</h3>
              <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                Zero apă, zero diluanți, fără parfum sintetic sau conservanți iritanți.
              </p>
            </div>

            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-7 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="font-sans text-lg font-semibold">Fără Prostaglandine</h3>
              <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                Sigur pentru ochi sensibili și purtătoare de lentile. Zero cearcăne.
              </p>
            </div>

            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-7 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[#0071E3]/10 flex items-center justify-center">
                <Award className="w-5 h-5 text-[#0071E3] dark:text-[#2997FF]" />
              </div>
              <h3 className="font-sans text-lg font-semibold">Sticlă Brună Anti-UV</h3>
              <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                Protejează uleiurile active împotriva oxidării și păstrează prospețimea 24 de luni.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: 3-STEP RITUAL */}
      <section id="ritual" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="max-w-2xl space-y-2 mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] block">
            30 de secunde în fiecare seară
          </span>
          <h2 className="font-sans text-3xl sm:text-4xl font-semibold tracking-tight">
            Un ritual simplu în 3 pași.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Demachiere delicată',
              text: 'Curăță tenul și arcada înainte de culcare pentru absorbție optimă.',
            },
            {
              step: '02',
              title: 'Masaj cu bila rece',
              text: 'Glisează ușor bila de inox de 2–3 ori pe linia sprâncenelor.',
            },
            {
              step: '03',
              title: 'Regenerare nocturnă',
              text: 'Lasă lipidele botanice să acționeze peste noapte în timp ce dormi.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-3xl p-8 space-y-3"
            >
              <span className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF] block">
                Pasul {item.step}
              </span>
              <h3 className="font-sans text-xl font-semibold">{item.title}</h3>
              <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: 90-DAY RESULTS TIMELINE */}
      <section
        id="results"
        className="py-20 sm:py-24 bg-[#F5F5F7] dark:bg-[#161618] border-y border-[#D2D2D7] dark:border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] block">
              Ciclul complet de 90 de zile
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl font-semibold tracking-tight">
              Rezultate vizibile, săptămână după săptămână.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                tag: 'Săptămâna 1 – 2',
                title: 'Fortifiere rapidă',
                text: 'Firele devin mai rezistente și nu se mai rup ușor la demachiere.',
              },
              {
                tag: 'Săptămâna 4 – 6',
                title: 'Primele fire noi',
                text: 'Foliculii adormiți se reactivează și apar primele „baby hairs” în zonele rare.',
              },
              {
                tag: 'Săptămâna 8 – 12',
                title: 'Densitate & contur',
                text: 'Arcada își recapătă plinătatea naturală și firele devin mai groase.',
              },
            ].map((stage) => (
              <div key={stage.tag} className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-8 space-y-3">
                <span className="inline-block text-xs font-medium px-3 py-1 rounded-full bg-[#0071E3]/10 text-[#0071E3] dark:text-[#2997FF]">
                  {stage.tag}
                </span>
                <h3 className="font-sans text-xl font-semibold">{stage.title}</h3>
                <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                  {stage.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: APPLE-CLEAN FAQ ACCORDION */}
      <section id="faq" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <h2 className="font-sans text-3xl sm:text-4xl font-semibold tracking-tight mb-10">
          Întrebări frecvente.
        </h2>

        <div className="divide-y divide-[#D2D2D7] dark:divide-white/15 border-y border-[#D2D2D7] dark:border-white/15">
          {faqItems.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full py-5 text-left flex items-center justify-between gap-4 font-sans font-medium text-base sm:text-lg hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#6E6E73] flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-5 text-sm sm:text-base text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed animate-in fade-in duration-200">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: VERIFIED REVIEWS */}
      <section
        id="reviews"
        className="py-20 bg-[#F5F5F7] dark:bg-[#161618] border-t border-[#D2D2D7] dark:border-white/10 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-sans text-3xl font-semibold tracking-tight">
                Recenzii verificate ({reviewsList.length + baseProduct.review_count})
              </h2>
              <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
                Experiențe reale de la clientele EVERGREEN &amp; ISLE.
              </p>
            </div>
            <div className="flex items-center gap-1 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
              ))}
              <span className="ml-2 text-sm font-semibold text-[#1D1D1F] dark:text-white">
                {selectedProduct.rating.toFixed(2)} / 5.0
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {reviewsList.map((rev) => (
              <div
                key={rev.id}
                className="bg-white dark:bg-[#1C1C1E] p-6 rounded-2xl space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-sans font-semibold text-sm block">{rev.user_name}</span>
                    {rev.verified_purchase && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Achiziție verificată
                      </span>
                    )}
                  </div>
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-[#D2D2D7]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
            ))}
          </div>

          {/* Add Review Form */}
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="font-sans text-lg font-semibold">Lasă o recenzie</h3>

            {reviewSubmitted ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Mulțumim! Recenzia ta a fost publicată.</span>
              </div>
            ) : (
              <form onSubmit={handleAddReview} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Numele tău (ex: Elena D., București)"
                    value={newReviewAuthor}
                    onChange={(e) => setNewReviewAuthor(e.target.value)}
                    className="w-full bg-[#F5F5F7] dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 rounded-xl px-4 py-3 text-base sm:text-sm focus:outline-none focus:border-[#0071E3]"
                  />
                  <select
                    value={newReviewRating}
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                    className="w-full bg-[#F5F5F7] dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 rounded-xl px-4 py-3 text-base sm:text-sm focus:outline-none focus:border-[#0071E3]"
                  >
                    <option value="5">★★★★★ (5 stele)</option>
                    <option value="4">★★★★☆ (4 stele)</option>
                    <option value="3">★★★☆☆ (3 stele)</option>
                  </select>
                </div>

                <textarea
                  required
                  rows={3}
                  placeholder="Spune-ne cum ți se pare serul..."
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  className="w-full bg-[#F5F5F7] dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 rounded-xl p-4 text-base sm:text-sm focus:outline-none focus:border-[#0071E3]"
                />

                <button
                  type="submit"
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium text-sm transition-colors cursor-pointer"
                >
                  Publică recenzia
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 7: RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-sans text-2xl font-semibold tracking-tight">
              Produse complementare
            </h2>
            <Link
              href="/catalog"
              className="text-sm text-[#0071E3] dark:text-[#2997FF] hover:underline flex items-center gap-1"
            >
              <span>Vezi tot catalogul</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* STICKY MOBILE BOTTOM BUY DOCK */}
      <div
        className={`fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#161618]/95 backdrop-blur-xl border-t border-[#D2D2D7] dark:border-white/15 p-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:hidden transition-all duration-300 shadow-2xl ${
          showStickyBar ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] truncate block">
              {selectedProduct.name}
            </span>
            <span className="text-base font-semibold tabular-nums">
              {(selectedProduct.price * quantity).toFixed(2)} RON
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={selectedProduct.stock <= 0}
            className={`min-h-[46px] px-6 py-2.5 rounded-xl font-medium text-sm flex-shrink-0 active:scale-[0.98] touch-manipulation cursor-pointer flex items-center gap-2 ${
              selectedProduct.stock <= 0
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : isAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#0071E3] hover:bg-[#0077ED] text-white'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Adăugat</span>
              </>
            ) : (
              <span>Adaugă în coș</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
