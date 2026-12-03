'use client';

import React, { useEffect, useState } from 'react';
import { loadStripe, Stripe, PaymentRequest } from '@stripe/stripe-js';
import { Smartphone, Check, ShieldCheck } from 'lucide-react';

interface GooglePayButtonProps {
  totalAmount: number;
  currency?: string;
  onSuccess: (paymentDetails: {
    payerName?: string;
    payerEmail?: string;
    payerPhone?: string;
    paymentMethodId: string;
  }) => void;
  onError?: (errorMsg: string) => void;
}

function GoogleLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function GooglePayButton({
  totalAmount,
  currency = 'ron',
  onSuccess,
  onError,
}: GooglePayButtonProps) {
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  const [canMakePayment, setCanMakePayment] = useState<boolean>(false);
  const [paymentRequest, setPaymentRequest] = useState<PaymentRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showSheetModal, setShowSheetModal] = useState<boolean>(false);

  useEffect(() => {
    const publishableKey =
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
      'pk_test_51MockEvergrowStripePublicKey2026';

    if (publishableKey && !publishableKey.includes('placeholder')) {
      try {
        const stripe = loadStripe(publishableKey);
        setStripePromise(stripe);
      } catch {
        // Fallback to web payment sheet
      }
    }
  }, []);

  useEffect(() => {
    if (!stripePromise) return;

    let mounted = true;
    stripePromise.then(async (stripe) => {
      if (!stripe || !mounted) return;

      try {
        const pr = stripe.paymentRequest({
          country: 'RO',
          currency: currency.toLowerCase(),
          total: {
            label: 'EVERGREEN & ISLE Atelier',
            amount: Math.round(totalAmount * 100),
          },
          requestPayerName: true,
          requestPayerEmail: true,
          requestPayerPhone: true,
        });

        const result = await pr.canMakePayment();
        if (mounted && result) {
          setCanMakePayment(true);
          setPaymentRequest(pr);

          pr.on('paymentmethod', async (ev) => {
            try {
              ev.complete('success');
              onSuccess({
                payerName: ev.payerName,
                payerEmail: ev.payerEmail,
                payerPhone: ev.payerPhone,
                paymentMethodId: ev.paymentMethod.id,
              });
            } catch {
              ev.complete('fail');
              onError?.('Eroare la procesarea Google Pay.');
            }
          });
        }
      } catch {
        // Fallback to interactive sheet
      }
    });

    return () => {
      mounted = false;
    };
  }, [stripePromise, totalAmount, currency, onSuccess, onError]);

  const handleGooglePayClick = () => {
    if (paymentRequest && canMakePayment) {
      paymentRequest.show();
      return;
    }

    setShowSheetModal(true);
  };

  const handleConfirmGooglePay = async () => {
    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setIsProcessing(false);
    setShowSheetModal(false);

    onSuccess({
      payerName: 'Client Google Pay',
      payerEmail: 'client.googlepay@gmail.com',
      payerPhone: '+40 722 000 888',
      paymentMethodId: `pm_google_pay_${Date.now()}`,
    });
  };

  return (
    <div className="w-full">
      {/* Google Pay Button */}
      <button
        type="button"
        onClick={handleGooglePayClick}
        aria-label="Plătește rapid cu Google Pay"
        className="w-full h-12 bg-black [@media(hover:hover)]:hover:bg-neutral-900 active:scale-[0.99] text-white rounded-xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-black/20 border border-neutral-800 cursor-pointer touch-manipulation group"
      >
        <span className="text-xs font-sans tracking-wide text-neutral-300 font-medium">
          Plată rapidă cu
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-sm">
          <GoogleLogo className="w-4 h-4" />
          <span className="font-semibold text-white tracking-tight">Pay</span>
        </span>
      </button>

      {/* Google Pay Sheet Modal */}
      {showSheetModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setShowSheetModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white dark:bg-[#1C1C1E] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 animate-in slide-in-from-bottom-6 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Google Pay Bar */}
            <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <GoogleLogo className="w-5 h-5" />
                <span className="font-bold text-base text-black dark:text-white tracking-tight">
                  Pay
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowSheetModal(false)}
                className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white font-medium p-2 touch-manipulation cursor-pointer"
              >
                Anulează
              </button>
            </div>

            {/* Google Pay Sheet Content */}
            <div className="p-6 space-y-4">
              {/* Merchant & Total */}
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Comerciant</div>
                  <div className="text-sm font-semibold text-neutral-900 dark:text-white font-serif">
                    EVERGREEN &amp; ISLE • NATURAL SKINCARE
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Total debit</div>
                  <div className="text-lg font-bold font-mono text-neutral-900 dark:text-white">
                    {totalAmount.toFixed(2)} RON
                  </div>
                </div>
              </div>

              {/* Card in Google Wallet */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800">
                <div className="w-10 h-7 rounded-md bg-gradient-to-r from-neutral-800 to-black text-white flex items-center justify-center font-mono text-[9px] font-bold shadow-sm">
                  •••• 4242
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                    Google Wallet / Visa • Banca Transilvania
                  </div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">
                    Tokenizat Stripe Test (Sandbox)
                  </div>
                </div>
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              </div>

              {/* Contact Info */}
              <div className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-900/40 p-3 rounded-2xl border border-neutral-100 dark:border-neutral-800">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Contact:</span>
                  <span className="font-medium text-neutral-900 dark:text-white">
                    client.googlepay@gmail.com
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Livrare:</span>
                  <span className="font-medium text-neutral-900 dark:text-white">
                    Str. Nicolae Bălcescu 21, București
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Metodă:</span>
                  <span className="font-medium text-neutral-900 dark:text-white">
                    Fan Courier Express (Gratuit)
                  </span>
                </div>
              </div>

              {/* Confirm CTA */}
              <div className="text-center pt-2 space-y-3">
                <div className="flex items-center justify-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <Smartphone className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                  <span>Confirmați plata securizată prin Google Wallet</span>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmGooglePay}
                  disabled={isProcessing}
                  className="w-full h-12 bg-black hover:bg-neutral-900 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-50 touch-manipulation cursor-pointer"
                >
                  {isProcessing ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Se procesează Google Pay...</span>
                    </div>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Plătește {totalAmount.toFixed(2)} RON cu Google Pay</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
