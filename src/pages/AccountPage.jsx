import { historyPath } from '../api/orderHistory.js';
import { useCustomer } from '../api/useCustomer.js';
import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import AccountSettings from './AccountSettings.jsx';
import { customerApi } from '../api/client.js';
import { authError } from '../api/auth.js';
import MemberOrders from './MemberOrders.jsx';
import './account-pages.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

export default function AccountPage() {
  const { user, logout, error } = useCustomer();
  useEffect(() => {
    if (user === null) window.location.replace('/sign-in?redirect=/account');
    document.title = 'My Account | Third Biome';
  }, [user]);
  if (!user) return <p role="status">{error || 'Checking your account…'}</p>;
  return <AccountDetails key={user.id} user={user} logout={logout} error={error} />;
}

async function request(path, method = 'GET', data, signal) {
  const { body } = await customerApi().request(path, { method, data, signal });
  return body;
}

function AccountDetails({ user: initial, logout, error }) {
  const [user, setUser] = useState(initial);
  const [preferences, setPreferences] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [activeTab, setActiveTab] = useState(() => window.location.hash === '#orders' ? 'orders' : 'profile');
  const [orders, setOrders] = useState(null);
  const [filters, setFilters] = useState({ status: 'all', payment: 'all', search: '' });
  function filterOrders(next) {
    setFilters(next);
    setPage(1);
  }
  function updateOrder(number, changes) {
    setOrders(list => list?.map(order => order.order_number === number ? { ...order, ...changes } : order) ?? null);
    if (changes.order_status === 'cancelled' && filters.status === 'active') reload(n => n + 1);
  }
  const [ordersFailed, setOrdersFailed] = useState(false);
  const [revision, reload] = useState(0);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [orderCount, setOrderCount] = useState('–');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);


  function failure(e) {
    if (e.status === 401) {
      window.location.replace('/sign-in?redirect=/account');
      return;
    }
    setNotice({ error: true, text: e instanceof RangeError ? e.message : authError(e) });
  }

  useEffect(() => {
    const controller = new AbortController();
    const get = path => request(path, 'GET', undefined, controller.signal);
    Promise.all([get('profile'), get('profile/preferences'), get('addresses')])
      .then(([profile, prefs, list]) => {
        if (controller.signal.aborted) return;
        if (profile.customer.id !== initial.id) return window.location.reload();
        setUser(profile.customer);
        setAddresses(list.addresses);
        setPreferences(prefs.preferences);
      })
      .catch(e => { if (!controller.signal.aborted) failure(e); });
    return () => controller.abort();
  }, [initial.id]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setOrdersFailed(false);
    setOrders(null);
    async function load() {
      try {
        const { data, total, history_total, last_page } = await request(historyPath(page, filters), 'GET', undefined, signal);
        if (!Array.isArray(data)) throw new Error();
        const { customer } = await request('auth/me', 'GET', undefined, signal);
        if (signal.aborted) return;
        if (customer.id !== initial.id) return window.location.reload();
        setOrderCount(history_total ?? total ?? data.length);
        setLastPage(last_page ?? 1);
        if (page > (last_page ?? 1)) return setPage(1);
        setOrders(data);
      } catch (e) {
        if (signal.aborted) return;
        if (e.status === 401) return failure(e);
        setOrdersFailed(true);
      }
    }
    const timer = setTimeout(load, filters.search.trim() ? 300 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [initial.id, revision, page, filters]);

  async function refresh() {
    setAddresses((await request('addresses')).addresses);
  }

  const run = (section, action) => async event => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = form.tagName === 'FORM' ? new FormData(form) : null;
    setBusy(section);
    setNotice(null);
    try {
      // Another tab may have switched accounts while this form was open.
      const { customer } = await request('auth/me');
      if (customer.id !== initial.id) return window.location.reload();
      const text = await action(request, fields, form);
      if (text) setNotice({ text });
    } catch (e) {
      failure(e);
    } finally {
      setBusy('');
    }
  };

  useEffect(() => {
    if (!notice || notice.error) return;
    const timer = setTimeout(() => setNotice(null), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <div className="acc-page" id="account-top">
      <Header />
      {error && <p role="alert">{error}</p>}

      <main className="acc-main">
        <section className="acc-shell member-portal-shell">
          <header className="member-hero-band">
            <div className="member-identity">
              <div className="member-avatar-wrap">
                <div className="member-avatar" aria-hidden="true">
                  {(user.name || 'TB').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('')}
                </div>
                {preferences && (
                  <span
                    className={`member-avatar-dot${preferences.protocol_paused ? ' is-paused' : ''}`}
                    title={preferences.protocol_paused ? 'Protocol Paused' : 'Protocol Active'}
                  />
                )}
              </div>
              <div>
                <span className="acc-eyebrow" style={{ marginBottom: 4 }}>My account</span>
                <div className="member-name-row">
                  <h1>
                    Welcome back, <span className="member-hero-name">{user.name}</span>
                  </h1>
                </div>
              </div>
            </div>

            <div className="member-hero-right">
              <div className="member-quick-stats" aria-label="Account summary">
                <button type="button" className="member-stat-tile" onClick={() => setActiveTab('orders')}>
                  <strong>{orderCount}</strong>
                  <span>Recent orders</span>
                </button>
                <button type="button" className="member-stat-tile" onClick={() => setActiveTab('addresses')}>
                  <strong>{preferences ? addresses.length : '–'}</strong>
                  <span>Addresses</span>
                </button>
              </div>

              <div className="member-hero-actions">
                <a href="/products/biome-balance" className="acc-btn-primary member-hero-btn">
                  Shop Biome Balance →
                </a>
                <button type="button" className="acc-btn-ghost member-hero-btn" disabled={Boolean(busy)} onClick={logout}>
                  Sign out
                </button>
              </div>
            </div>
          </header>

          {notice && (
            <div className="member-notice" role={notice.error ? 'alert' : 'status'}>
              {notice.text}
              <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss">×</button>
            </div>
          )}

          {preferences ? (
            <div className="member-workspace">
              <nav className="member-rail" aria-label="Account sections">
                <button
                  type="button"
                  aria-current={activeTab === 'profile' ? 'page' : undefined}
                  className={`member-rail-btn${activeTab === 'profile' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('profile')}
                >
                  <span>Profile &amp; Protocol</span>
                </button>
                <button
                  type="button"
                  aria-current={activeTab === 'addresses' ? 'page' : undefined}
                  className={`member-rail-btn${activeTab === 'addresses' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('addresses')}
                >
                  <span>Delivery Addresses</span>
                  {addresses.length > 0 && <em className="member-rail-count">{addresses.length}</em>}
                </button>
                <button
                  type="button"
                  aria-current={activeTab === 'orders' ? 'page' : undefined}
                  className={`member-rail-btn${activeTab === 'orders' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('orders')}
                >
                  <span>Recent Orders</span>
                  <em className="member-rail-count">{orderCount}</em>
                </button>
                <button
                  type="button"
                  aria-current={activeTab === 'security' ? 'page' : undefined}
                  className={`member-rail-btn${activeTab === 'security' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('security')}
                >
                  <span>Account Security</span>
                </button>
              </nav>

              <div className="member-canvas">
                {activeTab === 'orders' ? (
                  <MemberOrders hasHistory={orderCount > 0} filters={filters} filterOrders={filterOrders} updateOrder={updateOrder} page={page} lastPage={lastPage} setPage={setPage} orders={orders} failed={ordersFailed} reload={() => reload(n => n + 1)} />
                ) : (
                  <fieldset className="member-settings" disabled={Boolean(busy)} aria-busy={Boolean(busy)} aria-label="Account settings">
                    <AccountSettings {...{ user, setUser, preferences, setPreferences, run, addresses, refresh, activeTab }} />
                  </fieldset>
                )}
              </div>
            </div>
          ) : notice ? (
            <button className="acc-btn-ghost" onClick={() => window.location.reload()}>Retry</button>
          ) : (
            <p role="status">Loading account…</p>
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
