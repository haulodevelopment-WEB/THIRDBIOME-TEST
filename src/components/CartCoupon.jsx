import { useState } from 'react';
import { couponMessage } from '../api/coupon.js';
import { applyCoupon, removeCoupon, useCart } from '../utils/cartStore.js';
import './cart-coupon.css';

export default function CartCoupon() {
  const [input, setInput] = useState('');
  const { coupon, busy, couponError } = useCart();
  const code = input.trim();
  const message = couponError || (coupon?.rejection && couponMessage(coupon.rejection));
  function submit() {
    if (busy) return;
    if (coupon) removeCoupon();
    else if (code) applyCoupon(code);
  }

  return (
    <div className="tb-coupon">
      <div className="co-promo-row">
        <input aria-label="Coupon code" placeholder="Enter coupon code" maxLength={50}
          autoComplete="off" spellCheck={false} readOnly={!!coupon} disabled={busy}
          value={coupon?.code ?? input} onChange={event => setInput(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (!coupon) submit();
            }
          }} />
        <button type="button" disabled={busy || (!coupon && !code)}
          onClick={submit}>{coupon ? 'Remove' : 'Apply'}</button>
      </div>
      <div role="status">
        {message ? <p className="co-promo-msg is-error">{message}</p>
          : coupon && <p className="co-promo-msg">Coupon {coupon.code} applied.</p>}
      </div>
    </div>
  );
}
