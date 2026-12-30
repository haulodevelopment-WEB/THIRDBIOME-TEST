import test from 'node:test';
import assert from 'node:assert/strict';
import { contactFields, preferenceChanges } from '../src/api/account.js';

test('account mobile numbers normalize without changing delivery text', () => {
  const data = contactFields(Object.entries({ phone: '+91 98765 43210', city: ' Mumbai ', postal_code: '400001' }));
  assert.deepEqual(data, { phone: '+919876543210', city: 'Mumbai', postal_code: '400001' });
});

test('invalid phone and PIN codes stop before submission', () => {
  assert.throws(() => contactFields([['phone', '123']]), RangeError);
  for (const postal_code of ['000000', '40000', '4000011', '40ABC1']) {
    assert.throws(() => contactFields(Object.entries({ phone: '9876543210', postal_code })), RangeError);
  }
});

test('editing protocol does not change consent and withdrawal sends explicit false', () => {
  const current = { email_marketing: true, protocol_paused: false };
  assert.deepEqual(preferenceChanges(new Set(['email_marketing']), current), {});
  assert.deepEqual(preferenceChanges(new Set(['email_marketing', 'protocol_paused']), current), { protocol_paused: true });
  assert.deepEqual(preferenceChanges(new Set(), current), { email_marketing: false });
});
