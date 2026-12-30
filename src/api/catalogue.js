import { useSyncExternalStore } from 'react';
import { customerApi } from './client.js';

export const fallback = '/shop/product.jpeg';
export function imageFallback(event) {
  const image = event.currentTarget;
  if (image.getAttribute('src') !== fallback) image.src = fallback;
}

function media(path, origin, video = false) {
  if (typeof path !== 'string') return null;
  if (!(video ? /\.(mp4|webm)$/i : /\.(jpe?g|png|webp)$/i).test(path)) return null;
  if (/^\/shop\/[\w-]+\.\w+$/.test(path)) return path;
  return /^\/api\/v1\/media\/[a-f0-9]{40}\.\w+$/.test(path) ? origin + path : null;
}

export function catalogue(product, origin) {
  if (product?.currency !== 'INR' || !product.name || !Array.isArray(product.variants) || (!product.variants.length && product.sales_paused !== true)) throw new Error('Invalid catalogue');
  function galleryFor(v) {
    const gallery = [];
    for (const image of [v?.primary_image, ...(v?.images || []), product.primary_image, ...(product.images || [])]) {
      const src = media(image?.image_path, origin);
      if (src && !gallery.some(item => item.src === src)) {
        gallery.push({ src, label: image.alt_text || product.name, cover: !gallery.length });
      }
    }
    if (!gallery.length) gallery.push({ src: fallback, label: product.name, cover: true });
    return gallery;
  }
  const sizes = new Set();
  const packs = product.variants.map(v => {
    const bottles = v.bottle_count;
    if (![v.id, bottles, v.capsule_count].every(n => Number.isSafeInteger(n) && n > 0)
        || !Number.isSafeInteger(v.price_paise) || v.price_paise <= 0 || sizes.has(bottles)) {
      throw new Error('Invalid pack');
    }
    sizes.add(bottles);
    const gallery = galleryFor(v);
    const video = media(product.video_path, origin, true);
    if (video) gallery.push({ src: video === '/shop/product.mp4' ? '/shop/video-poster.jpg' : gallery[0].src,
      label: product.name + ' film', video, cover: true });

    const discount = v.savings_paise > 0 && v.discount_percent > 0 ? v.discount_percent + '% off' : null;
    const capsules = v.capsule_count + ' capsules · ' + bottles + (bottles === 1 ? ' bottle' : ' bottles');
    const offers = [discount, v.shipping?.standard_paise === 0 && 'Free delivery',
      ...(v.offers || []).map(offer => offer.title || offer.description)].filter(Boolean);
    return {
      id: v.id, bottles, title: v.name, shortLabel: bottles + (bottles === 1 ? ' bottle' : ' bottles'),
      count: v.capsule_count, note: capsules, capsules, available: !product.sales_paused && v.is_available === true,
      price: v.price_paise / 100,
      original: v.original_price_paise > v.price_paise ? v.original_price_paise / 100 : null,
      savings: v.savings_paise / 100, shipping: v.shipping?.standard_paise,
      badge: v.badge || (discount && 'Save ' + v.discount_percent + '%'),
      offers: [...new Set(offers)], gallery, image: gallery[0].src,
    };
  });
  if (!packs.length) return { product, packs, status: 'paused', gallery: galleryFor() };
  return { product, packs, status: 'ready' };
}

const listeners = new Set();
let snapshot = { status: 'loading', packs: [] };
let pending;
let timer;
export const currentCatalogue = () => snapshot;

export function refreshCatalogue() {
  pending ??= Promise.resolve().then(async () => {
    const api = customerApi();
    const { body } = await api.request('products/biome-balance', { signal: AbortSignal.timeout(15000) });
    snapshot = catalogue(body.data, api.origin);
  }).catch(error => {
    snapshot = { status: error.status === 404 ? 'inactive' : 'error', packs: [] };
  }).finally(() => {
    pending = null;
    listeners.forEach(notify => notify());
  });
  return pending;
}

function refreshVisible() {
  if (!document.hidden) refreshCatalogue();
}

function subscribe(notify) {
  listeners.add(notify);
  if (listeners.size === 1) {
    refreshCatalogue();
    window.addEventListener('focus', refreshVisible);
    timer = setInterval(refreshVisible, 60000);
  }
  return () => {
    listeners.delete(notify);
    if (!listeners.size) {
      window.removeEventListener('focus', refreshVisible);
      clearInterval(timer);
    }
  };
}

const idle = () => () => {};

export function useCatalogue(enabled = true) {
  return useSyncExternalStore(enabled ? subscribe : idle, currentCatalogue);
}

export function initialPack(plans, search) {
  const variant = new URLSearchParams(search).get('variant');
  return plans.find(p => String(p.id) === variant) || plans.find(p => p.available) || plans[0];
}

export function currentPack(plans, selectedId) {
  return plans.find(item => item.id === selectedId)
    || plans.find(item => item.available) || plans[0];
}
