import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUpRightIcon } from './ArrowIcon.jsx';
import {
  CART_PACKS,
  STORE_URL,
  addToCart,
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
  const { items, isOpen, totalItems, subtotal, savings } = useCart();
  const [jumpTrigger, setJumpTrigger] = useState(0);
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
              <h2 id="tb-cart-title">Biome Balance</h2>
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
          {items.length === 0 ? (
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
                  onClick={() => addToCart(3, 1)}
                >
                  Add 3-month bundle · {formatINR(2878)} (Save 20%)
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
              <article className="tb-cart-item" key={item.bottles}>
                <div className="tb-cart-item-main">
                  <div className="tb-cart-thumb">
                    <img src="/shop/product.jpeg" alt={`Biome Balance ${item.title}`} />
                  </div>
                  <div className="tb-cart-item-info">
                    <div className="tb-cart-item-top">
                      <h3>{item.title}</h3>
                      <button
                        type="button"
                        className="tb-cart-remove"
                        onClick={() => removeFromCart(item.bottles)}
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
                  {CART_PACKS.map((pack) => (
                    <button
                      key={pack.bottles}
                      type="button"
                      className={pack.bottles === item.bottles ? 'is-selected' : ''}
                      onClick={() => switchCartPack(item.bottles, pack.bottles)}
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
                      onClick={() => updateCartQty(item.bottles, -1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.bottles, 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <div className="tb-cart-line-price">
                    {item.original && <del>{formatINR(item.original * item.qty)}</del>}
                    <strong>{formatINR(item.price * item.qty)}</strong>
                  </div>
                </div>
              </article>
              ))}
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
            <div className="tb-cart-summary-row is-total">
              <span>Estimated total</span>
              <strong>{formatINR(subtotal)}</strong>
            </div>
            <a className="tb-cart-checkout" href="/checkout" onClick={closeCartDrawer}>
              <span>Proceed to Checkout</span>
              <span className="tb-cart-checkout-arrow" aria-hidden="true">
                <ArrowUpRightIcon />
              </span>
            </a>
            <p className="tb-cart-note">One-time order · No recurring subscription</p>
          </div>
        )}
      </aside>
    </div>
  );
}
