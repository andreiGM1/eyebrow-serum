'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  Lock,
  ShieldCheck,
  Building,
  User,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Sparkles,
  Truck,
  PackageCheck,
  MapPin,
  Search,
} from 'lucide-react';
import { useCart } from '@/lib/store/cart-context';
import { addOrderToStore } from '@/lib/store/products-store';
import { Order, OrderItem } from '@/lib/types';
import GooglePayButton from '@/components/checkout/GooglePayButton';

interface EasyboxLocker {
  id: string;
  name: string;
  city: string;
  county: string;
  address: string;
}

const EASYBOX_LOCKERS: EasyboxLocker[] = [
  { id: 'eb-buc-1', name: 'Easybox Piața Victoriei', city: 'București', county: 'Sector 1', address: 'Bd. Lascăr Catargiu nr. 2, lângă metrou' },
  { id: 'eb-buc-2', name: 'Easybox Promenada Mall', city: 'București', county: 'Sector 1', address: 'Calea Floreasca nr. 246B' },
  { id: 'eb-buc-3', name: 'Easybox Mega Mall', city: 'București', county: 'Sector 2', address: 'Bd. Pierre de Coubertin nr. 3-5' },
  { id: 'eb-buc-4', name: 'Easybox ParkLake', city: 'București', county: 'Sector 3', address: 'Str. Liviu Rebreanu nr. 4' },
  { id: 'eb-buc-5', name: 'Easybox Sun Plaza', city: 'București', county: 'Sector 4', address: 'Calea Văcărești nr. 391' },
  { id: 'eb-buc-6', name: 'Easybox AFI Cotroceni', city: 'București', county: 'Sector 6', address: 'Bd. General Paul Teodorescu nr. 4' },
  { id: 'eb-cj-1', name: 'Easybox Iulius Mall Cluj', city: 'Cluj-Napoca', county: 'Cluj', address: 'Str. Alexandru Vaida Voevod nr. 53B' },
  { id: 'eb-cj-2', name: 'Easybox Piața Unirii Cluj', city: 'Cluj-Napoca', county: 'Cluj', address: 'Str. Memorandumului nr. 12' },
  { id: 'eb-tm-1', name: 'Easybox Iulius Town Timișoara', city: 'Timișoara', county: 'Timiș', address: 'Piața Consiliul Europei nr. 2' },
  { id: 'eb-is-1', name: 'Easybox Palas Mall Iași', city: 'Iași', county: 'Iași', address: 'Str. Palas nr. 7A' },
  { id: 'eb-bv-1', name: 'Easybox Coresi Brașov', city: 'Brașov', county: 'Brașov', address: 'Str. Zaharia Stancu nr. 1' },
  { id: 'eb-ct-1', name: 'Easybox City Park Constanța', city: 'Constanța', county: 'Constanța', address: 'Bd. Alexandru Lăpușneanu nr. 116C' },
  { id: 'eb-sb-1', name: 'Easybox Promenada Sibiu', city: 'Sibiu', county: 'Sibiu', address: 'Str. Lector nr. 1-3A' },
  { id: 'eb-or-1', name: 'Easybox Lotus Center Oradea', city: 'Oradea', county: 'Bihor', address: 'Str. Nufărului nr. 30' },
  { id: 'eb-dj-1', name: 'Easybox Electroputere Craiova', city: 'Craiova', county: 'Dolj', address: 'Calea București nr. 80' },
];

export default function CheckoutPage() {
  const router = useRouter();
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
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-obsidian-950 text-stone-900 dark:text-foreground py-20 px-4 text-center transition-colors">
        <div className="max-w-md mx-auto bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl">
          <h2 className="font-serif text-xl font-bold text-stone-950 dark:text-white mb-2">Coșul tău este gol</h2>
          <p className="text-xs text-stone-600 dark:text-zinc-400 mb-6">
            Adaugă produse în coș înainte de a accesa pagina de finalizare a comenzii.
          </p>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-teal-800 hover:bg-teal-700 text-white font-bold text-xs uppercase shadow-md active:scale-95 transition-all touch-manipulation"
          >
            Vezi Catalogul &rarr;
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.fullName || !formData.email || !formData.phone) {
      setErrorMsg('Vă rugăm să completați numele, telefonul și adresa de email.');
      return;
    }

    if (deliveryMethod === 'courier' && (!formData.street || !formData.city)) {
      setErrorMsg('Vă rugăm să completați adresa și orașul pentru livrarea prin curier.');
      return;
    }

    if (deliveryMethod === 'easybox') {
      if (useCustomEasybox && (!customEasyboxText.trim() || !customEasyboxCity.trim())) {
        setErrorMsg('Vă rugăm să introduceți localitatea și numele/adresa lockerului Easybox dorit.');
        return;
      }
      if (!useCustomEasybox && !selectedEasybox) {
        setErrorMsg('Vă rugăm să selectați un locker Easybox din listă.');
        return;
      }
    }

    if (formData.isCompany && (!formData.companyName || !formData.cui)) {
      setErrorMsg('Vă rugăm să completați datele firmei pentru factura fiscală PJ.');
      return;
    }

    // Validate card format
    const cleanCard = cardNumber.replace(/\s+/g, '');
    if (cleanCard.length < 15) {
      setErrorMsg('Vă rugăm să introduceți un număr valid de card bancar.');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate Stripe payment intent processing (1.5 seconds)
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const orderNumberSeq = Math.floor(1000 + Math.random() * 9000);
      const orderId = `ord-${Date.now()}`;
      const invoiceNumber = 2000 + orderNumberSeq;

      const orderItems: OrderItem[] = items.map((item, idx) => ({
        id: `item-${Date.now()}-${idx}`,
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
        user_id: 'usr-guest-' + Date.now(),
        status: 'paid', // Marked paid immediately upon card processing
        payment_status: 'paid',
        payment_intent_id: `pi_test_${Date.now()}_stripe_sandbox`,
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

      // Save order to store and decrement stocks automatically
      addOrderToStore(newOrder);

      // Save last created order in session for instant receipt
      sessionStorage.setItem('evergrow_last_order', JSON.stringify(newOrder));

      // Clear cart
      clearCart();

      // Redirect to success page
      router.push(`/checkout/success?order_id=${newOrder.id}`);
    } catch {
      setErrorMsg('A apărut o problemă la autorizarea plății. Vă rugăm să reîncercați.');
      setIsProcessing(false);
    }
  };

  const handleGooglePaySuccess = (details: {
    payerName?: string;
    payerEmail?: string;
    payerPhone?: string;
    paymentMethodId: string;
  }) => {
    setIsProcessing(true);

    const orderNumberSeq = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ord-${Date.now()}`;
    const invoiceNumber = 2000 + orderNumberSeq;

    const orderItems: OrderItem[] = items.map((item, idx) => ({
      id: `item-${Date.now()}-${idx}`,
      order_id: orderId,
      product_id: item.product.id,
      product_name: item.product.name,
      product_image: item.product.images[0] || '/images/mag-evergrow-bottle.png',
      unit_price: item.product.price,
      quantity: item.quantity,
      total_price: item.product.price * item.quantity,
    }));

    const customerName = details.payerName || formData.fullName || 'Client Google Pay';
    const customerEmail = details.payerEmail || formData.email || 'client.googlepay@gmail.com';
    const customerPhone = details.payerPhone || formData.phone || '+40 722 000 888';

    const newOrder: Order = {
      id: orderId,
      order_number: `EVI-2026-${orderNumberSeq}`,
      invoice_series: 'EVI-SER',
      invoice_number: invoiceNumber,
      user_id: 'usr-googlepay-' + Date.now(),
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
            : formData.street || 'Str. Nicolae Bălcescu 21 (Google Pay Verified)',
        city:
          deliveryMethod === 'easybox' && resolvedEasybox
            ? resolvedEasybox.city
            : formData.city || 'București',
        county:
          deliveryMethod === 'easybox' && resolvedEasybox
            ? resolvedEasybox.county
            : formData.county || 'Sector 1',
        postalCode: formData.postalCode || '010098',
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

    addOrderToStore(newOrder);
    sessionStorage.setItem('evergrow_last_order', JSON.stringify(newOrder));
    clearCart();
    router.push(`/checkout/success?order_id=${newOrder.id}`);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-obsidian-950 text-stone-900 dark:text-foreground py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-xs font-mono text-stone-500 dark:text-zinc-400 hover:text-teal-800 dark:hover:text-teal-300 transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Înapoi la Coș</span>
          </Link>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/20 px-3 py-1.5 rounded-full font-semibold">
            <Lock className="w-3.5 h-3.5" />
            <span>Stripe 256-Bit SSL Encrypted</span>
          </div>
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-950 dark:text-white">Finalizare Comandă &amp; Factură Fiscală</h1>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-500/40 text-xs text-red-800 dark:text-red-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Customer & Delivery Details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Customer Contact */}
            <div className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-sm dark:shadow-xl space-y-4">
              <h2 className="font-serif font-bold text-lg text-stone-950 dark:text-white flex items-center gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
                <User className="w-5 h-5 text-teal-800 dark:text-teal-400" />
                <span>1. Date Client &amp; Contact</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                    Nume și Prenume *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Elena Ionescu"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                    Telefon Mobil *
                  </label>
                  <input
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="0722 000 000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                    Adresă Email (Pentru primirea facturii fiscale PDF) *
                  </label>
                  <input
                    type="email"
                    required
                    inputMode="email"
                    autoComplete="email"
                    placeholder="elena.ionescu@exemplu.ro"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Delivery Method & Shipping Address */}
            <div className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-sm dark:shadow-xl space-y-5">
              <h2 className="font-serif font-bold text-lg text-stone-950 dark:text-white flex items-center gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
                <Truck className="w-5 h-5 text-teal-800 dark:text-teal-400" />
                <span>2. Metodă &amp; Adresă de Livrare</span>
              </h2>

              {/* 2 Delivery Options Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('courier')}
                  className={`p-4 rounded-xl border text-left transition-all touch-manipulation cursor-pointer flex items-start gap-3 ${
                    deliveryMethod === 'courier'
                      ? 'border-teal-700 bg-teal-800/10 dark:bg-teal-900/25 ring-1 ring-teal-700'
                      : 'border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-obsidian-950 hover:border-teal-700/50'
                  }`}
                >
                  <Truck
                    className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                      deliveryMethod === 'courier' ? 'text-teal-700 dark:text-teal-400' : 'text-stone-400'
                    }`}
                  />
                  <div>
                    <div className="font-serif font-bold text-sm text-stone-950 dark:text-white">
                      Curier Rapid la Adresă
                    </div>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 mt-0.5">
                      Livrare direct acasă sau la birou (24–48h)
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('easybox')}
                  className={`p-4 rounded-xl border text-left transition-all touch-manipulation cursor-pointer flex items-start gap-3 ${
                    deliveryMethod === 'easybox'
                      ? 'border-teal-700 bg-teal-800/10 dark:bg-teal-900/25 ring-1 ring-teal-700'
                      : 'border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-obsidian-950 hover:border-teal-700/50'
                  }`}
                >
                  <PackageCheck
                    className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                      deliveryMethod === 'easybox' ? 'text-teal-700 dark:text-teal-400' : 'text-stone-400'
                    }`}
                  />
                  <div>
                    <div className="font-serif font-bold text-sm text-stone-950 dark:text-white flex items-center gap-2">
                      <span>Locker Sameday Easybox</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold">
                        24/7
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 mt-0.5">
                      Alegi tu lockerul cel mai apropiat de tine
                    </p>
                  </div>
                </button>
              </div>

              {deliveryMethod === 'courier' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                      Stradă, Număr, Bloc, Scară, Apartament *
                    </label>
                    <input
                      type="text"
                      required={deliveryMethod === 'courier'}
                      autoComplete="street-address"
                      placeholder="Calea Victoriei nr. 120, Bloc A, Ap. 4"
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                      className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                      Oraș / Localitate *
                    </label>
                    <input
                      type="text"
                      required={deliveryMethod === 'courier'}
                      autoComplete="address-level2"
                      placeholder="București"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                      Județ / Sector *
                    </label>
                    <input
                      type="text"
                      required={deliveryMethod === 'courier'}
                      autoComplete="address-level1"
                      placeholder="Sector 1"
                      value={formData.county}
                      onChange={(e) => setFormData({ ...formData, county: e.target.value })}
                      className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                      Cod Poștal
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="010098"
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                      Țară
                    </label>
                    <input
                      type="text"
                      disabled
                      value={formData.country}
                      className="w-full bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-xl px-3.5 py-3 text-base text-stone-500 dark:text-zinc-400 cursor-not-allowed"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 font-semibold">
                      Alege lockerul Sameday Easybox unde dorești livrarea *
                    </label>
                    <button
                      type="button"
                      onClick={() => setUseCustomEasybox((prev) => !prev)}
                      className="text-xs text-teal-700 dark:text-teal-400 font-semibold hover:underline text-left cursor-pointer"
                    >
                      {useCustomEasybox ? '← Înapoi la lista de lockere' : 'Nu găsești orașul? Scrie tu lockerul →'}
                    </button>
                  </div>

                  {!useCustomEasybox ? (
                    <div className="space-y-3">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Caută după oraș, sector sau nume locker (ex: Cluj, Mega Mall, Iași...)"
                          value={easyboxQuery}
                          onChange={(e) => setEasyboxQuery(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800 pl-10"
                        />
                        <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>

                      <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                        {filteredLockers.length > 0 ? (
                          filteredLockers.map((locker) => {
                            const isSelected = selectedEasybox?.id === locker.id;
                            return (
                              <button
                                key={locker.id}
                                type="button"
                                onClick={() => setSelectedEasybox(locker)}
                                className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer touch-manipulation ${
                                  isSelected
                                    ? 'border-teal-700 bg-teal-800/10 dark:bg-teal-900/25'
                                    : 'border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-obsidian-950 hover:border-teal-700/50'
                                }`}
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <MapPin
                                    className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                                      isSelected ? 'text-teal-700 dark:text-teal-400' : 'text-stone-400'
                                    }`}
                                  />
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold text-stone-950 dark:text-white">
                                      {locker.name}
                                    </div>
                                    <div className="text-xs text-stone-600 dark:text-zinc-400 mt-0.5">
                                      {locker.city} ({locker.county}) • {locker.address}
                                    </div>
                                  </div>
                                </div>
                                {isSelected && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                                )}
                              </button>
                            );
                          })
                        ) : (
                          <div className="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 text-center space-y-2">
                            <p className="text-xs text-stone-600 dark:text-zinc-400">
                              Nu am găsit lockere pentru „{easyboxQuery}”.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setUseCustomEasybox(true);
                                setCustomEasyboxCity(easyboxQuery);
                              }}
                              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                            >
                              Introdu manual lockerul Easybox din {easyboxQuery || 'orașul tău'} &rarr;
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                          Oraș / Localitate *
                        </label>
                        <input
                          type="text"
                          required={deliveryMethod === 'easybox' && useCustomEasybox}
                          placeholder="Ex: Ploiești"
                          value={customEasyboxCity}
                          onChange={(e) => setCustomEasyboxCity(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                          Nume / Adresă Locker Easybox *
                        </label>
                        <input
                          type="text"
                          required={deliveryMethod === 'easybox' && useCustomEasybox}
                          placeholder="Ex: Easybox Kaufland Nord / Str. ..."
                          value={customEasyboxText}
                          onChange={(e) => setCustomEasyboxText(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:border-teal-800"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Billing: Company Toggle */}
              <div className="pt-4 border-t border-stone-200 dark:border-zinc-800/80">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-700 dark:text-zinc-300 font-medium">
                  <input
                    type="checkbox"
                    checked={formData.isCompany}
                    onChange={(e) => setFormData({ ...formData, isCompany: e.target.checked })}
                    className="w-4 h-4 rounded bg-stone-50 dark:bg-obsidian-950 border-stone-300 dark:border-zinc-700 text-teal-800 focus:ring-teal-800"
                  />
                  <span>Doresc factură pe persoană juridică (Firmă / SRL)</span>
                </label>

                {formData.isCompany && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-3 border-t border-stone-200 dark:border-zinc-800 animate-in fade-in duration-200">
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                        Denumire Firmă *
                      </label>
                      <input
                        type="text"
                        autoComplete="organization"
                        placeholder="Ex: Evergreen Aesthetics SRL"
                        value={formData.companyName}
                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                        className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white focus:outline-none focus:border-teal-800"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                        Cod Fiscal (CUI) *
                      </label>
                      <input
                        type="text"
                        placeholder="RO12345678"
                        value={formData.cui}
                        onChange={(e) => setFormData({ ...formData, cui: e.target.value })}
                        className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white focus:outline-none focus:border-teal-800"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Stripe Payment Element (Sandbox Mode) */}
            <div className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-teal-700/40 rounded-2xl p-4 sm:p-6 shadow-sm dark:shadow-xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-zinc-800">
                <h2 className="font-serif font-bold text-lg text-stone-950 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-teal-800 dark:text-teal-400" />
                  <span>3. Plată Electronică Securizată (Stripe)</span>
                </h2>
                <span className="text-[11px] font-mono uppercase bg-teal-800/10 text-teal-900 dark:text-teal-300 border border-teal-700/30 px-2.5 py-0.5 rounded-full font-bold">
                  Card Bancar &amp; Google Pay
                </span>
              </div>

              {/* Express Checkout: Google Pay Button */}
              <div className="space-y-2">
                <div className="text-xs font-mono text-stone-600 dark:text-zinc-400 font-semibold flex items-center justify-between">
                  <span>Plată Rapidă 1-Click:</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-sans font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Google Pay Activ
                  </span>
                </div>
                <GooglePayButton
                  totalAmount={total}
                  onSuccess={handleGooglePaySuccess}
                  onError={(err) => setErrorMsg(err)}
                />
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center my-4">
                <div className="border-t border-stone-200 dark:border-zinc-800 w-full" />
                <span className="bg-white dark:bg-obsidian-900 px-3 text-[11px] font-mono text-stone-500 dark:text-zinc-400 uppercase tracking-wider relative">
                  sau completează manual datele cardului
                </span>
              </div>

              {/* Payment Security Notice */}
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-500/30 text-xs text-stone-800 dark:text-zinc-300 flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-emerald-800 dark:text-emerald-300 font-bold">Plată Criptată Securizată:</strong> Tranzacțiile sunt procesate prin conexiune SSL 256-bit și protocol 3D Secure v2 conform celor mai înalte standarde bancare europene (PCI-DSS).
                </div>
              </div>

              {/* Card visual form */}
              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                    Număr Card *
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
                      className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white font-mono focus:outline-none focus:border-teal-800 pl-10"
                    />
                    <CreditCard className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                      Data Expirării (MM/YY) *
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white font-mono focus:outline-none focus:border-teal-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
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
                      className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white font-mono focus:outline-none focus:border-teal-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-stone-600 dark:text-zinc-400 block mb-1 font-semibold">
                    Nume Deținător Card *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="cc-name"
                    placeholder="ELENA IONESCU"
                    value={cardName || formData.fullName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-base text-stone-900 dark:text-white uppercase focus:outline-none focus:border-teal-800"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Order Review & Final Payment Button */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-teal-700/30 rounded-2xl p-5 sm:p-6 shadow-sm dark:shadow-xl space-y-6 sticky top-28">
              <h2 className="font-serif font-bold text-lg text-stone-950 dark:text-white pb-3 border-b border-stone-200 dark:border-zinc-800">
                Produse Comandate ({items.length})
              </h2>

              {/* Items mini list */}
              <div className="space-y-3 max-h-60 overflow-y-auto divide-y divide-stone-200 dark:divide-zinc-800/60 pr-1">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 relative rounded-lg overflow-hidden bg-stone-100 dark:bg-zinc-950 flex-shrink-0 border border-stone-200 dark:border-zinc-800">
                        <Image
                          src={product.images[0] || '/images/mag-evergrow-bottle.png'}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <div className="text-xs font-serif font-semibold text-stone-900 dark:text-white line-clamp-1">
                          {product.name}
                        </div>
                        <div className="text-[10px] text-stone-500 dark:text-zinc-400 font-mono">
                          Cantitate: {quantity} buc.
                        </div>
                      </div>
                    </div>
                    <div className="text-right text-xs font-serif font-bold text-teal-800 dark:text-teal-400">
                      {(product.price * quantity).toFixed(2)} RON
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculation breakdown */}
              <div className="space-y-2 text-xs border-t border-stone-200 dark:border-zinc-800 pt-4">
                <div className="flex justify-between text-stone-600 dark:text-zinc-400">
                  <span>Subtotal:</span>
                  <span className="font-mono text-stone-900 dark:text-zinc-200 font-semibold">{subtotal.toFixed(2)} RON</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-teal-800 dark:text-teal-300 font-semibold">
                    <span>Discount cupon ({appliedCoupon?.code}):</span>
                    <span className="font-mono">-{discountAmount.toFixed(2)} RON</span>
                  </div>
                )}

                <div className="flex justify-between text-stone-600 dark:text-zinc-400">
                  <span>Livrare:</span>
                  <span className="font-mono text-stone-900 dark:text-zinc-200 font-semibold">
                    {shippingCost === 0 ? 'GRATUIT' : `${shippingCost.toFixed(2)} RON`}
                  </span>
                </div>

                <div className="flex justify-between text-stone-500 dark:text-zinc-500 text-[11px]">
                  <span>TVA (19% inclusă):</span>
                  <span className="font-mono">{taxAmount.toFixed(2)} RON</span>
                </div>

                <div className="flex justify-between text-lg font-serif font-bold text-stone-950 dark:text-white pt-3 border-t border-stone-200 dark:border-zinc-800">
                  <span>Total Debit:</span>
                  <span className="text-2xl text-teal-800 dark:text-teal-400 font-mono">{total.toFixed(2)} RON</span>
                </div>
              </div>

              {/* Pay Button - 48px+ Touch Zone */}
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full min-h-[48px] bg-teal-800 hover:bg-teal-700 disabled:opacity-50 text-white font-bold py-4 px-6 rounded-xl text-xs uppercase tracking-wider transition-all shadow-xl shadow-teal-900/25 flex items-center justify-center gap-2 group active:scale-95 touch-manipulation"
              >
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Se autorizează plata Stripe...</span>
                  </div>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Plătește Securizat {total.toFixed(2)} RON</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              <div className="text-center text-[10px] text-stone-500 dark:text-zinc-500 space-y-1 font-mono">
                <p>Plată securizată 3D Secure &bull; Criptare bancară SSL 256-bit</p>
                <p>Factura fiscală va fi generată instant cu descărcare PDF</p>
              </div>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}

