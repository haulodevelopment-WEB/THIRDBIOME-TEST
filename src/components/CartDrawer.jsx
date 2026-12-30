import CartCoupon from './CartCoupon.jsx';
import { checkoutDestination, checkoutLogin } from '../api/auth.js';
import { imageFallback } from '../api/catalogue.js';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUpRightIcon } from './ArrowIcon.jsx';
import {
  clearCart, refreshCart, addToCart,
  closeCartDrawer,
  formatINR,
  removeFromCart,
  switchCartPack,
  updateCartQty,
  useCart,
} from '../utils/cartStore.js';
import './cart-drawer.css';

const CartMascot3D = lazy(() => import('./CartMascot3D.jsx'));

export default function CartDrawer() {
  const { busy, cartError, ready, items, isOpen, totalItems, payable, discount, coupon, savings, suggested, status, blocked, packs, product } = useCart();
  const [jumpTrigger, setJumpTrigger] = useState(0);
  const [checking, setChecking] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  async function proceed(event) {
    event.preventDefault();
    if (checking || blocked) return;
    setChecking(true);
    setCheckoutError('');
    try {
      const target = await checkoutDestination();
      window.location.assign(target === checkoutLogin ? target + '#cart-signin' : target);
    } catch {
      setCheckoutError('Could not check your session. Please try again.');
    } finally {
      setChecking(false);
    }
  }

  const prevTotalRef = useRef(totalItems);

  useEffect(() => {
    if (totalItems > prevTotalRef.current) {
      setJumpTrigger((n) => n + 1);
    }
    prevTotalRef.current = totalItems;
  }, [totalItems]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeCartDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <div
      className={`tb-cart-root${isOpen ? ' is-open' : ''}`}
      aria-hidden={!isOpen}
    >
      <div className="tb-cart-backdrop" onClick={closeCartDrawer} />
      <aside
        className="tb-cart-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tb-cart-title"
      >
        <div className="tb-cart-header">
          <div>
            <p className="tb-cart-kicker">YOUR CART</p>
            <div className="tb-cart-title-row">
              <h2 id="tb-cart-title">{product?.name || 'Biome Balance'}</h2>
              <span className="tb-cart-count-pill">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="tb-cart-close"
            onClick={closeCartDrawer}
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        <div className="tb-cart-body">
          {cartError && <p role="alert">{cartError} <button type="button" disabled={busy} onClick={refreshCart}>Refresh cart</button></p>}
          {!ready ? (busy && <p role="status">Loading cart…</p>) : items.length === 0 ? (
            <div className="tb-cart-empty">
              <div className="tb-cart-empty-mascot">
                <Suspense fallback={null}>
                  {isOpen && <CartMascot3D mood="sad" isOpen={isOpen} />}
                </Suspense>
              </div>
              <h3>Your cart is empty</h3>
              <p>
                Tabby is waiting! Start your daily precision postbiotic routine with Biome Balance GTB™ 500 mg.
              </p>
              <div className="tb-cart-empty-actions">
                <button
                  type="button"
                  className="tb-cart-quick-add"
                  disabled={busy || !suggested} onClick={() => addToCart(suggested.bottles, 1)}
                >
                  {suggested ? 'Add ' + suggested.title + ' · ' + formatINR(suggested.price) : status === 'loading' ? 'Loading…' : 'Unavailable'}
                </button>
                <a
                  className="tb-cart-browse-link"
                  href="/products/biome-balance"
                  onClick={closeCartDrawer}
                >
                  Explore Biome Balance <ArrowUpRightIcon />
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="tb-cart-mascot-stage">
                <div className="tb-cart-stage-canvas">
                  <Suspense fallback={null}>
                    {isOpen && (
                      <CartMascot3D
                        mood="happy"
                        jumpTrigger={jumpTrigger}
                        isOpen={isOpen}
                      />
                    )}
                  </Suspense>
                </div>
                <div className="tb-cart-stage-copy">
                  <span className="tb-cart-stage-tag">TABBY APPROVED</span>
                  <strong>Yay! Your gut reset is ready.</strong>
                </div>
              </div>
              {items.map((item) => (
              <article className="tb-cart-item" key={item.id}>
                <div className="tb-cart-item-main">
                  <div className="tb-cart-thumb">
                    <img src={item.image} onError={imageFallback} alt={`Biome Balance ${item.title}`} />
                  </div>
                  <div className="tb-cart-item-info">
                    <div className="tb-cart-item-top">
                      <h3>{item.title}</h3>{item.priceChanged && <small>Price updated</small>}
                      <button
                        type="button"
                        className="tb-cart-remove"
                        disabled={busy} onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.title}`}
                      >
                        Remove
                      </button>
                    </div>
                    <p className="tb-cart-item-sub">{item.capsules} · GTB™ 500 mg</p>
                    <div className="tb-cart-offers">
                      {item.offers.map((offer) => (
                        <span key={offer}>{offer}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="tb-cart-pack-switch" role="group" aria-label="Switch pack size">
                  {packs.map((pack) => (
                    <button
                      key={pack.bottles}
                      type="button"
                      className={pack.id === item.id ? 'is-selected' : ''}
                      disabled={busy || !pack.available} onClick={() => switchCartPack(item.id, pack.id)}
                    >
                      <span>{pack.shortLabel}</span>
                      {pack.badge && <small>{pack.badge}</small>}
                    </button>
                  ))}
                </div>

                <div className="tb-cart-item-bottom">
                  <div className="tb-cart-qty" aria-label={`Quantity for ${item.title}`}>
                    <button
                      type="button"
                      disabled={busy} onClick={() => updateCartQty(item.id, -1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      disabled={busy || !item.available} onClick={() => updateCartQty(item.id, 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <div className="tb-cart-line-price">
                    {item.original && <del>{formatINR(item.original * item.qty)}</del>}
                    <strong>{item.available ? formatINR(item.price * item.qty) : status === 'loading' ? 'Loading…' : 'Unavailable'}</strong>
                  </div>
                </div>
              </article>
              ))}
              <CartCoupon key={coupon?.code} />
              {items.length > 1 && <button type="button" className="tb-cart-remove tb-cart-clear" disabled={busy} onClick={clearCart}>Clear cart</button>}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="tb-cart-footer">
            <div className="tb-cart-summary-row">
              <span>Shipping</span>
              <strong>FREE</strong>
            </div>
            {savings > 0 && (
              <div className="tb-cart-summary-row is-savings">
                <span>Bundle savings</span>
                <strong>−{formatINR(savings)}</strong>
              </div>
            )}
            {discount > 0 && (
              <div className="tb-cart-summary-row is-savings">
                <span>Coupon discount</span>
                <strong>−{formatINR(discount)}</strong>
              </div>
            )}
            <div className="tb-cart-summary-row is-total">
              <span>Estimated total</span>
              <strong>{formatINR(payable)}</strong>
            </div>
             {blocked ? <p role="status">{busy ? 'Updating cart…' : 'Unavailable packs excluded. Change or remove them before checkout.'}</p> : <a className="tb-cart-checkout"  href="/checkout" onClick={proceed} aria-busy={checking}>
              <span>{checking ? 'Checking session…' : 'Proceed to Checkout'}</span>
              <span className="tb-cart-checkout-arrow" aria-hidden="true">
                <ArrowUpRightIcon />
              </span>
            </a>}
            {checkoutError && <p role="alert">{checkoutError}</p>}
            <p className="tb-cart-note">One-time order · No recurring subscription</p>
          </div>
        )}
      </aside>
    </div>
  );
}
