import test from 'node:test';
import assert from 'node:assert/strict';
import { signupPhone, authError, destination } from '../src/api/auth.js';

test('login only returns to approved customer pages', () => {
  for (const path of ['/account', '/checkout', '/track-order']) {
    assert.equal(destination('?redirect=' + encodeURIComponent(path)), path);
  }
  for (const path of ['//example.invalid', '/\\example.invalid', '/admin', 'https://example.invalid', '/checkout/../admin']) {
    assert.equal(destination('?redirect=' + encodeURIComponent(path)), '/account');
  }
});

test('validation is readable and authentication errors stay generic', () => {
  assert.equal(authError({ status: 422, errors: { otp: ['Invalid code.'] } }), 'Invalid code.');
  for (const status of [0, 401, 419, 429, 500]) {
    assert.doesNotMatch(authError({ status, message: 'private detail' }), /private detail/);
  }
});

test('signup accepts Indian mobile numbers with or without a space after the code', () => {
  for (const value of ['+919876543210', '+91 98765 43210', '919876543210', '9876543210']) {
    assert.equal(signupPhone(value), '+919876543210');
  }
  assert.equal(signupPhone('+91123456789'), null);
  assert.equal(signupPhone('+911234567890'), null);
});

test('checkout requires a current customer and rechecks account changes', async () => {
  const { checkoutDestination, checkoutLogin } = await import('../src/api/auth.js');
  const signedIn = async () => ({ body: { customer: { id: 7 } } });
  assert.equal(await checkoutDestination(undefined, signedIn), '/checkout');
  assert.equal(await checkoutDestination(7, signedIn), null);
  assert.equal(await checkoutDestination(8, signedIn), '/checkout');
  for (const status of [401, 419]) {
    assert.equal(await checkoutDestination(undefined, async () => { throw { status }; }), checkoutLogin);
  }
  await assert.rejects(checkoutDestination(undefined, async () => { throw new Error('offline'); }));
  await assert.rejects(checkoutDestination(undefined, async () => ({ body: {} })));
});
