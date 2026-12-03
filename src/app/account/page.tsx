'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  User as UserIcon,
  ShoppingBag,
  FileText,
  CheckCircle2,
  Truck,
  LogOut,
  ArrowRight,
  ShieldCheck,
  PackageCheck,
  MapPin,
  Search,
  RotateCcw,
  KeyRound,
  Building2,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { useProductsStore } from '@/lib/store/products-store';
import { useCart } from '@/lib/store/cart-context';
import { createClient } from '@/lib/supabase/client';
import {
  EASYBOX_LOCKERS,
  DEFAULT_SHIPPING_PREFS,
  SavedShippingPreferences,
  getSavedShippingPrefs,
  saveShippingPrefs,
} from '@/lib/shipping';
import { Order } from '@/lib/types';

type AccountTab = 'orders' | 'cart' | 'shipping' | 'profile';

const STATUS_LABELS: Record<string, string> = {
  paid: 'Plătită',
  processing: 'În procesare',
  shipped: 'Expediată',
  delivered: 'Livrată',
  cancelled: 'Anulată',
  refunded: 'Rambursată',
  pending: 'În așteptare',
};

export default function AccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const { products, orders } = useProductsStore({
    userId: user?.id ?? null,
    scopeToUser: true,
  });
  const { items: cartItems, addItem, subtotal, total, shippingCost, totalItemsCount } = useCart();

  const [activeTab, setActiveTab] = useState<AccountTab>('orders');

  const [profile, setProfile] = useState<{
    fullName: string;
    email: string;
    phone: string;
    role: string;
    createdAt?: string;
  }>({
    fullName: '',
    email: '',
    phone: '',
    role: 'customer',
  });

  const [shippingPrefs, setShippingPrefs] = useState<SavedShippingPreferences>(DEFAULT_SHIPPING_PREFS);
  const [easyboxQuery, setEasyboxQuery] = useState('');

  // Action feedback states
  const [updateMsg, setUpdateMsg] = useState('');
  const [updateError, setUpdateError] = useState('');
  const [shippingMsg, setShippingMsg] = useState('');
  const [reorderedBanner, setReorderedBanner] = useState('');

  // Password change states
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Sign-out confirmation modal states
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    async function loadUser() {
      setLoading(true);
      try {
        const supabase = createClient();
        if (!supabase) {
          setLoading(false);
          return;
        }

        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser();

        if (currentUser) {
          setUser(currentUser);

          const { data: profData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', currentUser.id)
            .single();

          const rawPhone = String(
            profData?.phone || currentUser.user_metadata?.phone || ''
          ).trim();
          const cleanPhone = rawPhone && rawPhone !== '0' ? rawPhone : '';

          setProfile({
            fullName:
              profData?.full_name ||
              currentUser.user_metadata?.full_name ||
              currentUser.email?.split('@')[0] ||
              'Membru Evergreen & Isle',
            email: profData?.email || currentUser.email || '',
            phone: cleanPhone,
            role: profData?.role || 'customer',
            createdAt: profData?.created_at || currentUser.created_at,
          });

          const localUserPrefs = getSavedShippingPrefs(currentUser.id);
          if (currentUser.user_metadata?.saved_shipping) {
            const merged = {
              ...DEFAULT_SHIPPING_PREFS,
              ...currentUser.user_metadata.saved_shipping,
            };
            setShippingPrefs(merged);
            saveShippingPrefs(merged, currentUser.id);
          } else if (localUserPrefs) {
            setShippingPrefs(localUserPrefs);
          }
        }
      } catch (err) {
        console.error('Error loading user session:', err);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      setUser(null);
      setIsSignOutModalOpen(false);
      router.push('/auth/login');
      router.refresh();
    } catch (err) {
      console.error('Sign out error:', err);
      setIsSignOutModalOpen(false);
      router.push('/auth/login');
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateMsg('');
    setUpdateError('');

    const sanitizedPhone = profile.phone.trim() === '0' ? '' : profile.phone.trim();

    try {
      const supabase = createClient();
      if (supabase && user) {
        const { error: metaError } = await supabase.auth.updateUser({
          data: {
            full_name: profile.fullName.trim(),
            phone: sanitizedPhone,
          },
        });

        await supabase
          .from('profiles')
          .update({
            full_name: profile.fullName.trim(),
            phone: sanitizedPhone,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id);

        if (metaError) {
          setUpdateError(metaError.message);
          return;
        }
      }

      setProfile((prev) => ({ ...prev, phone: sanitizedPhone }));
      setUpdateMsg('Datele contului au fost actualizate cu succes.');
      setTimeout(() => setUpdateMsg(''), 4000);
    } catch {
      setUpdateError('Nu am putut salva modificările. Te rugăm să reîncerci.');
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('Parola nouă trebuie să conțină cel puțin 6 caractere.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Parolele introduse nu coincid.');
      return;
    }

    setUpdatingPassword(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setPasswordError('Serviciul de securitate este indisponibil.');
        return;
      }

      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordError(error.message);
        return;
      }

      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg('Parola a fost actualizată cu succes.');
      setTimeout(() => setPasswordMsg(''), 4000);
    } catch {
      setPasswordError('A apărut o eroare la schimbarea parolei.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleSaveShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    setShippingMsg('');

    saveShippingPrefs(shippingPrefs, user?.id ?? null);

    try {
      const supabase = createClient();
      if (supabase && user) {
        await supabase.auth.updateUser({
          data: {
            saved_shipping: shippingPrefs,
          },
        });
      }
    } catch {
      // localStorage fallback already persisted cleanly
    }

    setShippingMsg(
      'Preferințele de livrare au fost salvate și se vor completa automat la finalizarea comenzii.'
    );
    setTimeout(() => setShippingMsg(''), 4500);
  };

  const handleReorder = (order: Order) => {
    let addedCount = 0;
    for (const item of order.items) {
      const normalizedId = (item.product_id || '').replace(/^b/, 'p');
      const matchedProduct =
        products.find((p) => p.id === item.product_id || p.id === normalizedId) ||
        products.find((p) => p.name.toLowerCase() === item.product_name.toLowerCase());

      if (matchedProduct) {
        addItem(matchedProduct, item.quantity);
        addedCount += item.quantity;
      }
    }

    if (addedCount > 0) {
      setReorderedBanner(
        `Am adăugat ${addedCount} ${addedCount === 1 ? 'produs' : 'produse'} din comanda #${order.order_number} în coșul tău.`
      );
    } else if (products.length > 0) {
      addItem(products[0], 1);
      setReorderedBanner('Produsul principal a fost adăugat în coșul tău.');
    }
  };

  const initials = profile.fullName
    ? profile.fullName
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'EI';

  const memberSinceLabel = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('ro-RO', {
        month: 'long',
        year: 'numeric',
      })
    : null;

  const totalSpent = orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
  const selectedLocker =
    EASYBOX_LOCKERS.find((l) => l.id === shippingPrefs.easyboxId) || EASYBOX_LOCKERS[0];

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

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-obsidian-950 flex items-center justify-center p-6">
        <div className="w-7 h-7 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // If not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-obsidian-950 text-stone-900 dark:text-foreground py-20 px-4 flex items-center justify-center transition-colors">
        <div className="max-w-md w-full bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-8 sm:p-10 shadow-xl dark:shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center mx-auto text-gold-700 dark:text-gold-400">
            <UserIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-950 dark:text-white">
              Nu ești autentificat
            </h1>
            <p className="text-xs text-stone-600 dark:text-zinc-400 mt-2">
              Pentru a-ți vizualiza contul, istoricul comenzilor, facturile și adresele salvate, te rugăm să te autentifici.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/auth/login"
              className="w-full py-3.5 px-4 rounded-xl bg-gold-500 hover:bg-gold-400 text-obsidian-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Autentificare Cont</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/auth/register"
              className="w-full py-3 px-4 rounded-xl bg-stone-100 dark:bg-obsidian-950 hover:bg-stone-200 dark:hover:bg-zinc-800 border border-stone-200 dark:border-zinc-800 text-stone-800 dark:text-zinc-200 font-semibold text-xs transition-colors"
            >
              Creează Cont Gratuit
            </Link>
            <Link
              href="/cart"
              className="text-xs text-gold-700 dark:text-gold-400 hover:underline pt-1 font-medium"
            >
              Mergi la coșul de cumpărături ({totalItemsCount}) &rarr;
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-obsidian-950 text-stone-900 dark:text-foreground py-10 sm:py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Profile Header */}
        <div className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm dark:shadow-xl">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-gold-500/15 border border-gold-500/40 flex items-center justify-center text-gold-700 dark:text-gold-400 font-serif font-bold text-xl shadow-inner overflow-hidden flex-shrink-0">
              {user?.user_metadata?.avatar_url &&
              !String(user.user_metadata.avatar_url).includes('default-user') ? (
                <img
                  src={user.user_metadata.avatar_url}
                  alt={profile.fullName || 'Avatar'}
                  className="w-full h-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl font-bold text-stone-950 dark:text-white truncate">
                  {profile.fullName || 'Membru Evergreen & Isle'}
                </h1>

                {(user?.user_metadata?.provider === 'google' ||
                  user?.app_metadata?.provider === 'google') && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 px-2 py-0.5 rounded-full font-semibold">
                    <svg className="w-3 h-3 flex-shrink-0" viewBox="0 0 24 24">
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
                    Google
                  </span>
                )}

                <span className="text-[10px] font-mono uppercase bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold">
                  Cont Verificat
                </span>
                {profile.role === 'admin' && (
                  <span className="text-[10px] font-mono uppercase bg-gold-500 text-obsidian-950 font-bold px-2 py-0.5 rounded-full">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1 truncate">
                {profile.email}
                {profile.phone ? ` • ${profile.phone}` : ''}
              </p>
              <div className="text-[11px] font-mono text-gold-700 dark:text-gold-400 mt-1 font-semibold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>
                  {memberSinceLabel
                    ? `Membru din ${memberSinceLabel}`
                    : 'Membru EVERGREEN & ISLE'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              href="/cart"
              className="px-4 py-2.5 rounded-xl bg-stone-100 dark:bg-obsidian-950 hover:bg-stone-200 dark:hover:bg-zinc-800 border border-stone-200 dark:border-zinc-700 text-stone-900 dark:text-white font-semibold text-xs transition-colors flex items-center gap-2 touch-manipulation"
            >
              <ShoppingBag className="w-4 h-4 text-gold-700 dark:text-gold-400" />
              <span>Coșul meu ({totalItemsCount})</span>
            </Link>
            <Link
              href="/catalog"
              className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-obsidian-950 font-bold text-xs uppercase tracking-wider transition-colors shadow-md shadow-gold-500/20 active:scale-95 touch-manipulation"
            >
              Comandă Nouă
            </Link>
            <button
              type="button"
              onClick={() => setIsSignOutModalOpen(true)}
              className="p-2.5 text-stone-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 rounded-xl border border-stone-200 dark:border-zinc-800 hover:border-red-300 dark:hover:border-red-900/60 transition-colors cursor-pointer"
              title="Deconectare din cont"
              aria-label="Deconectare din cont"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real Account Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 hover:border-gold-500/40 rounded-2xl p-5 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
              <span>Comenzi plasate</span>
              <FileText className="w-4 h-4 text-gold-600 dark:text-gold-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-2xl font-bold text-stone-950 dark:text-white tabular-nums">
                {orders.length}
              </span>
              <span className="text-xs font-mono text-stone-600 dark:text-zinc-400 tabular-nums">
                Total: {totalSpent.toFixed(0)} RON
              </span>
            </div>
          </button>

          <Link
            href="/cart"
            className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 hover:border-[#0071E3] rounded-2xl p-5 text-left transition-all group block"
          >
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
              <span>Coșul tău curent</span>
              <ShoppingBag className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF]" />
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="font-serif text-2xl font-bold text-stone-950 dark:text-white tabular-nums">
                {totalItemsCount} {totalItemsCount === 1 ? 'produs' : 'produse'}
              </span>
              <span className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF] group-hover:underline flex items-center gap-1">
                <span>Deschide coșul</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setActiveTab('shipping')}
            className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 hover:border-gold-500/40 rounded-2xl p-5 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
              <span>Livrare salvată</span>
              {shippingPrefs.deliveryMethod === 'easybox' ? (
                <PackageCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Truck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
            <div className="mt-2">
              <div className="text-sm font-semibold text-stone-950 dark:text-white truncate">
                {shippingPrefs.deliveryMethod === 'easybox'
                  ? shippingPrefs.useCustomEasybox
                    ? shippingPrefs.customEasyboxText || 'Easybox personalizat'
                    : selectedLocker.name
                  : shippingPrefs.street
                    ? `${shippingPrefs.city || 'România'}, ${shippingPrefs.street}`
                    : 'Configurează adresa'}
              </div>
              <span className="text-[11px] text-gold-700 dark:text-gold-400 font-medium">
                Apasă pentru editare &rarr;
              </span>
            </div>
          </button>
        </div>

        {/* Reorder Toast / Quick Cart Banner */}
        {reorderedBanner && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-in fade-in">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>{reorderedBanner}</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/cart"
                className="px-4 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium transition-colors"
              >
                Vezi coșul
              </Link>
              <Link
                href="/checkout"
                className="px-4 py-2 rounded-xl bg-white dark:bg-black/40 border border-stone-200 dark:border-white/15 font-medium hover:opacity-90"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}

        {/* Tab switch */}
        <div className="flex overflow-x-auto border-b border-stone-200 dark:border-zinc-800 gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`pb-4 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'text-gold-700 dark:text-gold-400 border-b-2 border-gold-500 font-bold'
                : 'text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            Comenzi &amp; Facturi ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className={`pb-4 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'cart'
                ? 'text-gold-700 dark:text-gold-400 border-b-2 border-gold-500 font-bold'
                : 'text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            Coșul Meu ({totalItemsCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shipping')}
            className={`pb-4 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'shipping'
                ? 'text-gold-700 dark:text-gold-400 border-b-2 border-gold-500 font-bold'
                : 'text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            Adrese &amp; Easybox
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`pb-4 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'text-gold-700 dark:text-gold-400 border-b-2 border-gold-500 font-bold'
                : 'text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            Profil &amp; Securitate
          </button>
        </div>

        {/* TAB 1: ORDERS & INVOICES */}
        {activeTab === 'orders' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {orders.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
                <ShoppingBag className="w-12 h-12 text-stone-400 dark:text-zinc-600 mx-auto mb-3" />
                <h3 className="font-serif text-lg font-bold text-stone-950 dark:text-white">
                  Nu ai nicio comandă plasată
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                  Explorează catalogul și alege tratamentele botanice EVERGREEN &amp; ISLE pentru regenerare naturală.
                </p>
                <Link
                  href="/catalog"
                  className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-obsidian-950 font-bold text-xs uppercase shadow-md shadow-gold-500/20 active:scale-95"
                >
                  Vezi Catalogul &rarr;
                </Link>
              </div>
            ) : (
              orders.map((o) => {
                const statusLabel = STATUS_LABELS[o.status] || o.status;
                return (
                  <div
                    key={o.id}
                    className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 hover:border-gold-500/40 rounded-2xl p-6 transition-all space-y-4 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-stone-200 dark:border-zinc-800 gap-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-stone-500 dark:text-zinc-500 block">
                          Comandă #{o.order_number}
                        </span>
                        <div className="text-xs font-mono text-stone-700 dark:text-zinc-300">
                          Plasată la {new Date(o.created_at).toLocaleDateString('ro-RO')}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="px-3 py-1 rounded-full text-xs font-mono bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold uppercase flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{statusLabel}</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => handleReorder(o)}
                          className="px-3.5 py-1.5 rounded-xl bg-stone-100 dark:bg-zinc-800 hover:bg-stone-200 dark:hover:bg-zinc-700 text-stone-900 dark:text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Comandă din nou</span>
                        </button>

                        <Link
                          href={`/invoice/${o.id}`}
                          className="px-3.5 py-1.5 rounded-xl bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/30 text-gold-700 dark:text-gold-300 text-xs font-mono transition-colors flex items-center gap-1.5 font-semibold"
                        >
                          <FileText className="w-3.5 h-3.5 text-gold-600 dark:text-gold-400" />
                          <span>Factură Fiscală PDF</span>
                        </Link>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-2">
                      {o.items.map((i, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between text-xs text-stone-700 dark:text-zinc-300"
                        >
                          <span>
                            {i.product_name}{' '}
                            <strong className="text-stone-950 dark:text-white">x{i.quantity}</strong>
                          </span>
                          <span className="font-mono text-stone-900 dark:text-white font-semibold tabular-nums">
                            {(i.unit_price * i.quantity).toFixed(2)} RON
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Total and destination */}
                    <div className="pt-3 border-t border-stone-200 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-stone-600 dark:text-zinc-400 gap-2">
                      <div>
                        Livrare către:{' '}
                        <strong className="text-stone-900 dark:text-zinc-200">
                          {o.customer_name}
                        </strong>
                        {o.shipping_address?.easyboxName
                          ? ` • ${o.shipping_address.easyboxName}`
                          : `, ${o.shipping_address?.city || ''}, ${o.shipping_address?.street || ''}`}
                      </div>
                      <div className="font-serif font-bold text-sm text-gold-700 dark:text-gold-400 tabular-nums">
                        Total Achitat: {o.total.toFixed(2)} RON (TVA inclus)
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: CART PREVIEW & DIRECT ACCESS TO /cart */}
        {activeTab === 'cart' && (
          <div className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 animate-in fade-in duration-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-zinc-800">
              <div>
                <h2 className="font-serif text-xl font-bold text-stone-950 dark:text-white">
                  Coșul tău de cumpărături
                </h2>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mt-0.5">
                  {cartItems.length === 0
                    ? 'Nu ai produse în coș momentan.'
                    : `${totalItemsCount} ${totalItemsCount === 1 ? 'produs pregătit' : 'produse pregătite'} pentru comandă`}
                </p>
              </div>
              <Link
                href="/cart"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-medium transition-colors"
              >
                <span>Deschide pagina coșului</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {cartItems.length === 0 ? (
              <div className="py-10 text-center space-y-4">
                <ShoppingBag className="w-10 h-10 text-stone-400 dark:text-zinc-600 mx-auto" />
                <p className="text-sm text-stone-600 dark:text-zinc-400">
                  Adaugă seruri botanice din catalog sau re-comandă dintr-o comandă anterioară.
                </p>
                <div className="flex justify-center gap-3">
                  <Link
                    href="/catalog"
                    className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-obsidian-950 font-bold text-xs uppercase"
                  >
                    Vezi catalogul
                  </Link>
                  <Link
                    href="/cart"
                    className="px-5 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-700 text-xs font-medium hover:bg-stone-50 dark:hover:bg-zinc-800"
                  >
                    Mergi la /cart
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                  {cartItems.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="py-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-14 h-14 relative rounded-xl overflow-hidden bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex-shrink-0">
                          <Image
                            src={product.images[0] || '/images/mag-evergrow-bottle.png'}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/product/${product.slug}`}
                            className="text-sm font-semibold text-stone-950 dark:text-white hover:text-[#0071E3] truncate block"
                          >
                            {product.name}
                          </Link>
                          <div className="text-xs text-stone-500 dark:text-zinc-400">
                            Cantitate: {quantity} × {product.price.toFixed(2)} RON
                          </div>
                        </div>
                      </div>
                      <div className="text-sm font-semibold tabular-nums flex-shrink-0">
                        {(product.price * quantity).toFixed(2)} RON
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 text-xs text-stone-600 dark:text-zinc-400">
                    <div>
                      Subtotal: <strong className="text-stone-950 dark:text-white tabular-nums">{subtotal.toFixed(2)} RON</strong> •{' '}
                      Livrare: <strong className="text-stone-950 dark:text-white">{shippingCost === 0 ? 'Gratuită' : `${shippingCost.toFixed(2)} RON`}</strong>
                    </div>
                    <div className="text-base font-semibold text-stone-950 dark:text-white tabular-nums">
                      Total estimat: {total.toFixed(2)} RON
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <Link
                      href="/cart"
                      className="px-5 py-2.5 rounded-xl border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-medium"
                    >
                      Editează în coș
                    </Link>
                    <Link
                      href="/checkout"
                      className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-medium flex items-center gap-1.5"
                    >
                      <span>Finalizează comanda</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: SAVED SHIPPING ADDRESS & EASYBOX PREFERENCE */}
        {activeTab === 'shipping' && (
          <form
            onSubmit={handleSaveShipping}
            className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 animate-in fade-in duration-200 shadow-sm"
          >
            <div>
              <h2 className="font-serif text-xl font-bold text-stone-950 dark:text-white">
                Adresă de Livrare &amp; Easybox Favorit
              </h2>
              <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                Se completează automat în pagina de checkout pentru comenzi rapide cu 1 click.
              </p>
            </div>

            {shippingMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span className="font-semibold">{shippingMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setShippingPrefs({ ...shippingPrefs, deliveryMethod: 'courier' })}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  shippingPrefs.deliveryMethod === 'courier'
                    ? 'border-[#0071E3] ring-1 ring-[#0071E3] bg-[#0071E3]/[0.04] dark:bg-[#0071E3]/10'
                    : 'border-stone-200 dark:border-zinc-800 bg-stone-50/50 dark:bg-obsidian-950'
                }`}
              >
                <Truck className="w-5 h-5 text-[#0071E3] dark:text-[#2997FF]" />
                <div>
                  <div className="text-sm font-semibold">Curier rapid</div>
                  <div className="text-xs text-stone-500 dark:text-zinc-400">
                    Livrare la ușă (24–48h)
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShippingPrefs({ ...shippingPrefs, deliveryMethod: 'easybox' })}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  shippingPrefs.deliveryMethod === 'easybox'
                    ? 'border-[#0071E3] ring-1 ring-[#0071E3] bg-[#0071E3]/[0.04] dark:bg-[#0071E3]/10'
                    : 'border-stone-200 dark:border-zinc-800 bg-stone-50/50 dark:bg-obsidian-950'
                }`}
              >
                <PackageCheck className="w-5 h-5 text-[#0071E3] dark:text-[#2997FF]" />
                <div>
                  <div className="text-sm font-semibold">Easybox 24/7</div>
                  <div className="text-xs text-stone-500 dark:text-zinc-400">
                    Ridicare oricând din locker
                  </div>
                </div>
              </button>
            </div>

            {shippingPrefs.deliveryMethod === 'courier' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Stradă, Număr, Bloc, Apartament
                  </label>
                  <input
                    type="text"
                    placeholder="Calea Victoriei nr. 142, Bl. 4, Ap. 12"
                    value={shippingPrefs.street}
                    onChange={(e) =>
                      setShippingPrefs({ ...shippingPrefs, street: e.target.value })
                    }
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Oraș / Localitate
                  </label>
                  <input
                    type="text"
                    placeholder="București"
                    value={shippingPrefs.city}
                    onChange={(e) =>
                      setShippingPrefs({ ...shippingPrefs, city: e.target.value })
                    }
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Județ / Sector
                  </label>
                  <input
                    type="text"
                    placeholder="Sector 1"
                    value={shippingPrefs.county}
                    onChange={(e) =>
                      setShippingPrefs({ ...shippingPrefs, county: e.target.value })
                    }
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Cod Poștal
                  </label>
                  <input
                    type="text"
                    placeholder="010098"
                    value={shippingPrefs.postalCode}
                    onChange={(e) =>
                      setShippingPrefs({ ...shippingPrefs, postalCode: e.target.value })
                    }
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-stone-700 dark:text-zinc-300">
                    Alege lockerul Easybox favorit
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setShippingPrefs({
                        ...shippingPrefs,
                        useCustomEasybox: !shippingPrefs.useCustomEasybox,
                      })
                    }
                    className="text-xs text-[#0071E3] dark:text-[#2997FF] hover:underline text-left cursor-pointer"
                  >
                    {shippingPrefs.useCustomEasybox
                      ? '← Alege din lista de lockere'
                      : 'Introdu manual alt Easybox →'}
                  </button>
                </div>

                {!shippingPrefs.useCustomEasybox ? (
                  <div className="space-y-3">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Caută oraș, sector sau locker..."
                        value={easyboxQuery}
                        onChange={(e) => setEasyboxQuery(e.target.value)}
                        className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-[#0071E3]"
                      />
                      <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                    <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                      {filteredLockers.map((locker) => {
                        const isSelected = shippingPrefs.easyboxId === locker.id;
                        return (
                          <button
                            key={locker.id}
                            type="button"
                            onClick={() =>
                              setShippingPrefs({ ...shippingPrefs, easyboxId: locker.id })
                            }
                            className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                              isSelected
                                ? 'border-[#0071E3] ring-1 ring-[#0071E3] bg-[#0071E3]/[0.04] dark:bg-[#0071E3]/10'
                                : 'border-stone-200 dark:border-zinc-800 bg-stone-50/40 dark:bg-obsidian-950'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <MapPin className="w-4 h-4 text-[#0071E3] mt-0.5 flex-shrink-0" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">{locker.name}</div>
                                <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                                  {locker.city} ({locker.county}) • {locker.address}
                                </div>
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-[#0071E3] flex-shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                        Oraș
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Ploiești"
                        value={shippingPrefs.customEasyboxCity}
                        onChange={(e) =>
                          setShippingPrefs({
                            ...shippingPrefs,
                            customEasyboxCity: e.target.value,
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[#0071E3]"
                      />
                    </div>
                    <div>
                      <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                        Nume / Adresă Easybox
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Easybox Kaufland Nord"
                        value={shippingPrefs.customEasyboxText}
                        onChange={(e) =>
                          setShippingPrefs({
                            ...shippingPrefs,
                            customEasyboxText: e.target.value,
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[#0071E3]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Optional Company Billing */}
            <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-4">
              <label className="flex items-center gap-3 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={shippingPrefs.isCompany}
                  onChange={(e) =>
                    setShippingPrefs({ ...shippingPrefs, isCompany: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0071E3] rounded"
                />
                <Building2 className="w-4 h-4 text-stone-500" />
                <span className="font-medium">Salvează date de facturare pe firmă (CUI)</span>
              </label>

              {shippingPrefs.isCompany && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <input
                    type="text"
                    placeholder="Denumire Firmă SRL"
                    value={shippingPrefs.companyName}
                    onChange={(e) =>
                      setShippingPrefs({ ...shippingPrefs, companyName: e.target.value })
                    }
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5"
                  />
                  <input
                    type="text"
                    placeholder="CUI (RO...)"
                    value={shippingPrefs.cui}
                    onChange={(e) =>
                      setShippingPrefs({ ...shippingPrefs, cui: e.target.value })
                    }
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5"
                  />
                  <input
                    type="text"
                    placeholder="Nr. Reg. Com."
                    value={shippingPrefs.regCom}
                    onChange={(e) =>
                      setShippingPrefs({ ...shippingPrefs, regCom: e.target.value })
                    }
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5"
                  />
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-obsidian-950 font-bold text-xs uppercase shadow-md shadow-gold-500/20 active:scale-95 transition-all cursor-pointer"
              >
                Salvează preferințele de livrare
              </button>
            </div>
          </form>
        )}

        {/* TAB 4: PROFILE & SECURITY */}
        {activeTab === 'profile' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <form
              onSubmit={handleUpdateProfile}
              className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm"
            >
              <h3 className="font-serif font-bold text-xl text-stone-950 dark:text-white">
                Date de Identificare &amp; Contact
              </h3>

              {updateMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <span className="font-semibold">{updateMsg}</span>
                </div>
              )}

              {updateError && (
                <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{updateError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Nume Complet
                  </label>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Adresă Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full bg-stone-100 dark:bg-zinc-800/50 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-500 dark:text-zinc-400 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Număr Telefon
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="0722 000 000"
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Tip Cont
                  </label>
                  <input
                    type="text"
                    disabled
                    value={profile.role === 'admin' ? 'Administrator' : 'Client Înregistrat'}
                    className="w-full bg-stone-100 dark:bg-zinc-800/50 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-500 dark:text-zinc-400 cursor-not-allowed font-mono"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-obsidian-950 font-bold text-xs uppercase shadow-md shadow-gold-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  Salvează modificările
                </button>
              </div>
            </form>

            {/* Real Password Update Section */}
            <form
              onSubmit={handleUpdatePassword}
              className="bg-white dark:bg-obsidian-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm"
            >
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-gold-600 dark:text-gold-400" />
                <h3 className="font-serif font-bold text-lg text-stone-950 dark:text-white">
                  Securitate &amp; Schimbare Parolă
                </h3>
              </div>

              {passwordMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <span className="font-semibold">{passwordMsg}</span>
                </div>
              )}

              {passwordError && (
                <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Parolă Nouă (min. 6 caractere)
                  </label>
                  <input
                    type="password"
                    minLength={6}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="text-stone-600 dark:text-zinc-400 block mb-1 font-mono font-semibold">
                    Confirmă Parola Nouă
                  </label>
                  <input
                    type="password"
                    minLength={6}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-stone-50 dark:bg-obsidian-950 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Sesiune protejată cu criptare end-to-end</span>
                </div>
                <button
                  type="submit"
                  disabled={updatingPassword || !newPassword}
                  className="px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-black font-semibold text-xs hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {updatingPassword ? 'Se actualizează...' : 'Actualizează parola'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Sign Out Confirmation Modal rendered in document.body so it stays perfectly centered in viewport */}
      {isSignOutModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-dialog-title"
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => {
              if (!isSigningOut) setIsSignOutModalOpen(false);
            }}
          >
            <div
              className="w-full max-w-sm bg-white dark:bg-[#1C1C1E] border border-[#D2D2D7] dark:border-white/15 rounded-2xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center flex-shrink-0">
                  <LogOut className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2
                    id="signout-dialog-title"
                    className="font-sans text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]"
                  >
                    Ești sigur că vrei să te deconectezi?
                  </h2>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                    Comenzile, adresele salvate și produsele din coșul tău rămân păstrate în siguranță în cont.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={() => setIsSignOutModalOpen(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#D2D2D7] dark:border-white/15 bg-transparent hover:bg-stone-100 dark:hover:bg-white/10 text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors cursor-pointer touch-manipulation"
                >
                  Anulează
                </button>
                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer touch-manipulation flex items-center gap-2"
                >
                  {isSigningOut ? 'Se deconectează...' : 'Deconectează-mă'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
