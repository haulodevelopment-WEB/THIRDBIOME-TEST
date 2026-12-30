import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogue, fallback, currentPack } from '../src/api/catalogue.js';

const origin = 'https://api.example.invalid';
const variant = {
  id: 8, name: 'Bundle', bottle_count: 3, capsule_count: 90, price_paise: 287850,
  original_price_paise: 359700, savings_paise: 71850, discount_percent: 20, is_available: true,
  shipping: { standard_paise: 0 }, offers: [{ title: 'Bonus case' }],
};
const product = { name: 'Biome Balance', currency: 'INR', variants: [variant] };
const pack = overrides => catalogue({ ...product, variants: [{ ...variant, ...overrides }] }, origin).packs[0];

test('paise, savings, pack contents and current offers come from Laravel', () => {
  const item = pack({});
  assert.equal(item.price, 2878.5);
  assert.equal(item.savings, 718.5);
  assert.equal(item.original, 3597);
  assert.equal(item.count, 90);
  assert.deepEqual(item.offers, ['20% off', 'Free delivery', 'Bonus case']);
});

test('refresh removes expired offers and marks unavailable packs', () => {
  const item = pack({ offers: [], shipping: { standard_paise: 9900 }, is_available: false,
    original_price_paise: null, savings_paise: 0, discount_percent: 0 });
  assert.deepEqual(item.offers, []);
  assert.equal(item.original, null);
  assert.equal(item.available, false);
});

test('gallery prioritizes variant media, removes duplicates and ignores external paths', () => {
  const image = { image_path: '/api/v1/media/' + 'a'.repeat(40) + '.webp' };
  const item = pack({ primary_image: image, images: [image, { image_path: '/shop/clinical.jpg' }] });
  assert.equal(item.image, origin + image.image_path);
  assert.equal(item.gallery.length, 2);
  assert.equal(pack({ images: [{ image_path: '//example.invalid/image.png' }] }).image, fallback);
});

test('rejects unusable prices, ambiguous packs and missing variants', () => {
  assert.throws(() => pack({ price_paise: null }));
  assert.throws(() => catalogue({ ...product, variants: [variant, variant] }, origin));
  assert.throws(() => catalogue({ ...product, variants: [] }, origin));
});

test('removed packs fall back to stock, explicit sold-out selections stay disabled', () => {
  const sold = { id: 1, available: false };
  const active = { id: 2, available: true };
  assert.equal(currentPack([sold, active], 3), active);
  assert.equal(currentPack([sold, active], 1), sold);
  assert.equal(currentPack([sold], 3), sold);
});

test('paused details keep the gallery and block all purchases, even with no active packs', () => {
  const paused = { ...product, sales_paused: true };
  assert.equal(catalogue(paused, origin).packs[0].available, false);
  const empty = catalogue({ ...paused, variants: [] }, origin);
  assert.equal(empty.status, 'paused');
  assert.equal(empty.gallery[0].src, fallback);
  assert.deepEqual(empty.packs, []);
});
