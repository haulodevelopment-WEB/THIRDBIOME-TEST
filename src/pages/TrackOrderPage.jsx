import { useCustomer } from '../api/useCustomer.js';
import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import { orderAction, orderLabel, validNumber } from '../api/orderHistory.js';
import './account-pages.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

export default function TrackOrderPage() {
  const { user, logout, error } = useCustomer();
  const linked = new URLSearchParams(window.location.search).get('order') || '';
  const [query, setQuery] = useState(validNumber(linked) ? linked : '');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    document.title = 'Track Your Order | Third Biome';
  }, []);

  async function lookup(number, access, signal) {
    setLoading(true);
    setNotFound(false);
    setActiveOrder(null);
    try {
      const data = await orderAction(number, 'tracking', { token: access, signal });
      if (!signal?.aborted) setActiveOrder(data);
    } catch {
      if (!signal?.aborted) setNotFound(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    if (!user || !validNumber(linked)) return;
    const controller = new AbortController();
    lookup(linked, undefined, controller.signal);
    return () => controller.abort();
  }, [user?.id, linked]);

  const handleLookup = event => {
    event.preventDefault();
    if (!loading) lookup(query.trim().toUpperCase(), user ? undefined : token.trim());
  };
  const shipment = activeOrder?.shipment;
  const events = [...(shipment?.tracking_events || [])].sort((a,b) => Date.parse(a.event_at) - Date.parse(b.event_at));

  return (
    <div className="acc-page" id="track-top">
      <Header />
      {error && <p role="alert">{error}</p>}

      <main className="acc-main">
        <section className="trk-hero">
          <div className="acc-shell">
            <div className="trk-hero-copy">
              <span className="acc-eyebrow">Order Tracking &amp; Account</span>
              <h1>Track your Biome Balance delivery.</h1>
              <p>
                Enter your order number to see the latest delivery updates.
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
                    onClick={logout}
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <strong>Have a Third Biome account?</strong>
                  <span>Sign in to track orders placed with your account.</span>
                </div>
                <div className="trk-account-actions">
                  <a href="/sign-in?redirect=/track-order" className="acc-btn-primary">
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
                required disabled={loading}
                onChange={(e) => { setQuery(e.target.value); setActiveOrder(null); setNotFound(false); }}
                placeholder="Order number (TB-YYYYMMDD-XXXXXX)"
                aria-label="Order number"
              />
              {user === null && <input type="password" autoComplete="off" required disabled={loading}
                aria-label="Guest order access token" placeholder="Guest order access token"
                value={token} onChange={e => { setToken(e.target.value); setActiveOrder(null); }} />}
              <button type="submit" disabled={loading || user === undefined} className="acc-btn-primary">
                {loading ? 'Checking…' : 'Track Order →'}
              </button>
            </form>
          </div>

          {notFound && (
            <div className="acc-error" style={{ marginBottom: 24 }}>
              We couldn’t retrieve this order. Check your order number and {user ? 'signed-in account' : 'guest access token'}, or <a href="/contact">contact support</a>.
            </div>
          )}

          {activeOrder && (
            <div className="trk-result-grid">
              <div className="acc-card">
                <span className="trk-status-pill">{orderLabel(activeOrder)}</span>
                <div className="trk-order-head">
                  <div>
                    <h2>Order {activeOrder.order_number}</h2>
                    <p>
                      {shipment?.estimated_delivery_at && !shipment.delivered_at && !shipment.rto_initiated_at
                        ? 'Estimated delivery · ' + shipment.estimated_delivery_at
                        : !shipment ? 'No shipment updates yet.' : null}
                    </p>
                  </div>
                </div>

                <div className="trk-timeline">
                  {events.map((step, idx) => (
                    <div key={idx} className={'trk-step is-done' + (idx === events.length - 1 ? ' is-current' : '')}>
                      <strong>{step.title || step.status?.replaceAll('_', ' ')}</strong>
                      <span>{new Date(step.event_at).toLocaleString('en-IN')}</span>
                      <p>{[step.description, step.location].filter(Boolean).join(' · ')}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="acc-card">
                <span className="acc-eyebrow">Shipment Details</span>
                <div className="trk-summary-list">
                  <div className="trk-summary-row">
                    <span>Courier</span>
                    <strong>{shipment?.courier_name || 'Not assigned'}</strong>
                  </div>
                  <div className="trk-summary-row">
                    <span>AWB / Tracking</span>
                    <strong>{shipment?.awb_number || 'Not assigned'}</strong>
                  </div>
                  {user && <a className="acc-btn-ghost" href="/account#orders">View my orders →</a>}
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
