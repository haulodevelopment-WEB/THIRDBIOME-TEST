import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import { getCurrentUser, signInUser, signOutUser, signUpUser } from '../utils/accountStore.js';
import './account-pages.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

export default function AuthPage({ initialMode = 'signin' }) {
  const [mode, setMode] = useState(initialMode);
  const [user, setUser] = useState(() => getCurrentUser());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = mode === 'signup' ? 'Create Account | Third Biome' : 'Sign In | Third Biome';
  }, [mode]);

  const redirectAfterAuth = () => {
    const params = new URLSearchParams(window.location.search);
    const target = params.get('redirect');
    if (target && target.startsWith('/')) {
      window.location.assign(target);
      return true;
    }
    return false;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      const res = signUpUser({ name, email, phone, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (!redirectAfterAuth()) {
        setUser(res.user);
      }
      return;
    }

    const res = signInUser({ email, password });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (!redirectAfterAuth()) {
      setUser(res.user);
    }
  };

  return (
    <div className="acc-page" id="auth-top">
      <Header />

      <main className="acc-main">
        <div className="acc-shell">
          <div className="acc-auth-wrap">
            <div className="acc-auth-intro">
              <span className="acc-eyebrow">Third Biome Account</span>
              <h1>
                Your gut protocol, <span>all in one place.</span>
              </h1>
              <p>
                Sign in or create an account to track shipments, manage your T3B Club routine, and
                keep your Biome Balance deliveries on schedule.
              </p>
              <div className="acc-perks">
                <div className="acc-perk-item">
                  <strong>Live Order Tracking:</strong> Real-time dispatch and courier updates from
                  our Coimbatore facility.
                </div>
                <div className="acc-perk-item">
                  <strong>30-Day Protocol History:</strong> Manage refills, pause, or adjust your
                  delivery cadence anytime.
                </div>
                <div className="acc-perk-item">
                  <strong>Direct Human Support:</strong> Priority assistance via WhatsApp or email
                  within 24 hours.
                </div>
              </div>
            </div>

            <div className="acc-card">
              {user ? (
                <div>
                  <span className="acc-eyebrow">Signed In</span>
                  <h2 style={{ margin: '0 0 8px' }}>Welcome back, {user.name}</h2>
                  <p style={{ margin: '0 0 20px', fontSize: 14.5, color: '#525750' }}>
                    Signed in as <strong>{user.email}</strong>
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <a href="/account" className="acc-btn-primary">
                      Go to Account →
                    </a>
                    <a href="/track-order" className="acc-btn-ghost">
                      Track your order
                    </a>
                    <a href="/products/biome-balance" className="acc-btn-ghost">
                      Shop Biome Balance
                    </a>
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
                </div>
              ) : (
                <>
                  <div className="acc-tabs" role="tablist" aria-label="Account mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'signin'}
                      className={`acc-tab-btn${mode === 'signin' ? ' is-active' : ''}`}
                      onClick={() => {
                        setMode('signin');
                        setError('');
                      }}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'signup'}
                      className={`acc-tab-btn${mode === 'signup' ? ' is-active' : ''}`}
                      onClick={() => {
                        setMode('signup');
                        setError('');
                      }}
                    >
                      Sign Up
                    </button>
                  </div>

                  <form className="acc-form" onSubmit={handleSubmit} autoComplete="off">
                    {mode === 'signup' && (
                      <>
                        <div className="acc-field">
                          <label htmlFor="auth-name">Full Name</label>
                          <input
                            id="auth-name"
                            type="text"
                            required
                            autoComplete="off"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                          />
                        </div>

                        <div className="acc-field">
                          <label htmlFor="auth-phone">Phone Number (optional)</label>
                          <input
                            id="auth-phone"
                            type="tel"
                            autoComplete="off"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                          />
                        </div>
                      </>
                    )}

                    <div className="acc-field">
                      <label htmlFor="auth-email">Email Address</label>
                      <input
                        id="auth-email"
                        name="tb-auth-email"
                        type="email"
                        required
                        autoComplete="off"
                        readOnly
                        onFocus={(e) => {
                          e.currentTarget.readOnly = false;
                        }}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                    </div>

                    <div className="acc-field">
                      <label htmlFor="auth-password">Password</label>
                      <div className="acc-input-wrap">
                        <input
                          id="auth-password"
                          name="tb-auth-secret"
                          type={showPw ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          readOnly
                          onFocus={(e) => {
                            e.currentTarget.readOnly = false;
                          }}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                        />
                        <button
                          type="button"
                          className="acc-pw-toggle"
                          onClick={() => setShowPw((v) => !v)}
                        >
                          {showPw ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </div>

                    {mode === 'signup' && (
                      <div className="acc-field">
                        <label htmlFor="auth-confirm">Confirm Password</label>
                        <input
                          id="auth-confirm"
                          name="tb-auth-confirm"
                          type={showPw ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          readOnly
                          onFocus={(e) => {
                            e.currentTarget.readOnly = false;
                          }}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                        />
                      </div>
                    )}

                    {error && <div className="acc-error">{error}</div>}

                    <button type="submit" className="acc-btn-primary">
                      {mode === 'signup' ? 'Create Account →' : 'Sign In →'}
                    </button>

                    <div style={{ textAlign: 'center', fontSize: 13, color: '#5b6058' }}>
                      Just checking a shipment?{' '}
                      <a href="/track-order" style={{ color: '#6b3b97', fontWeight: 700 }}>
                        Track your order directly →
                      </a>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />

      <Suspense fallback={null}>
        <TabbyChatWidget />
      </Suspense>
    </div>
  );
}
