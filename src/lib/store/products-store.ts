'use client';

import { useState, useEffect } from 'react';
import { Product, Order, OrderStatus } from '@/lib/types';
import { INITIAL_PRODUCTS } from '@/lib/data';
import { createClient } from '@/lib/supabase/client';

const PRODUCTS_STORAGE_KEY = 'evergrow_products_v7';
const ORDERS_STORAGE_KEY = 'evergrow_orders_v3';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const mapProductIdForDb = (productId: string): string | null => {
  const normalized = productId.replace(/^p([1-8]{7}-)/, 'b$1');
  return UUID_REGEX.test(normalized) ? normalized : null;
};

export function getStoredProducts(): Product[] {
  if (typeof window === 'undefined') return INITIAL_PRODUCTS;
  try {
    localStorage.removeItem('evergrow_products_v1');
    localStorage.removeItem('evergrow_products_v2');
    localStorage.removeItem('evergrow_products_v3');
    localStorage.removeItem('evergrow_products_v4');
    localStorage.removeItem('evergrow_products_v5');
    localStorage.removeItem('evergrow_products_v6');

    const data = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (data) {
      const parsed: Product[] = JSON.parse(data);
      const mergedInitial = INITIAL_PRODUCTS.map((initP) => {
        const stored = parsed.find((p) => p.id === initP.id);
        if (stored) {
          return {
            ...stored,
            images: initP.images,
            name: initP.name,
            subtitle: initP.subtitle,
            volume: initP.volume,
          };
        }
        return initP;
      });

      const customProducts = parsed.filter(
        (p) => !INITIAL_PRODUCTS.some((initP) => initP.id === p.id)
      );

      return [...mergedInitial, ...customProducts];
    }
  } catch {
    // fallback
  }
  return INITIAL_PRODUCTS;
}

export function saveStoredProducts(products: Product[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch {
    // ignore
  }
}

export function getStoredOrders(userId?: string | null): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    // Purge legacy seeded demo orders from earlier versions
    localStorage.removeItem('evergrow_orders_v1');
    localStorage.removeItem('evergrow_orders_v2');

    const data = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!data) return [];
    const parsed: Order[] = JSON.parse(data);
    if (userId === null) return [];
    if (typeof userId === 'string') {
      return parsed.filter((o) => o.user_id === userId);
    }
    return parsed;
  } catch {
    return [];
  }
}

export function saveStoredOrders(orders: Order[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore
  }
}

async function persistOrderToSupabase(order: Order): Promise<void> {
  try {
    const supabase = createClient();
    if (!supabase || !UUID_REGEX.test(order.id)) return;

    const validUserId = order.user_id && UUID_REGEX.test(order.user_id) ? order.user_id : null;

    const { error: orderError } = await supabase.from('orders').insert({
      id: order.id,
      order_number: order.order_number,
      invoice_series: order.invoice_series,
      invoice_number: order.invoice_number,
      user_id: validUserId,
      status: order.status,
      payment_status: order.payment_status,
      payment_intent_id: order.payment_intent_id || null,
      customer_name: order.customer_name,
      customer_email: order.customer_email,
      customer_phone: order.customer_phone,
      shipping_address: order.shipping_address,
      billing_address: order.billing_address || null,
      subtotal: order.subtotal,
      discount_amount: order.discount_amount,
      shipping_cost: order.shipping_cost,
      tax_amount: order.tax_amount,
      total: order.total,
      coupon_code: order.coupon_code || null,
      notes: order.notes || null,
      created_at: order.created_at,
    });

    if (orderError) {
      console.warn('Could not persist order to Supabase:', orderError.message);
      return;
    }

    if (order.items.length > 0) {
      const dbItems = order.items.map((item) => ({
        id: UUID_REGEX.test(item.id) ? item.id : undefined,
        order_id: order.id,
        product_id: mapProductIdForDb(item.product_id),
        product_name: item.product_name,
        product_image: item.product_image,
        unit_price: item.unit_price,
        quantity: item.quantity,
        total_price: item.total_price,
      }));
      await supabase.from('order_items').insert(dbItems);
    }
  } catch {
    // Offline/session fallback already persisted in localStorage
  }
}

export async function addOrderToStore(order: Order): Promise<void> {
  const currentOrders = getStoredOrders();
  const updatedOrders = [order, ...currentOrders];
  saveStoredOrders(updatedOrders);

  // Decrement stock for ordered items
  const currentProducts = getStoredProducts();
  const updatedProducts = currentProducts.map((p) => {
    const orderedItem = order.items.find((item) => item.product_id === p.id);
    if (orderedItem) {
      return { ...p, stock: Math.max(0, p.stock - orderedItem.quantity) };
    }
    return p;
  });
  saveStoredProducts(updatedProducts);

  await persistOrderToSupabase(order);
}

interface UseProductsStoreOptions {
  userId?: string | null;
  scopeToUser?: boolean;
}

export function useProductsStore(options?: UseProductsStoreOptions) {
  const scopeToUser = options?.scopeToUser ?? false;
  const userId = options?.userId;

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setProducts(getStoredProducts());

    const localOrders = scopeToUser ? getStoredOrders(userId ?? null) : getStoredOrders();
    setOrders(localOrders);

    let cancelled = false;

    async function loadRemoteOrders() {
      try {
        if (scopeToUser && !userId) {
          if (!cancelled) setIsLoaded(true);
          return;
        }

        const supabase = createClient();
        if (!supabase) {
          if (!cancelled) setIsLoaded(true);
          return;
        }

        let query = supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false });

        if (scopeToUser && userId) {
          query = query.eq('user_id', userId);
        }

        const { data, error } = await query;
        if (!cancelled && !error && Array.isArray(data)) {
          const remoteOrders: Order[] = data.map((row: any) => ({
            id: row.id,
            order_number: row.order_number,
            invoice_series: row.invoice_series || 'EVI-SER',
            invoice_number: row.invoice_number,
            user_id: row.user_id,
            status: row.status,
            payment_status: row.payment_status,
            payment_intent_id: row.payment_intent_id || undefined,
            customer_name: row.customer_name,
            customer_email: row.customer_email,
            customer_phone: row.customer_phone,
            shipping_address: row.shipping_address,
            billing_address: row.billing_address || undefined,
            subtotal: Number(row.subtotal),
            discount_amount: Number(row.discount_amount || 0),
            shipping_cost: Number(row.shipping_cost || 0),
            tax_amount: Number(row.tax_amount),
            total: Number(row.total),
            coupon_code: row.coupon_code || undefined,
            notes: row.notes || undefined,
            created_at: row.created_at,
            items: Array.isArray(row.order_items)
              ? row.order_items.map((it: any) => ({
                  id: it.id,
                  order_id: it.order_id,
                  product_id: it.product_id || '',
                  product_name: it.product_name,
                  product_image: it.product_image,
                  unit_price: Number(it.unit_price),
                  quantity: Number(it.quantity),
                  total_price: Number(it.total_price),
                }))
              : [],
          }));

          // Merge remote orders with any locally cached orders matching scope
          const seenIds = new Set(remoteOrders.map((o) => o.id));
          const merged = [
            ...remoteOrders,
            ...localOrders.filter((o) => !seenIds.has(o.id)),
          ];
          setOrders(merged);
        }
      } catch {
        // Retain localOrders cleanly
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    loadRemoteOrders();
    return () => {
      cancelled = true;
    };
  }, [scopeToUser, userId]);

  const addProduct = (product: Omit<Product, 'id' | 'created_at'>) => {
    const newProduct: Product = {
      ...product,
      id: `p-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    const updated = [newProduct, ...products];
    setProducts(updated);
    saveStoredProducts(updated);
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const updated = products.map((p) => (p.id === id ? { ...p, ...updates } : p));
    setProducts(updated);
    saveStoredProducts(updated);
  };

  const deleteProduct = (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    saveStoredProducts(updated);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    setOrders(updated);
    const allStored = getStoredOrders();
    saveStoredOrders(allStored.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  return {
    products,
    orders,
    isLoaded,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
  };
}
