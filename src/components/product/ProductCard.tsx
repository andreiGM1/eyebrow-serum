'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star, ShoppingBag, Check, Eye, Sparkles, Feather } from 'lucide-react';
import { Product } from '@/lib/types';
import { useCart } from '@/lib/store/cart-context';
import StockBadge from './StockBadge';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [isAdded, setIsAdded] = useState(false);

  const discountPercent =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
      : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    addItem(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  return (
    <div className="relative bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800/80 [@media(hover:hover)]:hover:border-teal-700/50 dark:[@media(hover:hover)]:hover:border-teal-400/50 rounded-2xl overflow-hidden transition-all duration-300 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-xl [@media(hover:hover)]:hover:shadow-teal-900/10 flex flex-col justify-between shadow-sm">
      
      {/* Top Image Section (hover media effects isolated from mobile tap targets) */}
      <div className="group/media relative aspect-square w-full overflow-hidden bg-stone-100 dark:bg-zinc-950">
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
          <Image
            src={product.images[0] || '/images/mag-evergrow-bottle.png'}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className={`object-cover object-center transition-all duration-500 ease-out ${
              product.images[1]
                ? '[@media(hover:hover)]:group-hover/media:opacity-0 [@media(hover:hover)]:group-hover/media:scale-105'
                : '[@media(hover:hover)]:group-hover/media:scale-105'
            }`}
          />
          {product.images[1] && (
            <Image
              src={product.images[1]}
              alt={`${product.name} - Prezentare Deschis`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover object-center scale-105 opacity-0 [@media(hover:hover)]:group-hover/media:opacity-100 transition-all duration-500 ease-out"
            />
          )}
        </Link>

        {/* Badges Container */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start pointer-events-none">
          {product.badge && (
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase bg-teal-800 text-white dark:bg-teal-700 shadow-md flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-teal-200" />
              <span>{product.badge}</span>
            </span>
          )}
          {discountPercent && (
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase bg-red-600 text-white shadow-md">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Volume tag (Fixed for Light & Dark mode contrast) */}
        <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-obsidian-950/85 backdrop-blur-sm border border-stone-300 dark:border-zinc-800/80 px-2.5 py-0.5 rounded text-[10px] font-mono text-stone-800 dark:text-zinc-300 shadow-sm font-semibold pointer-events-none">
          {product.volume}
        </div>

        {/* Quick View overlay button (Desktop hover only so mobile never swallows first tap) */}
        <div className="hidden md:flex absolute inset-0 bg-black/40 opacity-0 [@media(hover:hover)]:group-hover/media:opacity-100 transition-opacity items-center justify-center pointer-events-none">
          <span className="px-4 py-2 rounded-full bg-obsidian-950/90 border border-teal-500/60 text-teal-200 text-xs font-medium flex items-center gap-1.5 shadow-xl transform translate-y-3 [@media(hover:hover)]:group-hover/media:translate-y-0 transition-transform duration-300">
            <Eye className="w-3.5 h-3.5 text-teal-300" />
            Vezi Detalii &amp; Ingrediente
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Reviews Rating */}
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.floor(product.rating)
                      ? 'fill-amber-500 text-amber-500'
                      : 'text-stone-300 dark:text-zinc-600'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-mono text-stone-500 dark:text-zinc-400">
              {product.rating.toFixed(2)} ({product.review_count})
            </span>
          </div>

          {/* Product Title */}
          <Link href={`/product/${product.slug}`}>
            <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-zinc-100 [@media(hover:hover)]:hover:text-teal-800 dark:[@media(hover:hover)]:hover:text-teal-300 transition-colors line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Subtitle / Short Description */}
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-2 line-clamp-2 leading-relaxed">
            {product.short_description}
          </p>

          {/* Active Ingredients Highlights */}
          {product.active_ingredients && product.active_ingredients.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {product.active_ingredients.slice(0, 2).map((ing, idx) => (
                <span
                  key={idx}
                  className="text-[11px] px-2 py-0.5 rounded-full bg-teal-800/10 text-teal-950 dark:text-teal-200 border border-teal-700/20 flex items-center gap-1 font-medium"
                >
                  <Feather className="w-3 h-3 text-teal-700 dark:text-teal-400" />
                  <span>{ing.name.split('(')[0].trim()}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Section: Stock, Price & Add Button */}
        <div className="mt-5 pt-4 border-t border-stone-200 dark:border-zinc-800/80">
          <div className="mb-3">
            <StockBadge stock={product.stock} />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-serif font-bold text-stone-950 dark:text-white">
                  {product.price.toFixed(2)} RON
                </span>
                {product.compare_at_price && (
                  <span className="text-xs text-stone-400 dark:text-zinc-500 line-through font-mono">
                    {product.compare_at_price.toFixed(2)} RON
                  </span>
                )}
              </div>
              <span className="text-[10px] text-stone-500 dark:text-zinc-500 block">TVA 19% inclus</span>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`relative z-10 min-h-[44px] px-4 py-2.5 rounded-xl font-medium text-xs flex items-center gap-1.5 transition-all duration-200 active:scale-95 shadow-md touch-manipulation cursor-pointer ${
                product.stock <= 0
                  ? 'bg-stone-200 dark:bg-zinc-800 text-stone-400 dark:text-zinc-500 cursor-not-allowed border border-stone-300 dark:border-zinc-700/40'
                  : isAdded
                  ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                  : 'bg-teal-800 [@media(hover:hover)]:hover:bg-teal-700 text-white dark:bg-teal-700 dark:[@media(hover:hover)]:hover:bg-teal-600 font-semibold shadow-teal-900/20'
              }`}
              aria-label="Adaugă în coș"
            >
              {isAdded ? (
                <>
                  <Check className="w-4 h-4 animate-in zoom-in" />
                  <span>Adăugat</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Adaugă</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
