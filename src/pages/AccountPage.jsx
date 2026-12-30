import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import {
  INDIAN_STATES,
  getCurrentUser,
  getOrdersForUser,
  signOutUser,
  updateAccountProfile,
} from '../utils/accountStore.js';
import './account-pages.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

export default function AccountPage() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [name, setName] = useState(() => getCurrentUser()?.name || '');
  const [phone, setPhone] = useState(() => getCurrentUser()?.phone || '');
  const [address, setAddress] = useState(() => getCurrentUser()?.address || '');
  const [landmark, setLandmark] = useState(() => getCurrentUser()?.landmark || '');
  const [city, setCity] = useState(() => getCurrentUser()?.city || '');
  const [stateName, setStateName] = useState(() => getCurrentUser()?.state || 'Karnataka');
  const [pincode, setPincode] = useState(() => getCurrentUser()?.pincode || '');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (!user) {
      window.location.replace('/sign-in?redirect=/account');
      return;
    }
    document.title = 'My Account | Third Biome';
  }, [user]);

  if (!user) {
    return null;
  }

  const userOrders = getOrdersForUser(user);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updated = updateAccountProfile({
      name,
      phone,
      address,
      landmark,
      city,
      state: stateName,
      pincode,
    });
    if (updated) {
      setUser(updated);
      setSavedMsg('Profile & delivery address saved.');
      setTimeout(() => setSavedMsg(''), 2500);
    }
  };

  const handleToggleProtocol = () => {
    const updated = updateAccountProfile({ protocolPaused: !user.protocolPaused });
    if (updated) setUser(updated);
  };

  const handleSignOut = () => {
    signOutUser();
    window.location.replace('/sign-in?redirect=/account');
  };

  return (
    <div className="acc-page" id="account-top">
      <Header />

      <main className="acc-main">
        <section className="trk-hero">
          <div className="acc-shell">
            <div className="trk-hero-copy">
              <span className="acc-eyebrow">Member Account</span>
              <h1>Welcome, {user.name}.</h1>
              <p>
                Manage your Biome Balance protocol, full delivery address, and your order
                shipments.
              </p>
            </div>
          </div>
        </section>

        <section className="acc-shell" style={{ paddingBottom: 56 }}>
          <div className="trk-account-bar">
            <div>
              <strong>{user.name}</strong>
              <span>
                {user.email}
                {user.phone ? ` · ${user.phone}` : ''}
              </span>
            </div>
            <div className="trk-account-actions">
              <a href="/track-order" className="acc-btn-primary">
                Track an order →
              </a>
              <a href="/products/biome-balance" className="acc-btn-ghost">
                Shop Biome Balance
              </a>
              <button type="button" className="acc-btn-ghost" onClick={handleSignOut}>
                Sign out
              </button>
            </div>
          </div>

          <div className="trk-result-grid">
            <div className="acc-card">
              <span className="acc-eyebrow">Profile &amp; Delivery Address</span>
              <h2 style={{ margin: '0 0 16px' }}>Account Details</h2>
              <form className="acc-form" onSubmit={handleSaveProfile}>
                <div className="acc-field-row">
                  <div className="acc-field">
                    <label htmlFor="acc-name">Full Name</label>
                    <input
                      id="acc-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                    />
                  </div>
                  <div className="acc-field">
                    <label htmlFor="acc-phone">Mobile Number</label>
                    <input
                      id="acc-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                    />
                  </div>
                </div>

                <div className="acc-field">
                  <label htmlFor="acc-email">Email Address</label>
                  <input id="acc-email" type="email" value={user.email} disabled />
                </div>

                <div className="acc-field">
                  <label htmlFor="acc-address">Street Address / Flat / Building</label>
                  <input
                    id="acc-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat no., Building, Street"
                  />
                </div>

                <div className="acc-field">
                  <label htmlFor="acc-landmark">Landmark (optional)</label>
                  <input
                    id="acc-landmark"
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near park, school, or main road"
                  />
                </div>

                <div className="acc-field-row">
                  <div className="acc-field">
                    <label htmlFor="acc-city">City</label>
                    <input
                      id="acc-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                    />
                  </div>
                  <div className="acc-field">
                    <label htmlFor="acc-state">State</label>
                    <select
                      id="acc-state"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="acc-field">
                  <label htmlFor="acc-pincode">PIN Code</label>
                  <input
                    id="acc-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="6-digit PIN code"
                  />
                </div>

                {savedMsg && (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'rgba(92, 121, 45, 0.12)',
                      color: '#3f581d',
                      fontSize: 13.5,
                      fontWeight: 600,
                    }}
                  >
                    {savedMsg}
                  </div>
                )}

                <button type="submit" className="acc-btn-primary">
                  Save Changes
                </button>
              </form>
            </div>

            <div className="acc-card">
              <span className="acc-eyebrow">T3B Protocol &amp; Orders</span>
              <h2 style={{ margin: '0 0 14px' }}>Biome Balance Routine</h2>
              <div className="trk-item-box" style={{ marginBottom: 18 }}>
                <strong>
                  Status: {user.protocolPaused ? 'Paused' : 'Active · 500 mg GTB™ Daily'}
                </strong>
                <span>
                  {user.protocolPaused
                    ? 'Your protocol is paused until you resume.'
                    : 'Daily capsule routine active.'}
                </span>
                <div style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="acc-btn-ghost"
                    onClick={handleToggleProtocol}
                  >
                    {user.protocolPaused ? 'Resume Protocol' : 'Pause Protocol'}
                  </button>
                </div>
              </div>

              <span className="acc-eyebrow">Recent Orders</span>
              {userOrders.length === 0 ? (
                <div className="trk-item-box">
                  <strong>No orders placed yet.</strong>
                  <span>Once you place an order, it will appear here with live tracking.</span>
                  <div style={{ marginTop: 12 }}>
                    <a href="/products/biome-balance" className="acc-btn-primary">
                      Shop Biome Balance →
                    </a>
                  </div>
                </div>
              ) : (
                <div className="trk-summary-list">
                  {userOrders.map((order) => (
                    <div className="trk-item-box" key={order.id}>
                      <strong>
                        {order.id} · {order.statusLabel}
                      </strong>
                      <span>
                        {order.items[0]?.name} · ₹{order.total.toLocaleString('en-IN')}
                      </span>
                      <div style={{ marginTop: 8 }}>
                        <a
                          href="/track-order"
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: '#6b3b97',
                            textDecoration: 'none',
                          }}
                        >
                          View shipment timeline →
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <Suspense fallback={null}>
        <TabbyChatWidget />
      </Suspense>
    </div>
  );
}
