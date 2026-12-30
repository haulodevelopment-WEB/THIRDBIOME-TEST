import { cartTotals, couponMessage } from '../api/coupon.js';
import { useSyncExternalStore } from 'react';
import { readCart } from '../api/cart.js';
import { customerApi } from '../api/client.js';
import { currentCatalogue, fallback, refreshCatalogue, useCatalogue } from '../api/catalogue.js';

export const STORE_URL = 'https://thirdbiome.com/products/biome-balance';

const listeners = new Set();
let state = { items: [], ...cartTotals({ subtotal_paise: 0 }), isOpen: false, busy: false, ready: false, cartError: '' };
const snapshot = () => state;

function emit(patch) {
  state = { ...state, ...patch };
  listeners.forEach(fn => fn());
}

function subscribe(fn) {
  listeners.add(fn);
  if (listeners.size === 1) {
    refreshCart();
    window.addEventListener('focus', refreshCart);
    window.addEventListener('pageshow', restore);
  }
  return () => {
    listeners.delete(fn);
    if (!listeners.size) {
      window.removeEventListener('focus', refreshCart);
      window.removeEventListener('pageshow', restore);
    }
  };
}

function restore(event) {
  if (event.persisted) refreshCart();
}

let reading;
export function refreshCart() {
  if (reading) return reading;
  if (state.busy) return;
  emit({ busy: true, cartError: '', couponError: '' });
  reading = read().finally(() => {
    reading = null;
    emit({ busy: false });
  });
  return reading;
}

async function read() {
  try {
    const { body: { data } } = await readCart(customerApi());
    if (data.currency !== 'INR' || !Array.isArray(data.items) || !Number.isSafeInteger(data.subtotal_paise)) {
      throw new Error('Invalid cart');
    }
    emit({ items: data.items, ...cartTotals(data), ready: true });
  } catch {
    emit({ items: [], ...cartTotals({ subtotal_paise: 0 }), ready: false, cartError: 'Could not load your cart. Please refresh.' });
  }
}

export function openCartDrawer() {
  emit({ isOpen: true });
  refreshCart();
}

export function closeCartDrawer() {
  emit({ isOpen: false });
}

// Never replay a write after an uncertain response. Read the saved cart before accepting another change.
async function change(path, method, data) {
  if (reading) await reading;
  if (state.busy || !state.ready) return;
  emit({ busy: true, cartError: '', couponError: '' });
  try {
    await customerApi().request(path, { method, data, signal: AbortSignal.timeout(15000) });
  } catch (error) {
    if (path === 'cart/coupon' && error.status === 422) {
      emit({ couponError: couponMessage(error.reason) });
      return;
    }
    emit({ cartError: error.status === 409 ? 'Not enough stock for that selection.'
      : error.status === 429 ? 'Please wait before changing your cart again.'
      : 'Could not confirm the change. Check your cart before trying again.' });
  } finally {
    await read();
    emit({ busy: false });
  }
}

export async function addToCart(bottles = 3, qty = 1) {
  if (!currentCatalogue().packs.length) await refreshCatalogue();
  const pack = currentCatalogue().packs.find(p => p.bottles === bottles && p.available);
  if (!pack) return emit({ cartError: 'This pack is currently unavailable.' });
  return change('cart/items', 'POST', { product_variant_id: pack.id, quantity: qty });
}

export function updateCartQty(id, delta) {
  const line = state.items.find(i => i.product_variant_id === id);
  if (!line) return;
  const quantity = line.quantity + delta;
  return quantity > 0 ? change('cart/items/' + id, 'PATCH', { quantity }) : removeFromCart(id);
}

export function switchCartPack(from, to) {
  if (from !== to) return change('cart/items/' + from + '/pack', 'PATCH', { product_variant_id: to });
}

export const removeFromCart = id => change('cart/items/' + id, 'DELETE');
export const applyCoupon = code => change('cart/coupon', 'POST', { code });
export const removeCoupon = () => change('cart/coupon', 'DELETE');
export const clearCart = () => change('cart', 'DELETE');

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function useCart(loadPacks = false) {
  const cart = useSyncExternalStore(subscribe, snapshot);
  const { packs, status, product } = useCatalogue(loadPacks || cart.isOpen || cart.items.length > 0);
  let savings = 0;
  const items = cart.items.map(line => {
    const id = line.product_variant_id;
    const pack = packs.find(p => p.id === id);
    const variant = line.variant;
    const available = Boolean(variant && line.is_available);
    const price = variant?.price_paise ?? 0;
    const original = variant?.original_price_paise ?? 0;
    if (available) savings += Math.max(0, original - price) * line.quantity;
    return {
      ...pack, id, available, bottles: variant?.bottle_count, count: variant?.capsule_count, qty: line.quantity, priceChanged: line.price_changed,
      title: variant?.name || 'Unavailable pack', image: pack?.image || fallback,
      capsules: pack?.capsules || (variant ? variant.capsule_count + ' capsules' : 'Unavailable'),
      offers: available && pack?.price === price / 100 ? pack.offers : [],
      price: price / 100, original: available && original > price ? original / 100 : null,
    };
  });
  return {
    ...cart, items, packs, status, product, savings: savings / 100,
    totalItems: items.reduce((sum, item) => sum + item.qty, 0),
    suggested: packs.find(pack => pack.available),
    blocked: cart.busy || !cart.ready || items.some(item => !item.available),
  };
}
