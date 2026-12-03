'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Plus,
  Minus,
  ArrowRight,
  Tag,
  ShieldCheck,
  Truck,
  PackageCheck,
  X,
} from 'lucide-react';
import { useCart } from '@/lib/store/cart-context';

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    discountAmount,
    shippingCost,
    taxAmount,
    total,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [showCouponField, setShowCouponField] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{ text: string; error: boolean } | null>(null);

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg(null);
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput);
    if (res.success) {
      setCouponMsg({ text: res.message, error: false });
      setCouponInput('');
    } else {
      setCouponMsg({ text: res.message, error: true });
    }
  };

  const freeShippingThreshold = 200;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] py-24 px-4 transition-colors">
        <div className="max-w-xl mx-auto text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C1E] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 text-[#6E6E73] dark:text-[#A1A1A6]" />
          </div>
          <h1 className="font-sans text-3xl sm:text-4xl font-semibold tracking-tight">
            Coșul tău este gol.
          </h1>
          <p className="text-base text-[#6E6E73] dark:text-[#A1A1A6] max-w-md mx-auto leading-relaxed">
            Livrare și retur gratuite pentru comenzile de peste 200 RON. Descoperă serurile botanice EVERGREEN &amp; ISLE.
          </p>
          <div className="pt-3">
            <Link
              href="/catalog"
              className="min-h-[48px] px-7 py-3 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-sans font-medium text-sm transition-all inline-flex items-center justify-center gap-2 active:scale-[0.98] touch-manipulation"
            >
              <span>Continuă cumpărăturile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 transition-colors pb-28 lg:pb-16">
      <div className="max-w-4xl mx-auto">
        {/* Apple Bag Hero Header */}
        <div className="text-center space-y-3 pb-10 border-b border-[#D2D2D7] dark:border-white/15">
          <h1 className="font-sans text-3xl sm:text-5xl font-semibold tracking-tight">
            Totalul coșului tău este <span className="tabular-nums">{total.toFixed(2)} RON</span>.
          </h1>
          <p className="text-base text-[#6E6E73] dark:text-[#A1A1A6]">
            {remainingForFreeShipping > 0 ? (
              <>
                Mai adaugă produse de{' '}
                <strong className="font-medium text-[#1D1D1F] dark:text-white tabular-nums">
                  {remainingForFreeShipping.toFixed(2)} RON
                </strong>{' '}
                pentru livrare gratuită.
              </>
            ) : (
              'Livrare gratuită prin curier rapid sau Sameday Easybox.'
            )}
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => router.push('/checkout')}
              className="w-full sm:w-auto min-w-[260px] min-h-[48px] px-8 py-3 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-sans font-medium text-base transition-all active:scale-[0.98] touch-manipulation cursor-pointer"
            >
              Finalizează comanda
            </button>
          </div>
        </div>

        {/* Cart Items (Apple Hairline Rows) */}
        <div className="divide-y divide-[#D2D2D7] dark:divide-white/15 border-b border-[#D2D2D7] dark:border-white/15">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="py-8 flex flex-col sm:flex-row gap-6 sm:gap-8">
              {/* Thumbnail */}
              <Link
                href={`/product/${product.slug}`}
                className="w-24 h-24 sm:w-32 sm:h-32 relative rounded-2xl overflow-hidden bg-[#F5F5F7] dark:bg-[#1C1C1E] flex-shrink-0"
              >
                <Image
                  src={product.images[0] || '/images/mag-evergrow-bottle.png'}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </Link>

              {/* Details & Actions */}
              <div className="flex-1 flex flex-col justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1 max-w-md">
                    <Link
                      href={`/product/${product.slug}`}
                      className="font-sans text-lg sm:text-xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors block leading-snug"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                      {product.volume}
                    </p>
                  </div>

                  {/* Quantity Stepper + Item Price */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-8">
                    {/* Clean Apple Stepper */}
                    <div className="inline-flex items-center rounded-xl border border-[#D2D2D7] dark:border-white/15 bg-white dark:bg-[#1C1C1E]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-white/10 rounded-l-xl transition-colors touch-manipulation cursor-pointer"
                        aria-label="Scade cantitatea"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-medium tabular-nums min-w-[2rem] text-center">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        disabled={quantity >= product.stock}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-white/10 disabled:opacity-30 rounded-r-xl transition-colors touch-manipulation cursor-pointer"
                        aria-label="Crește cantitatea"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[115px]">
                      <div className="font-sans text-lg sm:text-xl font-semibold tabular-nums">
                        {(product.price * quantity).toFixed(2)} RON
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        className="text-sm text-[#0071E3] dark:text-[#2997FF] hover:underline mt-1 cursor-pointer touch-manipulation"
                      >
                        Elimină
                      </button>
                    </div>
                  </div>
                </div>

                {/* Delivery Info Strip */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] pt-2 border-t border-[#F5F5F7] dark:border-white/5">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#1D1D1F] dark:text-[#F5F5F7]" />
                    <span>În stoc • Livrare 24–48h prin curier</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <PackageCheck className="w-4 h-4 text-[#1D1D1F] dark:text-[#F5F5F7]" />
                    <span>Disponibil și în locker Easybox</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Section (Apple Right-Aligned Breakdown) */}
        <div className="pt-8 sm:pl-[160px] space-y-6">
          {/* Promo Code */}
          <div className="pb-6 border-b border-[#D2D2D7] dark:border-white/15">
            {appliedCoupon ? (
              <div className="flex items-center justify-between text-sm bg-[#F5F5F7] dark:bg-[#1C1C1E] px-4 py-3 rounded-xl">
                <span className="flex items-center gap-2 font-medium">
                  <Tag className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF]" />
                  <span>
                    Cod aplicat: <strong>{appliedCoupon.code}</strong> (-{appliedCoupon.discount_percent}%)
                  </span>
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-[#0071E3] dark:text-[#2997FF] hover:underline text-sm cursor-pointer touch-manipulation flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Elimină</span>
                </button>
              </div>
            ) : !showCouponField ? (
              <button
                type="button"
                onClick={() => setShowCouponField(true)}
                className="text-sm text-[#0071E3] dark:text-[#2997FF] hover:underline font-medium cursor-pointer touch-manipulation"
              >
                + Aplică un cod promoțional
              </button>
            ) : (
              <form onSubmit={handleCouponSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-md">
                <input
                  type="text"
                  placeholder="Cod cupon (ex: EVERGREEN20)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="flex-1 bg-white dark:bg-[#1C1C1E] border border-[#D2D2D7] dark:border-white/15 rounded-xl px-4 py-2.5 text-base sm:text-sm uppercase focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 bg-[#1D1D1F] dark:bg-white text-white dark:text-black text-sm font-medium rounded-xl hover:opacity-90 transition-opacity touch-manipulation cursor-pointer"
                >
                  Aplică
                </button>
              </form>
            )}

            {couponMsg && (
              <p
                className={`text-xs mt-2 ${
                  couponMsg.error ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {couponMsg.text}
              </p>
            )}
          </div>

          {/* Totals */}
          <div className="space-y-3 text-sm sm:text-base">
            <div className="flex justify-between text-[#1D1D1F] dark:text-[#F5F5F7]">
              <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Subtotal</span>
              <span className="tabular-nums font-medium">{subtotal.toFixed(2)} RON</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Reducere ({appliedCoupon?.code})</span>
                <span className="tabular-nums font-medium">-{discountAmount.toFixed(2)} RON</span>
              </div>
            )}

            <div className="flex justify-between text-[#1D1D1F] dark:text-[#F5F5F7]">
              <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Livrare</span>
              <span className="tabular-nums font-medium">
                {shippingCost === 0 ? 'Gratuit' : `${shippingCost.toFixed(2)} RON`}
              </span>
            </div>

            <div className="flex justify-between text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
              <span>TVA (19% inclusă)</span>
              <span className="tabular-nums">{taxAmount.toFixed(2)} RON</span>
            </div>

            <div className="flex justify-between items-baseline pt-4 border-t border-[#D2D2D7] dark:border-white/15">
              <span className="text-xl sm:text-2xl font-semibold">Total</span>
              <span className="text-2xl sm:text-3xl font-semibold tabular-nums">
                {total.toFixed(2)} RON
              </span>
            </div>
          </div>

          {/* Bottom Checkout Action */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Plată securizată Stripe &amp; Google Pay</span>
              </span>
              <button
                type="button"
                onClick={clearCart}
                className="text-[#6E6E73] hover:text-red-500 underline cursor-pointer touch-manipulation"
              >
                Golește coșul
              </button>
            </div>

            <button
              type="button"
              onClick={() => router.push('/checkout')}
              className="w-full sm:w-auto min-w-[260px] min-h-[50px] px-8 py-3.5 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-sans font-medium text-base transition-all shadow-sm active:scale-[0.98] touch-manipulation cursor-pointer"
            >
              Finalizează comanda
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#161618]/95 backdrop-blur-xl border-t border-[#D2D2D7] dark:border-white/15 p-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] shadow-2xl">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] block">Total</span>
            <span className="text-lg font-sans font-semibold tabular-nums block truncate">
              {total.toFixed(2)} RON
            </span>
          </div>
          <button
            type="button"
            onClick={() => router.push('/checkout')}
            className="min-h-[46px] px-6 py-3 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-sans font-medium text-sm active:scale-[0.98] touch-manipulation flex items-center gap-2 flex-shrink-0 cursor-pointer"
          >
            <span>Finalizează</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
