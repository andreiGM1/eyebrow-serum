'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  ArrowRight,
  Tag,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '@/lib/store/cart-context';

export default function CartDrawer() {
  const router = useRouter();
  const {
    items,
    isCartOpen,
    closeCart,
    removeItem,
    updateQuantity,
    subtotal,
    discountAmount,
    shippingCost,
    taxAmount,
    total,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponCodeInput.trim()) return;

    const res = applyCoupon(couponCodeInput);
    if (res.success) {
      setCouponSuccess(res.message);
      setCouponCodeInput('');
    } else {
      setCouponError(res.message);
    }
  };

  const freeShippingThreshold = 200;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" data-drawer="cart" data-prevent-hero-scroll="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md h-[100dvh] bg-white dark:bg-[#161618] border-l border-[#D2D2D7] dark:border-white/15 shadow-2xl flex flex-col justify-between text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors">
          
          {/* Header */}
          <div className="px-6 py-4 border-b border-[#D2D2D7] dark:border-white/10 flex items-center justify-between">
            <h2 className="font-sans font-semibold text-xl tracking-tight">Coșul tău</h2>
            <button
              type="button"
              onClick={closeCart}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white rounded-full hover:bg-[#F5F5F7] dark:hover:bg-white/10 transition-colors touch-manipulation cursor-pointer"
              aria-label="Închide coșul"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Minimal Shipping Status Bar */}
          <div className="px-6 py-3 bg-[#F5F5F7] dark:bg-[#1C1C1E] border-b border-[#D2D2D7]/70 dark:border-white/10">
            <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-1.5">
              {remainingForFreeShipping > 0 ? (
                <>
                  Mai adaugă{' '}
                  <strong className="font-semibold text-[#1D1D1F] dark:text-white tabular-nums">
                    {remainingForFreeShipping.toFixed(2)} RON
                  </strong>{' '}
                  pentru livrare gratuită.
                </>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  Livrare gratuită prin curier sau Easybox.
                </span>
              )}
            </div>
            <div className="w-full h-1 bg-[#D2D2D7] dark:bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0071E3] transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto px-6 divide-y divide-[#D2D2D7]/70 dark:divide-white/10">
            {items.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C1E] flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-6 h-6 text-[#6E6E73] dark:text-[#A1A1A6]" />
                </div>
                <h3 className="font-sans text-lg font-semibold">Coșul tău este gol.</h3>
                <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] max-w-xs mx-auto">
                  Explorează serurile botanice EVERGREEN &amp; ISLE pentru sprâncene și gene.
                </p>
                <div className="pt-2">
                  <Link
                    href="/catalog"
                    onClick={closeCart}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium text-sm transition-colors"
                  >
                    <span>Explorează catalogul</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : (
              items.map(({ product, quantity }) => (
                <div key={product.id} className="py-5 flex gap-4">
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={closeCart}
                    className="w-20 h-20 relative rounded-2xl overflow-hidden bg-[#F5F5F7] dark:bg-[#1C1C1E] flex-shrink-0"
                  >
                    <Image
                      src={product.images[0] || '/images/mag-evergrow-bottle.png'}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={closeCart}
                          className="text-sm font-sans font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors line-clamp-2 leading-snug"
                        >
                          {product.name}
                        </Link>
                        <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                          {product.volume}
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-sans font-semibold tabular-nums">
                          {(product.price * quantity).toFixed(2)} RON
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center border border-[#D2D2D7] dark:border-white/15 rounded-lg bg-white dark:bg-[#1C1C1E]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-white/10 rounded-l-lg transition-colors touch-manipulation cursor-pointer"
                          aria-label="Scade cantitate"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-medium tabular-nums min-w-[1.5rem] text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          disabled={quantity >= product.stock}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-white/10 disabled:opacity-30 rounded-r-lg transition-colors touch-manipulation cursor-pointer"
                          aria-label="Crește cantitate"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        className="text-xs text-[#0071E3] dark:text-[#2997FF] hover:underline py-2 px-1 touch-manipulation cursor-pointer"
                      >
                        Elimină
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Summary */}
          {items.length > 0 && (
            <div className="p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] bg-[#F5F5F7] dark:bg-[#1C1C1E] border-t border-[#D2D2D7] dark:border-white/10 space-y-4">
              {/* Voucher Code */}
              <div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-white dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 px-3.5 py-2 rounded-xl text-xs">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="w-3.5 h-3.5 text-[#0071E3]" />
                      Cod: <strong>{appliedCoupon.code}</strong> (-{appliedCoupon.discount_percent}%)
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[#0071E3] dark:text-[#2997FF] hover:underline text-xs py-1 px-1 cursor-pointer"
                    >
                      Elimină
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Cod promoțional (ex: EVERGREEN20)"
                      value={couponCodeInput}
                      onChange={(e) => setCouponCodeInput(e.target.value)}
                      className="flex-1 bg-white dark:bg-black/40 border border-[#D2D2D7] dark:border-white/15 rounded-xl px-3.5 py-2.5 text-base sm:text-xs uppercase focus:outline-none focus:border-[#0071E3]"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] px-4 py-2 bg-[#1D1D1F] dark:bg-white text-white dark:text-black text-xs rounded-xl hover:opacity-90 transition-opacity font-medium touch-manipulation cursor-pointer"
                    >
                      Aplică
                    </button>
                  </form>
                )}

                {couponError && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">{couponError}</p>
                )}
                {couponSuccess && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">{couponSuccess}</p>
                )}
              </div>

              {/* Breakdown */}
              <div className="space-y-1.5 text-sm border-t border-[#D2D2D7] dark:border-white/10 pt-3">
                <div className="flex justify-between text-[#6E6E73] dark:text-[#A1A1A6]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] font-medium">
                    {subtotal.toFixed(2)} RON
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Reducere</span>
                    <span className="tabular-nums font-medium">-{discountAmount.toFixed(2)} RON</span>
                  </div>
                )}

                <div className="flex justify-between text-[#6E6E73] dark:text-[#A1A1A6]">
                  <span>Livrare</span>
                  <span className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] font-medium">
                    {shippingCost === 0 ? 'Gratuit' : `${shippingCost.toFixed(2)} RON`}
                  </span>
                </div>

                <div className="flex justify-between text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  <span>TVA (19% inclusă)</span>
                  <span className="tabular-nums">{taxAmount.toFixed(2)} RON</span>
                </div>

                <div className="flex justify-between items-baseline text-lg font-semibold pt-2 border-t border-[#D2D2D7] dark:border-white/10">
                  <span>Total</span>
                  <span className="tabular-nums">{total.toFixed(2)} RON</span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    closeCart();
                    router.push('/checkout');
                  }}
                  className="w-full min-h-[48px] bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98] touch-manipulation cursor-pointer"
                >
                  <span>Finalizează comanda</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="inline-block py-1.5 text-xs text-[#0071E3] dark:text-[#2997FF] hover:underline touch-manipulation"
                  >
                    Vezi pagina coșului
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Plată securizată Stripe &amp; Google Pay</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
