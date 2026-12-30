import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import { ArrowLeftIcon, ArrowUpRightIcon } from '../components/ArrowIcon.jsx';
import {
  addToCart,
  clearCart,
  formatINR,
  updateCartQty,
  useCart,
} from '../utils/cartStore.js';
import { getCurrentUser, saveOrder } from '../utils/accountStore.js';
import './checkout-page.css';

const CartMascot3D = lazy(() => import('../components/CartMascot3D.jsx'));

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export default function CheckoutPage() {
  const { items, subtotal, savings } = useCart();

  const [form, setForm] = useState(() => {
    const saved = getCurrentUser();
    return {
      fullName: saved?.name || '',
      email: saved?.email || '',
      phone: saved?.phone || '',
      address: saved?.address || '',
      landmark: saved?.landmark || '',
      city: saved?.city || '',
      state: saved?.state || 'Karnataka',
      pincode: saved?.pincode || '',
    };
  });
  const [errors, setErrors] = useState({});
  const [delivery, setDelivery] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [orderConfirmed, setOrderConfirmed] = useState(null);

  useEffect(() => {
    document.title = 'Checkout — Biome Balance · Third Biome';
    window.scrollTo(0, 0);
  }, []);

  const hasThreeMonthBundle = items.some((i) => i.bottles === 3);
  const shippingFee = delivery === 'express' && !hasThreeMonthBundle ? 99 : 0;
  const promoDiscount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const grandTotal = Math.max(0, subtotal - promoDiscount + shippingFee);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const applyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'GUT10' || code === 'BIOME10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('Try code GUT10 for an extra 10% off.');
    }
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, '').slice(-10))) {
      next.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (!form.address.trim()) next.address = 'Please enter your street address.';
    if (!form.city.trim()) next.city = 'Please enter your city.';
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      next.pincode = 'Enter a valid 6-digit PIN code.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0 || !validate()) return;

    const orderId = `TB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const addressSummary = `${form.address.trim()}${form.landmark.trim() ? `, ${form.landmark.trim()}` : ''}, ${form.city.trim()}, ${form.state} ${form.pincode.trim()}`;
    const eta = delivery === 'express' ? '1–2 business days' : '3–5 business days';
    const nowLabel = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    saveOrder({
      id: orderId,
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      customerName: form.fullName.trim(),
      placedAt: nowLabel,
      estimatedDelivery: eta,
      statusIndex: 0,
      statusLabel: 'Order Confirmed',
      courier: delivery === 'express' ? 'BlueDart Air Express' : 'Delhivery Surface',
      awb: `TB${Math.floor(10000000 + Math.random() * 90000000)}IN`,
      address: addressSummary,
      items: items.map((i) => ({
        name: i.name || 'Biome Balance',
        meta: i.subtitle || '500 mg Micro-Encapsulated GTB™',
        qty: i.qty || 1,
        price: i.price || 0,
      })),
      total: grandTotal,
      timeline: [
        { title: 'Order Confirmed', time: nowLabel, note: 'Order placed & queued for dispatch.' },
        { title: 'Batch Quality Verified', time: 'Pending', note: 'Potency & seal inspection at Coimbatore.' },
        { title: 'Dispatched from Coimbatore', time: 'Pending', note: 'Courier handover.' },
        { title: 'In Transit', time: 'Pending', note: 'On the way to your city.' },
        { title: 'Delivered', time: `Est. ${eta}`, note: 'Doorstep delivery.' },
      ],
    });

    setOrderConfirmed({
      orderId,
      customerName: form.fullName.trim(),
      email: form.email.trim(),
      addressSummary,
      eta,
      paymentLabel:
        paymentMethod === 'upi'
          ? `UPI (${upiId.trim()})`
          : paymentMethod === 'card'
          ? `Card ending •••• ${cardNumber.replace(/\s/g, '').slice(-4)}`
          : 'Cash on Delivery',
      total: grandTotal,
    });
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="checkout-page">
      <Header shopPage />
      <main className={`co-main co-shell${!orderConfirmed && items.length > 0 ? ' is-split' : ''}`}>
        {orderConfirmed ? (
          <>
            <a className="co-back-link" href="/products/biome-balance">
              <ArrowLeftIcon /> Back to Shop
            </a>
            <section className="co-confirmation" aria-live="polite">
            <div className="co-confirm-mascot">
              <img
                src="/shop/product.jpeg"
                alt="Biome Balance Postbiotic"
                className="co-confirm-product-img"
              />
            </div>
            <span className="co-confirm-pill">ORDER CONFIRMED · {orderConfirmed.orderId}</span>
            <h1>Thank you, {orderConfirmed.customerName}!</h1>
            <p>
              Tabby is celebrating your gut reset! A confirmation summary has been prepared for{' '}
              <strong>{orderConfirmed.email}</strong>.
            </p>
            <div className="co-confirm-meta">
              <div>
                <span>Delivery Address</span>
                <strong>{orderConfirmed.addressSummary}</strong>
              </div>
              <div>
                <span>Estimated Arrival</span>
                <strong>{orderConfirmed.eta}</strong>
              </div>
              <div>
                <span>Total · Payment</span>
                <strong>
                  {formatINR(orderConfirmed.total)} · {orderConfirmed.paymentLabel}
                </strong>
              </div>
            </div>
            <div className="co-confirm-actions">
              <a className="co-confirm-btn" href="/products/biome-balance">
                Back to Shop <ArrowUpRightIcon />
              </a>
              <a className="co-confirm-link" href="/">
                Explore Home Page
              </a>
            </div>
          </section>
          </>
        ) : items.length === 0 ? (
          <>
            <a className="co-back-link" href="/products/biome-balance">
              <ArrowLeftIcon /> Back to Shop
            </a>
            <section className="co-empty-box">
            <div className="co-confirm-mascot">
              <Suspense fallback={null}>
                <CartMascot3D mood="sad" isOpen />
              </Suspense>
            </div>
            <h2>Your cart is empty</h2>
            <p>Add Biome Balance to your cart to continue with checkout.</p>
            <div className="co-confirm-actions">
              <button
                type="button"
                className="co-confirm-btn"
                onClick={() => addToCart(3, 1)}
              >
                Add 3-month bundle · {formatINR(2878)}
              </button>
              <a className="co-confirm-link" href="/products/biome-balance">
                Return to Shop
              </a>
            </div>
          </section>
          </>
        ) : (
          <form className="co-grid" onSubmit={handleSubmit} noValidate>
            <div className="co-form-col">
              <div className="co-top-bar">
                <a className="co-back-link" href="/products/biome-balance">
                  <ArrowLeftIcon /> Back to Shop
                </a>
              </div>
              <header className="co-header">
                <div>
                  <p className="co-kicker">01 / SECURE CHECKOUT</p>
                  <h1>
                    Complete your <em>gut reset.</em>
                  </h1>
                </div>
              </header>
                <section className="co-editorial-section">
                  <div className="co-card-head">
                    <div className="co-head-title">
                      <span className="co-step-num">01</span>
                      <h2>Contact &amp; Shipping Address</h2>
                    </div>
                  </div>
                  <div className="co-fields">
                    <div className="co-field is-full">
                      <label htmlFor="co-name">Full Name</label>
                      <input
                        id="co-name"
                        type="text"
                        placeholder="Aarav Sharma"
                        value={form.fullName}
                        className={errors.fullName ? 'is-error' : ''}
                        onChange={(e) => updateField('fullName', e.target.value)}
                      />
                      {errors.fullName && <span className="co-error-text">{errors.fullName}</span>}
                    </div>

                    <div className="co-field">
                      <label htmlFor="co-email">Email Address</label>
                      <input
                        id="co-email"
                        type="email"
                        placeholder="aarav@example.com"
                        value={form.email}
                        className={errors.email ? 'is-error' : ''}
                        onChange={(e) => updateField('email', e.target.value)}
                      />
                      {errors.email && <span className="co-error-text">{errors.email}</span>}
                    </div>

                    <div className="co-field">
                      <label htmlFor="co-phone">Mobile Number (+91)</label>
                      <input
                        id="co-phone"
                        type="tel"
                        placeholder="9876543210"
                        value={form.phone}
                        className={errors.phone ? 'is-error' : ''}
                        onChange={(e) => updateField('phone', e.target.value)}
                      />
                      {errors.phone && <span className="co-error-text">{errors.phone}</span>}
                    </div>

                    <div className="co-field is-full">
                      <label htmlFor="co-address">Street Address</label>
                      <input
                        id="co-address"
                        type="text"
                        placeholder="House / Flat no., Building, Street"
                        value={form.address}
                        className={errors.address ? 'is-error' : ''}
                        onChange={(e) => updateField('address', e.target.value)}
                      />
                      {errors.address && <span className="co-error-text">{errors.address}</span>}
                    </div>

                    <div className="co-field is-full">
                      <label htmlFor="co-landmark">Apartment / Landmark (Optional)</label>
                      <input
                        id="co-landmark"
                        type="text"
                        placeholder="Near Indiranagar Metro"
                        value={form.landmark}
                        onChange={(e) => updateField('landmark', e.target.value)}
                      />
                    </div>

                    <div className="co-fields-3 is-full">
                      <div className="co-field">
                        <label htmlFor="co-city">City</label>
                        <input
                          id="co-city"
                          type="text"
                          placeholder="Bengaluru"
                          value={form.city}
                          className={errors.city ? 'is-error' : ''}
                          onChange={(e) => updateField('city', e.target.value)}
                        />
                        {errors.city && <span className="co-error-text">{errors.city}</span>}
                      </div>

                      <div className="co-field">
                        <label htmlFor="co-state">State</label>
                        <select
                          id="co-state"
                          value={form.state}
                          onChange={(e) => updateField('state', e.target.value)}
                        >
                          {INDIAN_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="co-field">
                        <label htmlFor="co-pincode">PIN Code</label>
                        <input
                          id="co-pincode"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="560038"
                          value={form.pincode}
                          className={errors.pincode ? 'is-error' : ''}
                          onChange={(e) => updateField('pincode', e.target.value)}
                        />
                        {errors.pincode && <span className="co-error-text">{errors.pincode}</span>}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="co-editorial-section">
                  <div className="co-card-head">
                    <div className="co-head-title">
                      <span className="co-step-num">02</span>
                      <h2>Shipping method</h2>
                    </div>
                  </div>
                  <div className="co-shipping-info-card">
                    <div className="co-shipping-info-top">
                      <div className="co-shipping-info-title">
                        <span className="co-shipping-icon" aria-hidden="true">✓</span>
                        <strong>Free Shipping</strong>
                      </div>
                      <span className="co-option-price">Free</span>
                    </div>
                    <span className="co-option-sub">Ships in 1 business day</span>
                    <span className="co-option-sub">Free Shipping · No additional charges</span>
                  </div>
                </section>

                <section className="co-editorial-section">
                  <div className="co-card-head">
                    <div className="co-head-title">
                      <span className="co-step-num">03</span>
                      <h2>Payment Method</h2>
                    </div>
                  </div>
                  <div className="co-payment-tabs" role="tablist" aria-label="Payment method">
                    {[
                      ['upi', 'UPI'],
                      ['card', 'Card'],
                      ['cod', 'Cash on Delivery'],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={paymentMethod === id}
                        className={`co-payment-tab${paymentMethod === id ? ' is-active' : ''}`}
                        onClick={() => setPaymentMethod(id)}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === id}
                          onChange={() => setPaymentMethod(id)}
                          aria-hidden="true"
                          tabIndex={-1}
                        />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>

                  {(paymentMethod === 'upi' || paymentMethod === 'card') && (
                    <div className="co-payu-card">
                      <div className="co-payu-copy">
                        <strong>PayU (UPI, Cards, NetBanking, Wallets)</strong>
                        <p>
                          After clicking &apos;Complete Order&apos;, you will be redirected to PayU to
                          complete your purchase securely.
                        </p>
                      </div>
                      <div className="co-payu-badges" aria-label="Supported payment methods">
                        <span className="co-payu-badge is-upi">UPI</span>
                        <span className="co-payu-badge is-visa">VISA</span>
                        <span className="co-payu-badge is-mc" aria-label="Mastercard">
                          <span className="mc-left" />
                          <span className="mc-right" />
                        </span>
                        <span className="co-payu-badge is-net">NET</span>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'cod' && (
                    <p className="co-cod-note">
                      Pay in cash or via UPI QR at your doorstep when your Biome Balance pack arrives.
                    </p>
                  )}
                </section>
              </div>

              <aside className="co-summary-col" aria-label="Order summary">
                <div className="co-steps" aria-label="Checkout steps">
                  <span className="is-current">1. Details</span>
                  <span className="co-step-dot" aria-hidden="true">·</span>
                  <span className="is-current">2. Payment</span>
                  <span className="co-step-dot" aria-hidden="true">·</span>
                  <span>3. Confirmation</span>
                </div>
                <div className="co-summary-card">
                  <div className="co-card-head">
                    <h2>Order Summary</h2>
                    <span className="co-step-num">
                      {items.reduce((s, i) => s + i.qty, 0)} ITEMS
                    </span>
                  </div>

                  <div className="co-summary-items">
                    {items.map((item) => (
                      <div className="co-summary-item" key={item.bottles}>
                        <div className="co-summary-thumb">
                          <img src="/shop/product.jpeg" alt={item.title} />
                        </div>
                        <div className="co-summary-info">
                          <strong>{item.title}</strong>
                          <small>{item.capsules}</small>
                          <div className="co-summary-qty">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateCartQty(item.bottles, -1)}
                            >
                              −
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateCartQty(item.bottles, 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="co-summary-price">
                          <strong>{formatINR(item.price * item.qty)}</strong>
                          {item.original && <del>{formatINR(item.original * item.qty)}</del>}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="co-promo-row">
                    <input
                      type="text"
                      placeholder="Enter promo code"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      aria-label="Promo code"
                    />
                    <button type="button" onClick={applyPromo}>
                      Apply
                    </button>
                    {promoApplied && (
                      <button
                        type="button"
                        onClick={() => {
                          setPromoApplied(false);
                          setPromoInput('');
                          setPromoError('');
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {promoApplied && (
                    <p className="co-promo-msg">Code GUT10 applied — extra 10% off!</p>
                  )}
                  {promoError && <p className="co-promo-msg is-error">{promoError}</p>}

                  <div className="co-totals">
                    <div className="co-total-row">
                      <span>Subtotal</span>
                      <strong>{formatINR(subtotal)}</strong>
                    </div>
                    {savings > 0 && (
                      <div className="co-total-row is-discount">
                        <span>Bundle savings</span>
                        <strong>−{formatINR(savings)}</strong>
                      </div>
                    )}
                    {promoDiscount > 0 && (
                      <div className="co-total-row is-discount">
                        <span>Promo (GUT10)</span>
                        <strong>−{formatINR(promoDiscount)}</strong>
                      </div>
                    )}
                    <div className="co-total-row">
                      <span>Shipping</span>
                      <strong>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</strong>
                    </div>
                    <div className="co-total-row is-grand">
                      <span>Total</span>
                      <strong>{formatINR(grandTotal)}</strong>
                    </div>
                  </div>

                  <button type="submit" className="co-submit-btn">
                    <span>Complete Order</span>
                    <span className="co-submit-arrow" aria-hidden="true">
                      <ArrowUpRightIcon />
                    </span>
                  </button>
                  <p className="co-trust-note">
                    30-day money-back guarantee · One-time order · No subscription
                  </p>
                </div>
              </aside>
            </form>
        )}
      </main>
    </div>
  );
}
