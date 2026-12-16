import { useEffect, useState } from 'react';

export const STORE_URL = 'https://thirdbiome.com/products/biome-balance';

export const CART_PACKS = [
  {
    bottles: 3,
    shortLabel: '3-mo',
    title: '3-month bundle',
    capsules: '90 capsules · 3 bottles',
    price: 2878,
    original: 3597,
    badge: 'Save 20%',
    offers: ['20% off', 'Free delivery', 'Free steel travel capsule'],
  },
  {
    bottles: 2,
    shortLabel: '2-mo',
    title: '2-month supply',
    capsules: '60 capsules · 2 bottles',
    price: 2398,
    offers: ['Free delivery'],
  },
  {
    bottles: 1,
    shortLabel: '1-mo',
    title: '1-month supply',
    capsules: '30 capsules · 1 bottle',
    price: 1199,
    offers: ['Free delivery'],
  },
];

const STORAGE_KEY = 'thirdbiome_cart_v1';
const listeners = new Set();

function readInitialCart() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          Number.isInteger(item.bottles) &&
          CART_PACKS.some((p) => p.bottles === item.bottles) &&
          Number.isInteger(item.qty) &&
          item.qty > 0
      )
      .map((item) => ({ bottles: item.bottles, qty: Math.min(item.qty, 10) }));
  } catch {
    return [];
  }
}

let state = {
  items: readInitialCart(),
  isOpen: false,
};

function persist(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

function emit(next) {
  state = next;
  persist(state.items);
  listeners.forEach((fn) => fn(state));
}

export function openCartDrawer() {
  emit({ ...state, isOpen: true });
}

export function closeCartDrawer() {
  emit({ ...state, isOpen: false });
}

export function addToCart(bottles = 3, qty = 1) {
  const existing = state.items.find((i) => i.bottles === bottles);
  const items = existing
    ? state.items.map((i) =>
        i.bottles === bottles ? { ...i, qty: Math.min(10, i.qty + qty) } : i
      )
    : [...state.items, { bottles, qty: Math.min(10, Math.max(1, qty)) }];
  emit({ ...state, items });
}

export function updateCartQty(bottles, delta) {
  const items = state.items
    .map((i) => (i.bottles === bottles ? { ...i, qty: i.qty + delta } : i))
    .filter((i) => i.qty > 0 && i.qty <= 10);
  emit({ ...state, items });
}

export function switchCartPack(fromBottles, toBottles) {
  if (fromBottles === toBottles) return;
  const source = state.items.find((i) => i.bottles === fromBottles);
  if (!source) return;
  const target = state.items.find((i) => i.bottles === toBottles);
  const items = target
    ? state.items
        .map((i) =>
          i.bottles === toBottles
            ? { ...i, qty: Math.min(10, i.qty + source.qty) }
            : i
        )
        .filter((i) => i.bottles !== fromBottles)
    : state.items.map((i) =>
        i.bottles === fromBottles ? { ...i, bottles: toBottles } : i
      );
  emit({ ...state, items });
}

export function removeFromCart(bottles) {
  emit({
    ...state,
    items: state.items.filter((i) => i.bottles !== bottles),
  });
}

export function clearCart() {
  emit({
    ...state,
    items: [],
  });
}

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function useCart() {
  const [snapshot, setSnapshot] = useState(state);

  useEffect(() => {
    listeners.add(setSnapshot);
    setSnapshot(state);
    return () => listeners.delete(setSnapshot);
  }, []);

  const enrichedItems = snapshot.items
    .map((item) => {
      const pack = CART_PACKS.find((p) => p.bottles === item.bottles);
      return pack ? { ...pack, qty: item.qty } : null;
    })
    .filter(Boolean);

  const totalItems = enrichedItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const savings = enrichedItems.reduce(
    (sum, item) =>
      sum + (item.original ? (item.original - item.price) * item.qty : 0),
    0
  );

  return {
    items: enrichedItems,
    isOpen: snapshot.isOpen,
    totalItems,
    subtotal,
    savings,
  };
}
