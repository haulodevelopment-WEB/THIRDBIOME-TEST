import { useStoreSettings } from '../api/useStoreSettings.js';
import { allowedMethod } from '../api/payments.js';
import OrderConfirmation from './OrderConfirmation.jsx';
import { orderMessage, orderRequest, pendingRequest, submitOrder } from '../api/orders.js';
import CartCoupon from '../components/CartCoupon.jsx';
import { checkoutDestination, checkoutLogin, signupPhone } from '../api/auth.js';
import { imageFallback } from '../api/catalogue.js';
import { useCustomer } from '../api/useCustomer.js';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Header from '../components/Header.jsx';
import { ArrowLeftIcon, ArrowUpRightIcon } from '../components/ArrowIcon.jsx';
import {
  addToCart,
  refreshCart,
  formatINR,
  updateCartQty,
  useCart,
} from '../utils/cartStore.js';
import { customerApi } from '../api/client.js';
import { deliveryFields, matchesQuote, quoteError, quoteRequest } from '../api/checkout.js';
import { INDIAN_STATES, findMatchingState, getCitiesForState } from '../data/indiaLocations.js';
import './checkout-page.css';

const CartMascot3D = lazy(() => import('../components/CartMascot3D.jsx'));

export default function CheckoutPage() {
  const store = useStoreSettings();
  const { user, error } = useCustomer();
  useEffect(() => {
    if (user === null) window.location.replace(checkoutLogin);
  }, [user]);
  if (error) return <main className="acc-main" role="alert">{error} <a href="/checkout">Retry</a></main>;
  if (!user) return <main className="acc-main" role="status">Checking your session…</main>;
  const number = new URLSearchParams(window.location.search).get('order');
  if (number && /^TB-\d{8}-[A-Z0-9]{6}$/.test(number)) return <OrderConfirmation number={number} />;
  return <CustomerCheckout key={user.id} user={user} store={store} />;
}

function CustomerCheckout({ user, store }) {
  const { busy, cartError, ready, items, subtotal, coupon, discount, payable, savings, suggested, status, blocked } = useCart(true);

  const storageKey = 'tb-pending-order-' + user.id;
  const [pending, setPending] = useState(() => {
    try { return pendingRequest(sessionStorage.getItem(storageKey)); }
    catch { return null; }
  });
  const [resumeOrder, setResumeOrder] = useState(false);
  const [order, setOrder] = useState(null);
  const [options, setOptions] = useState(null);
  const [optionsFailed, setOptionsFailed] = useState(false);
  const [method, setMethod] = useState('');
  const [paymentWarning, setPaymentWarning] = useState(false);
  const [codConfirmData, setCodConfirmData] = useState(null);
  const [checking, setChecking] = useState(false);
  const [sessionError, setSessionError] = useState('');
  const [form, setForm] = useState({
    fullName: user.name || '', email: user.email || '', phone: user.phone?.replace(/^\+91/, '') || '',
    ...deliveryFields(),
  });
  const [errors, setErrors] = useState({});
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState('');
  const [editingAddress, setEditingAddress] = useState(false);
  const [sameBilling, setSameBilling] = useState(true);
  const [billing, setBilling] = useState({ name: '', phone: '', address: '', line2: '', city: '', state: '', pincode: '' });
  const [addressError, setAddressError] = useState('');
  const [retryOptions, setRetryOptions] = useState(0);
  const edited = useRef(false);
  const lock = useRef(false);
  const priceChange = items.some(item => item.priceChanged);
  const grandTotal = payable;
  const totalPaise = Math.round(payable * 100);

  useEffect(() => {
    document.title = 'Checkout — Biome Balance · Third Biome';
    window.scrollTo(0, 0);
    const controller = new AbortController();
    customerApi().request('addresses', { signal: controller.signal }).then(({ body }) => {
      if (controller.signal.aborted) return;
      setAddresses(body.addresses);
      const preferred = body.addresses.find(a => a.is_default);
      if (preferred && !edited.current) selectAddress(preferred);
    }).catch(error => {
      if (controller.signal.aborted) return;
      if ([401, 419].includes(error.status)) window.location.replace(checkoutLogin);
      else setAddressError('Saved addresses could not load. Enter your address below.');
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setOptions(null);
    setOptionsFailed(false);
    customerApi().request('checkout/payment-options', { signal: controller.signal })
      .then(({ body }) => { if (!controller.signal.aborted) setOptions(body.data); })
      .catch(() => { if (!controller.signal.aborted) setOptionsFailed(true); });
    return () => controller.abort();
  }, [retryOptions]);

  const permitted = allowedMethod(options, method, totalPaise);

  function selectAddress(address) {
    edited.current = true;
    setAddressId(address ? String(address.id) : '');
    setForm(current => ({ ...current, ...deliveryFields(address) }));
    setErrors({});
    setSessionError('');
  }

  function updateField(key, value) {
    if (!['fullName', 'email', 'phone'].includes(key)) edited.current = true;
    setSessionError('');
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: '' }));
  }

  async function placeOrder(data) {
    if (lock.current || (!pending && (!permitted || blocked || priceChange || coupon?.rejection || !items.length))) return;
    lock.current = true;
    setChecking(true);
    setSessionError('');
    let request = pending;
    try {
      const redirect = await checkoutDestination(user.id);
      if (redirect) return window.location.replace(redirect);
      if (!request) {
        const { body } = await customerApi().request('checkout/quotes', {
          method: 'POST', data, signal: AbortSignal.timeout(15000),
        });
        const quote = body.data;
        if (!matchesQuote(quote, items, coupon, subtotal)) {
          setSessionError('Your cart changed. Review the updated items and total before placing your order.');
          await refreshCart();
          return;
        }
        request = orderRequest(quote.id, method);
        try {
          sessionStorage.setItem(storageKey, JSON.stringify(request));
        } catch {
          setSessionError('Allow browser storage to place your order safely.');
          return;
        }
      }
      const saved = await submitOrder(request);
      setResumeOrder(Boolean(pending));
      setOrder(saved);
      setPending(null);
      try {
        sessionStorage.removeItem(storageKey);
        history.replaceState(history.state, '', '/checkout?order=' + encodeURIComponent(saved.order_number));
      } catch { /* Keep the server confirmation visible even if storage is unavailable. */ }
      refreshCart();
    } catch (error) {
      if ([401, 419].includes(error.status)) return window.location.replace(checkoutLogin);
      if (request && [404, 409, 422].includes(error.status)) {
        try { sessionStorage.removeItem(storageKey); } catch { /* storage unavailable */ }
        setPending(null);
        setSessionError(orderMessage(error.reason));
        if (error.reason?.startsWith('cod_')) setRetryOptions(n => n + 1);
        await refreshCart();
      } else if (request) {
        setPending(request);
        setSessionError(error.status === 429 ? 'Please wait a minute before retrying.' : '');
      } else {
        setSessionError(quoteError(error));
        if ([404, 409, 422].includes(error.status)) await refreshCart();
      }
    } finally {
      lock.current = false;
      setChecking(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (lock.current || blocked || priceChange || coupon?.rejection || !items.length) return;
    if (!permitted) {
      setPaymentWarning(true);
      return;
    }
    setPaymentWarning(false);
    const data = quoteRequest(form, null, coupon?.discount_paise ?? 0);
    const next = {};
    if (!data.contact.name) next.fullName = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact.email)) next.email = 'Enter a valid email.';
    if (!data.contact.phone) next.phone = 'Enter a valid Indian mobile number.';
    if (!data.delivery_address.phone) next.recipientPhone = 'Enter a valid delivery mobile number.';
    if (!form.address.trim()) next.address = 'Enter your street address.';
    if (!form.city.trim()) next.city = 'Enter your city.';
    if (!form.state.trim()) next.state = 'Enter your state.';
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) next.pincode = 'Enter a valid PIN code.';
    if (!sameBilling) {
      if (billing.phone.trim() && !signupPhone(billing.phone)) next.billingPhone = 'Enter a valid billing mobile number.';
      if (!billing.address.trim()) next.billingAddress = 'Enter your billing street address.';
      if (!billing.city.trim()) next.billingCity = 'Enter your billing city.';
      if (!billing.state.trim()) next.billingState = 'Enter your billing state.';
      if (!/^[1-9]\d{5}$/.test(billing.pincode.trim())) next.billingPincode = 'Enter a valid billing PIN code.';
    }
    setErrors(next);
    if (Object.keys(next).length) {
      setSessionError(next.billingPhone || 'Please check the highlighted contact and delivery fields.');
      return;
    }
    if (!sameBilling) {
      data.billing_address = {
        recipient_name: billing.name.trim() || data.contact.name,
        phone: signupPhone(billing.phone) || data.contact.phone,
        address_line_1: billing.address.trim(),
        address_line_2: billing.line2.trim() || null,
        city: billing.city.trim(),
        state: billing.state.trim(),
        postal_code: billing.pincode.trim(),
      };
    }
    edited.current = true;
    if (method === 'cod') {
      setCodConfirmData(data);
      return;
    }
    await placeOrder(data);
  }

  if (order) return <OrderConfirmation number={order.order_number} initial={order} resume={resumeOrder} />;
  if (pending) return (
    <div className="checkout-page">
      <Header shopPage />
      <main className="co-main co-shell">
        <section className="co-confirmation">
          <h1>Order status uncertain</h1>
          <p>We couldn’t confirm your {pending.payment_method === 'cod' ? 'cash on delivery' : 'PayU'} order.
            Retry the same request to retrieve the order or place it if the first attempt didn’t go through.</p>
          {sessionError && <p role="alert">{sessionError}</p>}
          <button type="button" disabled={checking} className="co-confirm-btn" onClick={() => placeOrder()}>
            {checking ? 'Checking…' : 'Retry same order'}
          </button>
          <a className="co-confirm-link" href="/account">Go to your account</a>
        </section>
      </main>
    </div>
  );

  return (
    <div className="checkout-page">
      <Header shopPage />
      <main className={`co-main co-shell${items.length > 0 ? ' is-split' : ''}`}>
        {!ready ? (
          <section className="co-empty-box" role="status">
            {busy ? 'Loading cart…' : cartError}
            {!busy && <button type="button" onClick={refreshCart}>Refresh cart</button>}
          </section>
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
                disabled={busy || !suggested} onClick={() => addToCart(suggested.bottles, 1)}
              >
                {suggested ? 'Add ' + suggested.title + ' · ' + formatINR(suggested.price) : status === 'loading' ? 'Loading…' : 'Unavailable'}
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
                  <fieldset className="co-fields co-checkout-fields" disabled={checking}>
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

                    {addressError && <p className="co-error-text">{addressError}</p>}
                    {addresses.length > 0 && (
                      <>
                        <div className="co-address-divider" aria-hidden="true" />
                        <fieldset className="co-address-picker">
                        <legend>Delivery address</legend>
                        <div className="co-address-options">
                          {addresses.map(a => (
                            <label className="co-address-choice" key={a.id}>
                              <input type="radio" name="delivery-source" value={a.id}
                                checked={addressId === String(a.id)} onChange={() => { setEditingAddress(false); selectAddress(a); }} />
                              <span>
                                <strong>{a.label || a.recipient_name}</strong>
                                {a.is_default && <small>Default</small>}
                                <span className="co-address-preview">
                                  {[a.address_line_1, a.city, a.postal_code].filter(Boolean).join(', ')}
                                </span>
                              </span>
                            </label>
                          ))}
                          <label className="co-address-choice co-address-new">
                            <input type="radio" name="delivery-source" value="" checked={!addressId}
                              onChange={() => { setEditingAddress(true); selectAddress(null); }} />
                            <strong>+ New address</strong>
                          </label>
                        </div>
                        <p>{addressId
                          ? (editingAddress ? 'Edit the details below for this order. Your saved address stays the same.' : 'Using your saved address. Click Edit below to adjust it for this order.')
                          : (editingAddress ? 'Enter the delivery details below for this order.' : 'New delivery details saved for this order. Click Edit to make changes.')}</p>
                        </fieldset>
                      </>
                    )}
                    {(() => {
                      const isLocked = addresses.length > 0 && !editingAddress && !(errors.recipientPhone || errors.address || errors.city || errors.state || errors.pincode);
                      return (
                        <>
                    <div className="co-field">
                      <label htmlFor="co-recipient">Deliver to</label>
                      <input id="co-recipient" value={form.recipient} placeholder={form.fullName || 'Same as full name'}
                        readOnly={isLocked}
                        onChange={e => updateField('recipient', e.target.value)} />
                    </div>
                    <div className="co-field">
                      <label htmlFor="co-recipient-phone">Delivery phone</label>
                      <input id="co-recipient-phone" type="tel" value={form.recipientPhone} placeholder={form.phone || 'Same as mobile number'}
                        readOnly={isLocked}
                        onChange={e => updateField('recipientPhone', e.target.value)} />
                      {errors.recipientPhone && <span className="co-error-text">{errors.recipientPhone}</span>}
                    </div>
                    <div className="co-field is-full">
                      <label htmlFor="co-address">Street Address</label>
                      <input
                        id="co-address"
                        type="text"
                        placeholder="House / Flat no., Building, Street"
                        value={form.address}
                        readOnly={isLocked}
                        className={errors.address ? 'is-error' : ''}
                        onChange={(e) => updateField('address', e.target.value)}
                      />
                      {errors.address && <span className="co-error-text">{errors.address}</span>}
                    </div>

                    <div className="co-field">
                      <label htmlFor="co-line2">Apartment / Area (Optional)</label>
                      <input id="co-line2" value={form.line2} readOnly={isLocked} onChange={e => updateField('line2', e.target.value)} />
                    </div>
                    <div className="co-field">
                      <label htmlFor="co-landmark">Landmark (Optional)</label>
                      <input
                        id="co-landmark"
                        type="text"
                        placeholder="Near Indiranagar Metro"
                        value={form.landmark}
                        readOnly={isLocked}
                        onChange={(e) => updateField('landmark', e.target.value)}
                      />
                    </div>

                    <div className="co-fields-3 is-full">
                      <div className="co-field">
                        <label htmlFor="co-city">City</label>
                        <select
                          id="co-city"
                          value={form.city}
                          disabled={isLocked}
                          className={errors.city ? 'is-error' : ''}
                          onChange={(e) => updateField('city', e.target.value)}
                        >
                          <option value="">
                            {form.state ? 'Select city' : 'Select state first'}
                          </option>
                          {getCitiesForState(form.state, form.city).map((city) => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                        {errors.city && <span className="co-error-text">{errors.city}</span>}
                      </div>

                      <div className="co-field">
                        <label htmlFor="co-state">State</label>
                        <select
                          id="co-state"
                          autoComplete="address-level1"
                          value={findMatchingState(form.state)}
                          disabled={isLocked}
                          className={errors.state ? 'is-error' : ''}
                          onChange={(e) => {
                            const nextState = e.target.value;
                            const nextCities = getCitiesForState(nextState);
                            setSessionError('');
                            edited.current = true;
                            setForm((prev) => ({
                              ...prev,
                              state: nextState,
                              city: nextCities.includes(prev.city) ? prev.city : '',
                            }));
                            setErrors((prev) => ({ ...prev, state: '', city: '' }));
                          }}
                        >
                          <option value="">Select state</option>
                          {form.state && !INDIAN_STATES.includes(findMatchingState(form.state)) && (
                            <option value={form.state}>{form.state}</option>
                          )}
                          {INDIAN_STATES.map((stateName) => (
                            <option key={stateName} value={stateName}>{stateName}</option>
                          ))}
                        </select>
                        {errors.state && <span className="co-error-text">{errors.state}</span>}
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
                          readOnly={isLocked}
                          className={errors.pincode ? 'is-error' : ''}
                          onChange={(e) => updateField('pincode', e.target.value)}
                        />
                        {errors.pincode && <span className="co-error-text">{errors.pincode}</span>}
                      </div>
                    </div>

                    {addresses.length > 0 && (
                      <div className="co-address-actions">
                        {isLocked ? (
                          <button type="button" className="co-address-edit-btn" onClick={() => setEditingAddress(true)}>
                            Edit
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="co-address-save-btn"
                              onClick={() => {
                                const next = {};
                                if (form.recipientPhone.trim() && !signupPhone(form.recipientPhone)) {
                                  next.recipientPhone = 'Enter 10 digits starting with 6–9.';
                                }
                                if (!form.address.trim()) next.address = 'Please enter your street address.';
                                if (!form.city.trim()) next.city = 'Please enter your city.';
                                if (!form.state.trim()) next.state = 'Please enter your state or union territory.';
                                if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) next.pincode = 'Enter a valid 6-digit PIN code.';
                                if (Object.keys(next).length) {
                                  setErrors(prev => ({ ...prev, ...next }));
                                  return;
                                }
                                setEditingAddress(false);
                              }}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="co-address-edit-btn"
                              onClick={() => {
                                const target = addressId
                                  ? addresses.find(a => String(a.id) === addressId)
                                  : (addresses.find(a => a.is_default) || addresses[0]);
                                if (target) selectAddress(target);
                                setEditingAddress(false);
                              }}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    )}
                    <label className="co-billing-check">
                      <input
                        type="checkbox"
                        checked={sameBilling}
                        onChange={(e) => setSameBilling(e.target.checked)}
                      />
                      <span>Use shipping address as billing address</span>
                    </label>
                    {!sameBilling && (
                      <div className="co-billing-fields">
                        <div className="co-field">
                          <label htmlFor="co-bill-name">Billing name</label>
                          <input
                            id="co-bill-name"
                            value={billing.name}
                            placeholder={form.fullName || 'Full name'}
                            onChange={(e) => setBilling((p) => ({ ...p, name: e.target.value }))}
                          />
                        </div>
                        <div className="co-field">
                          <label htmlFor="co-bill-phone">Billing phone</label>
                          <input
                            id="co-bill-phone"
                            type="tel"
                            value={billing.phone}
                            placeholder={form.phone || 'Mobile number'}
                            onChange={(e) => setBilling((p) => ({ ...p, phone: e.target.value }))}
                          />
                        </div>
                        <div className="co-field is-full">
                          <label htmlFor="co-bill-address">Billing street address</label>
                          <input
                            id="co-bill-address"
                            value={billing.address}
                            placeholder="House / Flat no., Building, Street"
                            className={errors.billingAddress ? 'is-error' : ''}
                            onChange={(e) => {
                              setBilling((p) => ({ ...p, address: e.target.value }));
                              if (errors.billingAddress) setErrors((p) => ({ ...p, billingAddress: '' }));
                            }}
                          />
                          {errors.billingAddress && <span className="co-error-text">{errors.billingAddress}</span>}
                        </div>
                        <div className="co-field is-full">
                          <label htmlFor="co-bill-line2">Apartment / Area (Optional)</label>
                          <input
                            id="co-bill-line2"
                            value={billing.line2}
                            onChange={(e) => setBilling((p) => ({ ...p, line2: e.target.value }))}
                          />
                        </div>
                        <div className="co-fields-3 is-full">
                          <div className="co-field">
                            <label htmlFor="co-bill-city">City</label>
                            <select
                              id="co-bill-city"
                              value={billing.city}
                              className={errors.billingCity ? 'is-error' : ''}
                              onChange={(e) => {
                                setBilling((p) => ({ ...p, city: e.target.value }));
                                if (errors.billingCity) setErrors((p) => ({ ...p, billingCity: '' }));
                              }}
                            >
                              <option value="">
                                {billing.state ? 'Select city' : 'Select state first'}
                              </option>
                              {getCitiesForState(billing.state, billing.city).map((city) => (
                                <option key={city} value={city}>{city}</option>
                              ))}
                            </select>
                            {errors.billingCity && <span className="co-error-text">{errors.billingCity}</span>}
                          </div>
                          <div className="co-field">
                            <label htmlFor="co-bill-state">State</label>
                            <select
                              id="co-bill-state"
                              value={findMatchingState(billing.state)}
                              className={errors.billingState ? 'is-error' : ''}
                              onChange={(e) => {
                                const nextState = e.target.value;
                                const nextCities = getCitiesForState(nextState);
                                setBilling((p) => ({
                                  ...p,
                                  state: nextState,
                                  city: nextCities.includes(p.city) ? p.city : '',
                                }));
                                if (errors.billingState || errors.billingCity) {
                                  setErrors((p) => ({ ...p, billingState: '', billingCity: '' }));
                                }
                              }}
                            >
                              <option value="">Select state</option>
                              {billing.state && !INDIAN_STATES.includes(findMatchingState(billing.state)) && (
                                <option value={billing.state}>{billing.state}</option>
                              )}
                              {INDIAN_STATES.map((stateName) => (
                                <option key={stateName} value={stateName}>{stateName}</option>
                              ))}
                            </select>
                            {errors.billingState && <span className="co-error-text">{errors.billingState}</span>}
                          </div>
                          <div className="co-field">
                            <label htmlFor="co-bill-pin">PIN Code</label>
                            <input
                              id="co-bill-pin"
                              inputMode="numeric"
                              maxLength={6}
                              value={billing.pincode}
                              className={errors.billingPincode ? 'is-error' : ''}
                              onChange={(e) => {
                                setBilling((p) => ({ ...p, pincode: e.target.value }));
                                if (errors.billingPincode) setErrors((p) => ({ ...p, billingPincode: '' }));
                              }}
                            />
                            {errors.billingPincode && <span className="co-error-text">{errors.billingPincode}</span>}
                          </div>
                        </div>
                      </div>
                    )}
                        </>
                      );
                    })()}
                  </fieldset>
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
                    <span className="co-option-sub">Standard delivery{store.shipping?.estimated_window && ' · ' + store.shipping.estimated_window}</span>
                    {store.shipping?.processing_window && <span className="co-option-sub">Processing · {store.shipping.processing_window}</span>}
                    {store.checkout?.checkout_instructions && <span className="co-option-sub">{store.checkout.checkout_instructions}</span>}
                    <span className="co-option-sub">{store.shipping?.delivery_note || 'Free Shipping · No additional charges'}</span>
                  </div>
                </section>

              </div>

              <aside className="co-summary-col" aria-label="Order summary">
                <div className="co-summary-card">
                  <div className="co-card-head">
                    <h2>Order Summary</h2>
                    <span className="co-step-num">
                      {items.reduce((s, i) => s + i.qty, 0)} ITEMS
                    </span>
                  </div>

                  <div className="co-summary-items">
                    {items.map((item) => (
                      <div className="co-summary-item" key={item.id}>
                        <div className="co-summary-thumb">
                          <img src={item.image} onError={imageFallback} alt={item.title} />
                        </div>
                        <div className="co-summary-info">
                          <strong>{item.title}</strong>{item.priceChanged && <button className="co-review-price" type="button" disabled={busy || checking || !item.available}
                            onClick={() => updateCartQty(item.id, 0)}>Accept new price · {formatINR(item.price)} each</button>}
                          <small>{item.capsules}</small>
                          <div className="co-summary-qty">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              disabled={checking || busy} onClick={() => updateCartQty(item.id, -1)}
                            >
                              −
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={checking || busy || !item.available} onClick={() => updateCartQty(item.id, 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="co-summary-price">
                          <strong>{item.available ? formatINR(item.price * item.qty) : status === 'loading' ? 'Loading…' : 'Unavailable'}</strong>
                          {item.original && <del>{formatINR(item.original * item.qty)}</del>}
                        </div>
                      </div>
                    ))}
                  </div>

                  <fieldset className="co-checkout-fields" disabled={checking}><CartCoupon key={coupon?.code} /></fieldset>
                  <div className="co-totals">
                    <div className="co-total-row">
                      <span>Subtotal</span>
                      <strong>{formatINR(subtotal)}</strong>
                    </div>
                    {savings > 0 && (
                      <div className="co-total-row is-discount">
                        <span>Bundle savings included</span>
                        <strong>{formatINR(savings)}</strong>
                      </div>
                    )}
                    {discount > 0 && (
                      <div className="co-total-row is-discount">
                        <span>Coupon ({coupon.code})</span>
                        <strong>−{formatINR(discount)}</strong>
                      </div>
                    )}
                    <div className="co-total-row">
                      <span>Shipping</span>
                      <strong>FREE</strong>
                    </div>
                    <div className="co-total-row is-grand">
                      <span>Total</span>
                      <strong>{formatINR(grandTotal)}</strong>
                    </div>
                  </div>

                  {cartError && <p role="alert">{cartError}</p>}
                  {blocked && <p role="status">{busy ? 'Updating cart…' : 'Check unavailable packs in your cart before continuing.'}</p>}
                  {sessionError && <p role="alert">{sessionError}</p>}
                  {priceChange && <p role="status">Review and accept the updated prices above.</p>}
                  {coupon?.rejection && <p role="status">Remove the unavailable coupon before continuing.</p>}
                  <h3 className="co-method-heading">Payment method</h3>
                  <div className={`co-method-cards${paymentWarning && !permitted ? ' is-warning' : ''}`} role="group" aria-label="Payment method">
                    {[
                      {
                        value: 'payu',
                        title: 'PayU Online',
                        subtitle: 'UPI, Cards, NetBanking & Wallets',
                        icon: (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2.5" y="5" width="19" height="14" rx="3" />
                            <path d="M2.5 10h19" />
                            <path d="M6.5 15h4" />
                          </svg>
                        ),
                      },
                      {
                        value: 'cod',
                        title: 'Cash on Delivery',
                        subtitle: 'Pay by cash or UPI QR at doorstep',
                        icon: (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
                            <circle cx="12" cy="12" r="2.6" />
                            <path d="M6 9.5v5M18 9.5v5" />
                          </svg>
                        ),
                      },
                    ].map(({ value, title, subtitle, icon }) => {
                      const isSelected = permitted && method === value;
                      const isDisabled = checking || !allowedMethod(options, value, totalPaise);
                      return (
                        <button
                          key={value}
                          type="button"
                          disabled={isDisabled}
                          aria-pressed={isSelected}
                          className={`co-method-card${isSelected ? ' is-active' : ''}`}
                          onClick={() => { setMethod(value); setPaymentWarning(false); setSessionError(''); }}
                        >
                          <span className={`co-method-icon${value === 'cod' ? ' is-cod' : ''}`} aria-hidden="true">
                            {icon}
                          </span>
                          <span className="co-method-copy">
                            <strong>{title}</strong>
                            <small>{subtitle}</small>
                          </span>
                          <span className="co-method-radio" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                  {paymentWarning && !permitted && (
                    <p className="co-method-warning" role="alert">
                      Please select a payment method to place your order.
                    </p>
                  )}
                  <p className="co-trust-note">{optionsFailed ? 'Could not load payment methods.'
                    : !options ? 'Checking payment methods…'
                    : !permitted ? 'Choose an available payment method.'
                    : method === 'payu' ? 'PayU test checkout only. Use sandbox payment details.'
                    : store.cod_notice || 'Payment is due on delivery.'}</p>
                  {options && !options.payu_sandbox && <p className="co-trust-note">Online payment is currently unavailable.</p>}
                  {options && !allowedMethod(options, 'cod', totalPaise) && <p className="co-trust-note">Cash on delivery is unavailable for this order.</p>}
                  {optionsFailed && <button type="button" className="co-review-price" onClick={() => setRetryOptions(n => n + 1)}>Reload payment methods</button>}
                  <button disabled={blocked || checking || priceChange || !!coupon?.rejection} type="submit" className="co-submit-btn">
                    <span>{checking ? 'Checking your order…' : 'Place Order · ' + formatINR(grandTotal)}</span>
                    <span className="co-submit-arrow" aria-hidden="true"><ArrowUpRightIcon /></span>
                  </button>
                  <p className="co-trust-note">
                    One-time order · No subscription
                  </p>
                </div>
              </aside>
            </form>
        )}
      </main>

      {codConfirmData && (
        <div
          className="co-cod-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !checking) setCodConfirmData(null);
          }}
        >
          <div className="co-cod-modal" role="dialog" aria-modal="true" aria-labelledby="co-cod-modal-title">
            <span className="co-cod-modal-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
                <circle cx="12" cy="12" r="2.6" />
                <path d="M6 9.5v5M18 9.5v5" />
              </svg>
            </span>
            <h3 id="co-cod-modal-title">Confirm Cash on Delivery?</h3>
            <p className="co-cod-modal-desc">
              You’ll pay <strong>{formatINR(grandTotal)}</strong> via cash or UPI QR when your order arrives at{' '}
              <strong>{[form.address, form.city, form.pincode].filter(Boolean).join(', ')}</strong>.
            </p>
            <div className="co-cod-modal-actions">
              <button
                type="button"
                className="co-address-edit-btn"
                disabled={checking}
                onClick={() => setCodConfirmData(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="co-address-save-btn"
                disabled={checking}
                onClick={async () => {
                  const payload = codConfirmData;
                  setCodConfirmData(null);
                  await placeOrder(payload);
                }}
              >
                Confirm &amp; Place Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
