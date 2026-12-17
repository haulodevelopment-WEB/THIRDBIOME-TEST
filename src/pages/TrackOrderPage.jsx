import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import {
  findOrderByQuery,
  getCurrentUser,
  signOutUser,
} from '../utils/accountStore.js';
import './account-pages.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

export default function TrackOrderPage() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [query, setQuery] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    document.title = 'Track Your Order | Third Biome';
  }, []);

  const handleLookup = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setNotFound(false);
      setActiveOrder(null);
      return;
    }
    const match = findOrderByQuery(query);
    if (!match) {
      setNotFound(true);
      setActiveOrder(null);
      return;
    }
    setNotFound(false);
    setActiveOrder(match);
  };

  return (
    <div className="acc-page" id="track-top">
      <Header />

      <main className="acc-main">
        <section className="trk-hero">
          <div className="acc-shell">
            <div className="trk-hero-copy">
              <span className="acc-eyebrow">Order Tracking &amp; Account</span>
              <h1>Track your Biome Balance delivery.</h1>
              <p>
                Enter your Order ID, email address, or phone number below to view real-time
                dispatch status and delivery estimates.
              </p>
            </div>
          </div>
        </section>

        <section className="acc-shell" style={{ paddingBottom: 48 }}>
          <div className="trk-account-bar">
            {user ? (
              <>
                <div>
                  <strong>Signed in as {user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <div className="trk-account-actions">
                  <button
                    type="button"
                    className="acc-btn-ghost"
                    onClick={() => {
                      signOutUser();
                      setUser(null);
                    }}
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <strong>Have a Third Biome account?</strong>
                  <span>Sign in to view saved addresses and manage your 30-day protocol.</span>
                </div>
                <div className="trk-account-actions">
                  <a href="/sign-in" className="acc-btn-primary">
                    Sign In
                  </a>
                  <a href="/sign-up" className="acc-btn-ghost">
                    Create Account
                  </a>
                </div>
              </>
            )}
          </div>

          <div className="trk-search-card">
            <form className="trk-search-form" onSubmit={handleLookup}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Order ID, email, or phone..."
                aria-label="Order ID, email, or phone number"
              />
              <button type="submit" className="acc-btn-primary">
                Track Order →
              </button>
            </form>
          </div>

          {notFound && (
            <div className="acc-error" style={{ marginBottom: 24 }}>
              No order matched &ldquo;{query}&rdquo;. Please check your Order ID, email, or phone
              number, or <a href="/contact">contact our support team</a>.
            </div>
          )}

          {activeOrder && (
            <div className="trk-result-grid">
              <div className="acc-card">
                <span className="trk-status-pill">{activeOrder.statusLabel}</span>
                <div className="trk-order-head">
                  <div>
                    <h2>Order {activeOrder.id}</h2>
                    <p>
                      Placed {activeOrder.placedAt} · {activeOrder.estimatedDelivery}
                    </p>
                  </div>
                </div>

                <div className="trk-timeline">
                  {activeOrder.timeline.map((step, idx) => {
                    const isDone = idx <= activeOrder.statusIndex;
                    const isCurrent = idx === activeOrder.statusIndex;
                    return (
                      <div
                        key={step.title}
                        className={`trk-step${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
                      >
                        <strong>{step.title}</strong>
                        <span>{step.time}</span>
                        <p>{step.note}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="acc-card">
                <span className="acc-eyebrow">Shipment Details</span>
                <div className="trk-summary-list">
                  <div className="trk-summary-row">
                    <span>Recipient</span>
                    <strong>{activeOrder.customerName}</strong>
                  </div>
                  <div className="trk-summary-row">
                    <span>Courier</span>
                    <strong>{activeOrder.courier}</strong>
                  </div>
                  <div className="trk-summary-row">
                    <span>AWB / Tracking</span>
                    <strong>{activeOrder.awb}</strong>
                  </div>
                  <div className="trk-summary-row">
                    <span>Destination</span>
                    <strong>{activeOrder.address}</strong>
                  </div>

                  {activeOrder.items.map((item) => (
                    <div className="trk-item-box" key={item.name}>
                      <strong>
                        {item.name} × {item.qty}
                      </strong>
                      <span>{item.meta}</span>
                    </div>
                  ))}

                  <div className="trk-summary-row" style={{ paddingTop: 6 }}>
                    <span>Total Paid</span>
                    <strong>₹{activeOrder.total.toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />

      <Suspense fallback={null}>
        <TabbyChatWidget />
      </Suspense>
    </div>
  );
}
