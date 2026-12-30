import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveryFields, quoteRequest, matchesQuote, quoteError } from '../src/api/checkout.js';

const form = { fullName: ' Buyer ', email: 'buyer@example.invalid', phone: '9876543210',
  address: '12 Road', landmark: '', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' };
const items = [{ id: 3, qty: 1, available: true, price: 120.50, bottles: 1, count: 30 }];
const coupon = { code: 'SAVE', discount_paise: 1000 };
const quote = { id: 'sample', expires_at: new Date(900000).toISOString(), snapshot: {
  coupon, items: [{ product_variant_id: 3, quantity: 1, bottle_count: 1, capsule_count: 30, price_paise: 12050 }],
  totals: { currency: 'INR', delivery_method: 'standard', subtotal_paise: 12050, discount_paise: 1000,
    shipping_paise: 0, payable_paise: 11050 },
} };

test('saved address requests contain no client prices or ownership overrides', () => {
  assert.deepEqual(quoteRequest({ ...form, customer_id: 1, payable_paise: 1 }, '7', 1000), {
    contact: { name: 'Buyer', email: form.email, phone: '+919876543210' },
    delivery_address_id: 7, expected_discount_paise: 1000,
  });
});

test('manual address is supplied without a saved address ID', () => {
  const request = quoteRequest(form, '', 0);
  assert.equal(request.delivery_address.postal_code, '400001');
  assert.equal(request.delivery_address.recipient_name, 'Buyer');
  assert.equal(request.delivery_address_id, undefined);
});

test('quote expires at the server deadline', () => {
  assert.equal(matchesQuote(quote, items, coupon, 120.50, 899999), true);
  assert.equal(matchesQuote(quote, items, coupon, 120.50, 900000), false);
});

test('changes to stock, prices, quantity, pack or coupon require review', () => {
  for (const change of [{ available: false }, { priceChanged: true }, { qty: 2 }, { count: 60 }, { price: 99 }]) {
    assert.equal(matchesQuote(quote, [{ ...items[0], ...change }], coupon, 120.50, 1), false);
  }
  assert.equal(matchesQuote(quote, items, { ...coupon, code: 'OTHER' }, 120.50, 1), false);
  assert.equal(matchesQuote(quote, items, null, 120.50, 1), false);
});

test('delivery rejection and expiry provide actionable messages', () => {
  assert.equal(quoteError({ status: 422, body: { message: 'Unavailable PIN' } }), 'Unavailable PIN');
  assert.match(quoteError({ reason: 'quote_expired' }), /expired/);
});

test('edits to a saved address apply only to the order and preserve separate recipient details', () => {
  const saved = { id: 7, recipient_name: 'Recipient', phone: '+919876543219', address_line_1: 'Old Road',
    address_line_2: 'Flat 4', city: 'Mumbai', state: 'Maharashtra', postal_code: '400001' };
  const draft = { ...form, ...deliveryFields(saved), address: 'New Road' };
  const request = quoteRequest(draft, null, 0);
  assert.equal(request.delivery_address_id, undefined);
  assert.equal(request.delivery_address.address_line_1, 'New Road');
  assert.equal(request.delivery_address.address_line_2, 'Flat 4');
  assert.equal(request.delivery_address.phone, saved.phone);
  assert.equal(request.contact.name, 'Buyer');
  assert.equal(saved.address_line_1, 'Old Road');
  assert.equal(deliveryFields().address, '');
});
