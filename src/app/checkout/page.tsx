'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  Lock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Truck,
  PackageCheck,
  MapPin,
  Search,
} from 'lucide-react';
import { useCart } from '@/lib/store/cart-context';
import { useAuth } from '@/lib/store/auth-context';
import { addOrderToStore } from '@/lib/store/products-store';
import { Order, OrderItem } from '@/lib/types';
import { EASYBOX_LOCKERS, EasyboxLocker, getSavedShippingPrefs } from '@/lib/shipping';
import { createClient } from '@/lib/supabase/client';
import GooglePayButton from '@/components/checkout/GooglePayButton';

const createUuid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });

const appleInputClass =
  'w-full bg-white dark:bg-[#1C1C1E] border border-[#D2D2D7] dark:border-white/15 rounded-xl px-4 py-3 text-base text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20 transition-all';

export default function CheckoutPage() {
  const router = useRouter();
  const { user: authUser } = useAuth();
  const {
    items,
    subtotal,
    discountAmount,
    shippingCost,
    taxAmount,
    total,
    appliedCoupon,
    clearCart,
  } = useCart();

  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    county: 'București',
    postalCode: '',
    country: 'România',
    isCompany: false,
    companyName: '',
    cui: '',
    regCom: '',
    notes: '',
  });

  // Delivery method states (Courier vs Sameday Easybox)
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'easybox'>('courier');
  const [easyboxQuery, setEasyboxQuery] = useState('');
  const [selectedEasybox, setSelectedEasybox] = useState<EasyboxLocker | null>(EASYBOX_LOCKERS[0]);
  const [useCustomEasybox, setUseCustomEasybox] = useState(false);
  const [customEasyboxText, setCustomEasyboxText] = useState('');
  const [customEasyboxCity, setCustomEasyboxCity] = useState('');

  // Card inputs
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Pre-fill saved account contact, shipping address, and Easybox preferences
  useEffect(() => {
    const localPrefs = getSavedShippingPrefs(authUser?.id ?? null);
    if (localPrefs) {
      setDeliveryMethod(localPrefs.deliveryMethod);
      setUseCustomEasybox(localPrefs.useCustomEasybox);
      setCustomEasyboxText(localPrefs.customEasyboxText);
      setCustomEasyboxCity(localPrefs.customEasyboxCity);
      const matched = EASYBOX_LOCKERS.find((l) => l.id === localPrefs.easyboxId);
      if (matched) setSelectedEasybox(matched);
      setFormData((prev) => ({
        ...prev,
        street: prev.street || localPrefs.street,
        city: prev.city || localPrefs.city,
        county: localPrefs.county || prev.county,
        postalCode: prev.postalCode || localPrefs.postalCode,
        isCompany: localPrefs.isCompany,
        companyName: prev.companyName || localPrefs.companyName,
        cui: prev.cui || localPrefs.cui,
        regCom: prev.regCom || localPrefs.regCom,
      }));
    }

    async function loadAccountContact() {
      try {
        const supabase = createClient();
        if (!supabase) return;
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const metaShipping = user.user_metadata?.saved_shipping;
        if (metaShipping) {
          setDeliveryMethod(metaShipping.deliveryMethod || 'courier');
          setUseCustomEasybox(Boolean(metaShipping.useCustomEasybox));
          if (metaShipping.customEasyboxText) setCustomEasyboxText(metaShipping.customEasyboxText);
          if (metaShipping.customEasyboxCity) setCustomEasyboxCity(metaShipping.customEasyboxCity);
          const matched = EASYBOX_LOCKERS.find((l) => l.id === metaShipping.easyboxId);
          if (matched) setSelectedEasybox(matched);
        }

        const rawPhone = String(user.user_metadata?.phone || '').trim();
        const safePhone = rawPhone && rawPhone !== '0' ? rawPhone : '';

        setFormData((prev) => ({
          ...prev,
          fullName: prev.fullName || user.user_metadata?.full_name || '',
          email: prev.email || user.email || '',
          phone: prev.phone || safePhone,
          street: prev.street || metaShipping?.street || '',
          city: prev.city || metaShipping?.city || '',
          county: metaShipping?.county || prev.county,
          postalCode: prev.postalCode || metaShipping?.postalCode || '',
          isCompany:
            typeof metaShipping?.isCompany === 'boolean' ? metaShipping.isCompany : prev.isCompany,
          companyName: prev.companyName || metaShipping?.companyName || '',
          cui: prev.cui || metaShipping?.cui || '',
          regCom: prev.regCom || metaShipping?.regCom || '',
        }));
      } catch {
        // Ignore silent pre-fill failures
      }
    }

    loadAccountContact();
  }, [authUser?.id]);

  const filteredLockers = EASYBOX_LOCKERS.filter((locker) => {
    const q = easyboxQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      locker.name.toLowerCase().includes(q) ||
      locker.city.toLowerCase().includes(q) ||
      locker.county.toLowerCase().includes(q) ||
      locker.address.toLowerCase().includes(q)
    );
  });

  const resolvedEasybox =
    deliveryMethod === 'easybox'
      ? useCustomEasybox
        ? {
            name: customEasyboxText.trim() || 'Easybox Personalizat',
            street: customEasyboxText.trim(),
            city: customEasyboxCity.trim() || formData.city || 'România',
            county: formData.county || customEasyboxCity.trim() || '-',
          }
        : selectedEasybox
        ? {
            name: `${selectedEasybox.name} (${selectedEasybox.city})`,
            street: `${selectedEasybox.name} — ${selectedEasybox.address}`,
            city: selectedEasybox.city,
            county: selectedEasybox.county,
          }
        : null
      : null;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] py-24 px-4 text-center transition-colors">
        <div className="max-w-md mx-auto space-y-4">
          <h2 className="font-sans text-3xl font-semibold tracking-tight">Coșul tău este gol.</h2>
          <p className="text-base text-[#6E6E73] dark:text-[#A1A1A6]">
            Adaugă produse în coș înainte de a finaliza comanda.
          </p>
          <div className="pt-2">
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium text-sm transition-all active:scale-[0.98] touch-manipulation"
            >
              <span>Vezi catalogul</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.fullName || !formData.email || !formData.phone) {
      setErrorMsg('Te rugăm să completezi numele, telefonul și adresa de email.');
      return;
    }

    if (deliveryMethod === 'courier' && (!formData.street || !formData.city)) {
      setErrorMsg('Te rugăm să completezi adresa și orașul pentru livrarea prin curier.');
      return;
    }

    if (deliveryMethod === 'easybox') {
      if (useCustomEasybox && (!customEasyboxText.trim() || !customEasyboxCity.trim())) {
        setErrorMsg('Te rugăm să introduci localitatea și numele/adresa lockerului Easybox dorit.');
        return;
      }
      if (!useCustomEasybox && !selectedEasybox) {
        setErrorMsg('Te rugăm să selectezi un locker Easybox din listă.');
        return;
      }
    }

    if (formData.isCompany && (!formData.companyName || !formData.cui)) {
      setErrorMsg('Te rugăm să completezi datele firmei pentru factura fiscală.');
      return;
    }

    const cleanCard = cardNumber.replace(/\s+/g, '');
    if (cleanCard.length < 15) {
      setErrorMsg('Te rugăm să introduceți un număr valid de card bancar.');
      return;
    }

    setIsProcessing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const orderNumberSeq = Math.floor(1000 + Math.random() * 9000);
      const orderId = createUuid();
      const invoiceNumber = 2000 + orderNumberSeq;

      const orderItems: OrderItem[] = items.map((item) => ({
        id: createUuid(),
        order_id: orderId,
        product_id: item.product.id,
        product_name: item.product.name,
        product_image: item.product.images[0] || '/images/mag-evergrow-bottle.png',
        unit_price: item.product.price,
        quantity: item.quantity,
        total_price: item.product.price * item.quantity,
      }));

      const newOrder: Order = {
        id: orderId,
        order_number: `EVI-2026-${orderNumberSeq}`,
        invoice_series: 'EVI-SER',
        invoice_number: invoiceNumber,
        user_id: authUser?.id || 'guest',
        status: 'paid',
        payment_status: 'paid',
        payment_intent_id: `pi_card_${Date.now()}`,
        customer_name: formData.fullName,
        customer_email: formData.email,
        customer_phone: formData.phone,
        shipping_address: {
          fullName: formData.fullName,
          street: deliveryMethod === 'easybox' && resolvedEasybox ? resolvedEasybox.street : formData.street,
          city: deliveryMethod === 'easybox' && resolvedEasybox ? resolvedEasybox.city : formData.city,
          county: deliveryMethod === 'easybox' && resolvedEasybox ? resolvedEasybox.county : formData.county,
          postalCode: formData.postalCode,
          country: formData.country,
          phone: formData.phone,
          deliveryMethod,
          easyboxName: deliveryMethod === 'easybox' && resolvedEasybox ? resolvedEasybox.name : undefined,
        },
        billing_address: formData.isCompany
          ? {
              fullName: formData.fullName,
              companyName: formData.companyName,
              cui: formData.cui,
              regCom: formData.regCom,
              street: formData.street,
              city: formData.city,
              county: formData.county,
              postalCode: formData.postalCode,
              country: formData.country,
              phone: formData.phone,
            }
          : undefined,
        subtotal,
        discount_amount: discountAmount,
        shipping_cost: shippingCost,
        tax_amount: taxAmount,
        total,
        coupon_code: appliedCoupon ? appliedCoupon.code : undefined,
        notes: [
          formData.notes,
          deliveryMethod === 'easybox' && resolvedEasybox ? `Sameday Easybox: ${resolvedEasybox.name}` : null,
        ]
          .filter(Boolean)
          .join(' • '),
        items: orderItems,
        created_at: new Date().toISOString(),
      };

      await addOrderToStore(newOrder);
      sessionStorage.setItem('evergrow_last_order', JSON.stringify(newOrder));
      clearCart();
      router.push(`/checkout/success?order_id=${newOrder.id}`);
    } catch {
      setErrorMsg('A apărut o problemă la autorizarea plății. Te rugăm să reîncerci.');
      setIsProcessing(false);
    }
  };

  const handleGooglePaySuccess = async (details: {
    payerName?: string;
    payerEmail?: string;
    payerPhone?: string;
    paymentMethodId: string;
  }) => {
    setIsProcessing(true);

    const orderNumberSeq = Math.floor(1000 + Math.random() * 9000);
    const orderId = createUuid();
    const invoiceNumber = 2000 + orderNumberSeq;

    const orderItems: OrderItem[] = items.map((item) => ({
      id: createUuid(),
      order_id: orderId,
      product_id: item.product.id,
      product_name: item.product.name,
      product_image: item.product.images[0] || '/images/mag-evergrow-bottle.png',
      unit_price: item.product.price,
      quantity: item.quantity,
      total_price: item.product.price * item.quantity,
    }));

    const customerName =
      details.payerName || formData.fullName || authUser?.user_metadata?.full_name || 'Client Google Pay';
    const customerEmail = details.payerEmail || formData.email || authUser?.email || '';
    const customerPhone = details.payerPhone || formData.phone || '';

    const newOrder: Order = {
      id: orderId,
      order_number: `EVI-2026-${orderNumberSeq}`,
      invoice_series: 'EVI-SER',
      invoice_number: invoiceNumber,
      user_id: authUser?.id || 'guest',
      status: 'paid',
      payment_status: 'paid',
      payment_intent_id: details.paymentMethodId || `pi_google_pay_${Date.now()}`,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      shipping_address: {
        fullName: customerName,
        street:
          deliveryMethod === 'easybox' && resolvedEasybox
            ? resolvedEasybox.street
            : formData.street || 'Adresă confirmată prin Google Pay',
        city:
          deliveryMethod === 'easybox' && resolvedEasybox
            ? resolvedEasybox.city
            : formData.city || 'București',
        county:
          deliveryMethod === 'easybox' && resolvedEasybox
            ? resolvedEasybox.county
            : formData.county || 'Sector 1',
        postalCode: formData.postalCode || '',
        country: formData.country || 'România',
        phone: customerPhone,
        deliveryMethod,
        easyboxName: deliveryMethod === 'easybox' && resolvedEasybox ? resolvedEasybox.name : undefined,
      },
      subtotal,
      discount_amount: discountAmount,
      shipping_cost: shippingCost,
      tax_amount: taxAmount,
      total,
      coupon_code: appliedCoupon ? appliedCoupon.code : undefined,
      notes: [
        formData.notes,
        deliveryMethod === 'easybox' && resolvedEasybox ? `Sameday Easybox: ${resolvedEasybox.name}` : null,
        'Plată securizată Google Pay',
      ]
        .filter(Boolean)
        .join(' • '),
      items: orderItems,
      created_at: new Date().toISOString(),
    };

    await addOrderToStore(newOrder);
    sessionStorage.setItem('evergrow_last_order', JSON.stringify(newOrder));
    clearCart();
    router.push(`/checkout/success?order_id=${newOrder.id}`);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] py-10 sm:py-14 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Apple Checkout Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D2D2D7] dark:border-white/15">
          <div className="space-y-1">
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 text-sm text-[#0071E3] dark:text-[#2997FF] hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Înapoi la coș</span>
            </Link>
            <h1 className="font-sans text-3xl sm:text-4xl font-semibold tracking-tight">
              Finalizare comandă
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
            <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Plată criptată SSL • Sumar comandă: <strong className="text-[#1D1D1F] dark:text-white tabular-nums">{total.toFixed(2)} RON</strong></span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-500/40 text-sm text-red-800 dark:text-red-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Apple Clean Steps */}
          <div className="lg:col-span-7 space-y-10">
            
            {/* Step 1: Delivery Method & Address (Apple "How would you like to get your order?") */}
            <section className="space-y-5 pb-10 border-b border-[#D2D2D7] dark:border-white/15">
              <h2 className="font-sans text-2xl font-semibold tracking-tight">
                Cum dorești să primești comanda?
              </h2>

              {/* Apple Selector Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('courier')}
                  className={`p-4 rounded-xl border text-left transition-all touch-manipulation cursor-pointer flex items-start justify-between gap-3 ${
                    deliveryMethod === 'courier'
                      ? 'border-[#0071E3] ring-1 ring-[#0071E3] bg-[#0071E3]/[0.04] dark:bg-[#0071E3]/10'
                      : 'border-[#D2D2D7] dark:border-white/15 bg-white dark:bg-[#1C1C1E] hover:border-[#86868B]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-sans font-semibold text-base">
                      <Truck className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF]" />
                      <span>Curier rapid</span>
                    </div>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      Acasă sau la birou • 24–48h
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap">
                    {shippingCost === 0 ? 'Gratuit' : `${shippingCost.toFixed(0)} RON`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('easybox')}
                  className={`p-4 rounded-xl border text-left transition-all touch-manipulation cursor-pointer flex items-start justify-between gap-3 ${
                    deliveryMethod === 'easybox'
                      ? 'border-[#0071E3] ring-1 ring-[#0071E3] bg-[#0071E3]/[0.04] dark:bg-[#0071E3]/10'
                      : 'border-[#D2D2D7] dark:border-white/15 bg-white dark:bg-[#1C1C1E] hover:border-[#86868B]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-sans font-semibold text-base">
                      <PackageCheck className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF]" />
                      <span>Easybox 24/7</span>
                    </div>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      Alegi lockerul dorit
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap">
                    {shippingCost === 0 ? 'Gratuit' : `${shippingCost.toFixed(0)} RON`}
                  </span>
                </button>
              </div>

              {deliveryMethod === 'courier' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                      Stradă, număr, bloc, apartament *
                    </label>
                    <input
                      type="text"
                      required={deliveryMethod === 'courier'}
                      autoComplete="street-address"
                      placeholder="Calea Victoriei nr. 120, Bl. A, Ap. 4"
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                      className={appleInputClass}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                      Oraș / Localitate *
                    </label>
                    <input
                      type="text"
                      required={deliveryMethod === 'courier'}
                      autoComplete="address-level2"
                      placeholder="București"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className={appleInputClass}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                      Județ / Sector *
                    </label>
                    <input
                      type="text"
                      required={deliveryMethod === 'courier'}
                      autoComplete="address-level1"
                      placeholder="Sector 1"
                      value={formData.county}
                      onChange={(e) => setFormData({ ...formData, county: e.target.value })}
                      className={appleInputClass}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                      Cod poștal
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="010098"
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      className={appleInputClass}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                      Țară
                    </label>
                    <input
                      type="text"
                      disabled
                      value={formData.country}
                      className="w-full bg-[#F5F5F7] dark:bg-[#1C1C1E]/60 border border-[#D2D2D7] dark:border-white/10 rounded-xl px-4 py-3 text-base text-[#6E6E73] cursor-not-allowed"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4 pt-2 animate-in fade-in duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      Selectează lockerul Easybox *
                    </span>
                    <button
                      type="button"
                      onClick={() => setUseCustomEasybox((prev) => !prev)}
                      className="text-sm text-[#0071E3] dark:text-[#2997FF] hover:underline text-left cursor-pointer"
                    >
                      {useCustomEasybox ? '← Înapoi la listă' : 'Scrie manual alt Easybox →'}
                    </button>
                  </div>

                  {!useCustomEasybox ? (
                    <div className="space-y-3">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Caută oraș, sector sau locker (ex: Cluj, Mega Mall...)"
                          value={easyboxQuery}
                          onChange={(e) => setEasyboxQuery(e.target.value)}
                          className={`${appleInputClass} pl-10`}
                        />
                        <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>

                      <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1">
                        {filteredLockers.length > 0 ? (
                          filteredLockers.map((locker) => {
                            const isSelected = selectedEasybox?.id === locker.id;
                            return (
                              <button
                                key={locker.id}
                                type="button"
                                onClick={() => setSelectedEasybox(locker)}
                                className={`w-full p-4 rounded-xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer touch-manipulation ${
                                  isSelected
                                    ? 'border-[#0071E3] ring-1 ring-[#0071E3] bg-[#0071E3]/[0.04] dark:bg-[#0071E3]/10'
                                    : 'border-[#D2D2D7] dark:border-white/15 bg-white dark:bg-[#1C1C1E] hover:border-[#86868B]'
                                }`}
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <MapPin
                                    className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                                      isSelected ? 'text-[#0071E3] dark:text-[#2997FF]' : 'text-[#86868B]'
                                    }`}
                                  />
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold">{locker.name}</div>
                                    <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                                      {locker.city} ({locker.county}) • {locker.address}
                                    </div>
                                  </div>
                                </div>
                                {isSelected && (
                                  <CheckCircle2 className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF] flex-shrink-0 mt-0.5" />
                                )}
                              </button>
                            );
                          })
                        ) : (
                          <div className="p-4 rounded-xl border border-[#D2D2D7] dark:border-white/15 text-center space-y-2">
                            <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                              Nu am găsit lockere pentru „{easyboxQuery}”.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setUseCustomEasybox(true);
                                setCustomEasyboxCity(easyboxQuery);
                              }}
                              className="text-sm font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline cursor-pointer"
                            >
                              Introdu manual lockerul din {easyboxQuery || 'orașul tău'} &rarr;
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                          Oraș / Localitate *
                        </label>
                        <input
                          type="text"
                          required={deliveryMethod === 'easybox' && useCustomEasybox}
                          placeholder="Ex: Ploiești"
                          value={customEasyboxCity}
                          onChange={(e) => setCustomEasyboxCity(e.target.value)}
                          className={appleInputClass}
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                          Nume / Adresă Easybox *
                        </label>
                        <input
                          type="text"
                          required={deliveryMethod === 'easybox' && useCustomEasybox}
                          placeholder="Ex: Easybox Kaufland Nord"
                          value={customEasyboxText}
                          onChange={(e) => setCustomEasyboxText(e.target.value)}
                          className={appleInputClass}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Step 2: Contact Details */}
            <section className="space-y-5 pb-10 border-b border-[#D2D2D7] dark:border-white/15">
              <h2 className="font-sans text-2xl font-semibold tracking-tight">
                Date de contact
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                    Nume și prenume *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Elena Ionescu"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className={appleInputClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                    Telefon mobil *
                  </label>
                  <input
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="0722 000 000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={appleInputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                    Adresă email (pentru factura fiscală PDF) *
                  </label>
                  <input
                    type="email"
                    required
                    inputMode="email"
                    autoComplete="email"
                    placeholder="elena.ionescu@exemplu.ro"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={appleInputClass}
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm text-[#1D1D1F] dark:text-[#F5F5F7]">
                  <input
                    type="checkbox"
                    checked={formData.isCompany}
                    onChange={(e) => setFormData({ ...formData, isCompany: e.target.checked })}
                    className="w-4 h-4 rounded border-[#D2D2D7] text-[#0071E3] focus:ring-[#0071E3]"
                  />
                  <span>Factură pe persoană juridică (Firmă / SRL)</span>
                </label>

                {formData.isCompany && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 animate-in fade-in duration-200">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                        Denumire firmă *
                      </label>
                      <input
                        type="text"
                        autoComplete="organization"
                        placeholder="Ex: Evergreen Aesthetics SRL"
                        value={formData.companyName}
                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                        className={appleInputClass}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                        Cod Fiscal (CUI) *
                      </label>
                      <input
                        type="text"
                        placeholder="RO12345678"
                        value={formData.cui}
                        onChange={(e) => setFormData({ ...formData, cui: e.target.value })}
                        className={appleInputClass}
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Step 3: Payment */}
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-2xl font-semibold tracking-tight">
                  Cum dorești să plătești?
                </h2>
                <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Stripe SSL</span>
                </span>
              </div>

              {/* Express Checkout: Google Pay */}
              <div className="space-y-2">
                <GooglePayButton
                  totalAmount={total}
                  onSuccess={handleGooglePaySuccess}
                  onError={(err) => setErrorMsg(err)}
                />
              </div>

              <div className="relative flex items-center justify-center my-2">
                <div className="border-t border-[#D2D2D7] dark:border-white/15 w-full" />
                <span className="bg-white dark:bg-black px-3 text-xs text-[#6E6E73] dark:text-[#A1A1A6] relative">
                  sau plătește cu cardul
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                    Număr card *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="•••• •••• •••• ••••"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className={`${appleInputClass} pl-10 tabular-nums`}
                    />
                    <CreditCard className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                      Data expirării (MM/YY) *
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className={`${appleInputClass} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                      CVC / CVV *
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="123"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      className={`${appleInputClass} tabular-nums`}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] block mb-1.5">
                    Nume deținător card *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="cc-name"
                    placeholder="ELENA IONESCU"
                    value={cardName || formData.fullName}
                    onChange={(e) => setCardName(e.target.value)}
                    className={`${appleInputClass} uppercase`}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Apple Sticky Order Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-2xl p-6 sm:p-7 space-y-6 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
              <h2 className="font-sans text-xl font-semibold tracking-tight pb-4 border-b border-[#D2D2D7] dark:border-white/10">
                Comanda ta ({items.length})
              </h2>

              <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 h-14 relative rounded-xl overflow-hidden bg-white dark:bg-black/40 flex-shrink-0 border border-[#D2D2D7]/60 dark:border-white/10">
                        <Image
                          src={product.images[0] || '/images/mag-evergrow-bottle.png'}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium line-clamp-1">{product.name}</div>
                        <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                          Cantitate: {quantity}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-semibold tabular-nums flex-shrink-0">
                      {(product.price * quantity).toFixed(2)} RON
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 text-sm border-t border-[#D2D2D7] dark:border-white/10 pt-4">
                <div className="flex justify-between">
                  <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Subtotal</span>
                  <span className="tabular-nums font-medium">{subtotal.toFixed(2)} RON</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Reducere ({appliedCoupon?.code})</span>
                    <span className="tabular-nums font-medium">-{discountAmount.toFixed(2)} RON</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-[#6E6E73] dark:text-[#A1A1A6]">
                    {deliveryMethod === 'easybox' ? 'Livrare Easybox' : 'Livrare curier'}
                  </span>
                  <span className="tabular-nums font-medium">
                    {shippingCost === 0 ? 'Gratuit' : `${shippingCost.toFixed(2)} RON`}
                  </span>
                </div>

                <div className="flex justify-between text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  <span>TVA (19% inclusă)</span>
                  <span className="tabular-nums">{taxAmount.toFixed(2)} RON</span>
                </div>

                <div className="flex justify-between items-baseline pt-4 border-t border-[#D2D2D7] dark:border-white/10">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-2xl font-semibold tabular-nums">{total.toFixed(2)} RON</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full min-h-[50px] bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-50 text-white font-medium py-3.5 px-6 rounded-xl text-base transition-all flex items-center justify-center gap-2 active:scale-[0.98] touch-manipulation cursor-pointer"
              >
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Se procesează plata...</span>
                  </div>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Plătește {total.toFixed(2)} RON</span>
                  </>
                )}
              </button>

              <p className="text-center text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Factură fiscală inclusă instant cu descărcare PDF.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
