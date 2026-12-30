import test from 'node:test';
import assert from 'node:assert/strict';
import { cartTotals, couponMessage } from '../src/api/coupon.js';

const coupon = { code: 'SAVE', discount_paise: 1550, payable_paise: 8450, rejection: null };

test('uses server paise without rounding discounts or subtracting bundle savings twice', () => {
  const result = cartTotals({ subtotal_paise: 10000, coupon });
  assert.equal(result.discount, 15.5);
  assert.equal(result.payable, 84.5);
});

test('removal and expired coupons restore the full subtotal', () => {
  assert.equal(cartTotals({ subtotal_paise: 10000 }).payable, 100);
  const result = cartTotals({ subtotal_paise: 10000,
    coupon: { ...coupon, rejection: 'invalid_coupon', discount_paise: 0, payable_paise: 10000 } });
  assert.equal(result.payable, 100);
  assert.match(couponMessage(result.coupon.rejection), /expired/);
  assert.match(couponMessage('customer_required'), /Sign in/);
});

test('inconsistent totals and discounts on rejected coupons are refused', () => {
  assert.throws(() => cartTotals({ subtotal_paise: 9999, coupon }));
  assert.throws(() => cartTotals({ subtotal_paise: 10000, coupon: { ...coupon, rejection: 'usage_limit' } }));
});
