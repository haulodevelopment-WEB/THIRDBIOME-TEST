const reasons = {
  invalid_coupon: 'This coupon is invalid or has expired.',
  customer_required: 'Sign in to use this coupon.',
  usage_limit: 'This coupon has reached its usage limit.',
  customer_limit: 'You’ve reached the limit for this coupon.',
  no_eligible_spend: 'This coupon doesn’t apply to the items in your cart.',
  below_minimum: 'Your eligible items are below the minimum spend for this coupon.',
  zero_discount: 'This coupon gives no discount on these items.',
  zero_payable: 'The total after discounts must be at least ₹1.',
  below_minimum_payable: 'The total after discounts must be at least ₹1.',
};

export function couponMessage(reason) {
  return reasons[reason] || 'This coupon can’t be applied to your cart.';
}

export function cartTotals({ subtotal_paise: subtotal, coupon = null }) {
  const discount = coupon ? coupon.discount_paise : 0;
  const payable = coupon ? coupon.payable_paise : subtotal;
  if (![subtotal, discount, payable].every(n => Number.isSafeInteger(n) && n >= 0)
    || payable !== subtotal - discount || (coupon && (!coupon.code || (coupon.rejection && discount)))) {
    throw new Error('Invalid cart totals');
  }
  return { subtotal: subtotal / 100, discount: discount / 100, payable: payable / 100, coupon };
}
