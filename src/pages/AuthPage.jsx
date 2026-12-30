import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import { useCustomer } from '../api/useCustomer.js';
import { signupPhone, submitAuth, authError, destination } from '../api/auth.js';
import './account-pages.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

export default function AuthPage({ initialMode = 'signin' }) {
  const [checkoutNotice, setCheckoutNotice] = useState(() =>
    initialMode === 'signin' && window.location.hash === '#cart-signin' &&
    destination(window.location.search) === '/checkout'
  );

  useEffect(() => {
    if (!checkoutNotice) return;
    history.replaceState(history.state, '', window.location.pathname + window.location.search);
    const timer = window.setTimeout(() => setCheckoutNotice(false), 5000);
    return () => window.clearTimeout(timer);
  }, [checkoutNotice]);

  const [mode, setMode] = useState(initialMode);
  const { user, logout, error: sessionError } = useCustomer();
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token'));
  const [success, setSuccess] = useState(null);
  const resetComplete = success === 'reset';
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const confirmed = ['signup', 'reset'].includes(mode);
  const labels = { signin: 'Sign In', signup: 'Create Account', forgot: 'Send Reset Link', reset: 'Reset Password' };
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialMode === 'reset') history.replaceState(null, '', '/reset-password');
  }, [initialMode]);

  useEffect(() => {
    document.title = labels[mode] + ' | Third Biome';
  }, [mode]);

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => {
      window.location.replace(resetComplete ? '/sign-in' : destination(window.location.search));
    }, resetComplete ? 2000 : 2500);
    return () => window.clearTimeout(timer);
  }, [success, resetComplete]);

  useEffect(() => {
    if (user && mode !== 'reset' && destination(window.location.search) === '/checkout') {
      window.location.replace('/checkout');
    }
  }, [user, mode]);

  function switchMode(next, message = '') {
    if (mode === 'reset' && next !== mode) history.replaceState(null, '', '/sign-in');
    setMode(next);
    setName('');
    setPhone('');
    setEmail('');
    setError('');
    setNotice(message);
    setPassword('');
    setConfirmPassword('');
    setShowPw(false);
    setShowConfirmPw(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || success) return;
    const form = new FormData(event.currentTarget);
    const address = email.trim();
    setError('');
    setNotice('');
    if (confirmed && password !== confirmPassword) return setError('Passwords do not match.');
    if (confirmed && ([...password].length < 12 || new TextEncoder().encode(password).length > 72)) {
      return setError('Use at least 12 characters and at most 72 bytes.');
    }
    const credentials = { email: address, password, password_confirmation: confirmPassword };
    setBusy(true);
    try {
      if (mode === 'forgot') {
        const { body } = await submitAuth('forgot-password', { email: address });
        setNotice(body.message);
      } else if (mode === 'signup') {
        const mobile = signupPhone(phone);
        if (!mobile) return setError('Enter 10 digits starting with 6–9 after +91.');
        await submitAuth('register', {
          ...credentials, name: name.trim(), phone: mobile,
          terms_accepted: form.has('terms'),
          email_marketing: form.has('email_marketing'),
        });
        try {
          await submitAuth('login', { email: address, password });
          switchMode('signup');
          setSuccess('signup');
        } catch (e) {
          setPassword('');
          setConfirmPassword('');
          setError(e.status === 401
            ? 'Account created. Please sign in.'
            : authError(e));
        }
      } else if (mode === 'reset') {
        if (!/^[a-f0-9]{64}$/.test(token)) return setError('Invalid reset link. Request a new one.');
        await submitAuth('reset-password', { ...credentials, token });
        setPassword('');
        setConfirmPassword('');
        setSuccess('reset');
      } else {
        await submitAuth('login', { email: address, password });
        window.location.replace(destination(window.location.search));
      }
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="acc-page" id="auth-top">
      <Header />
      {checkoutNotice && !user && (
        <div className="acc-signup-success" role="status">
          <div className="acc-card acc-success-panel acc-checkout-notice">
            <button type="button" className="acc-notice-close" onClick={() => setCheckoutNotice(false)}>
              <span>Close</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <svg aria-hidden="true" width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#7943a8" strokeWidth="1.6">
              <rect x="5" y="10" width="14" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" strokeLinecap="round" />
            </svg>
            <strong>Sign in required</strong>
            <span>Sign in or create an account to continue to checkout.</span>
            <span>Your items will stay in your cart. We’ll take you back to checkout automatically.</span>
          </div>
        </div>
      )}

      <main className="acc-main">
        <div className="acc-shell">
          <div className="acc-auth-wrap">
            <div className="acc-auth-intro">
              <span className="acc-eyebrow">Third Biome Account</span>
              <h1>
                Your gut protocol, <span>all in one place.</span>
              </h1>
              <p>
                Sign in or create an account to track shipments, manage delivery addresses and
                review your Biome Balance orders.
              </p>
              <div className="acc-perks">
                <div className="acc-perk-item">
                  <strong>Order Tracking:</strong> Check the latest dispatch and delivery updates.
                </div>
                <div className="acc-perk-item">
                  <strong>Order History:</strong> View past purchases, download invoices or buy again.
                </div>
                <div className="acc-perk-item">
                  <strong>Direct Human Support:</strong> Priority assistance via WhatsApp or email
                  within 24 hours.
                </div>
              </div>
            </div>

            <div className="acc-card">
              {sessionError && <p role="alert" className="acc-error">{sessionError}</p>}
              {success ? (
                <div className="acc-signup-success" role="status">
                  <div className="acc-card acc-success-panel">
                    <svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true">
                      <circle cx="38" cy="38" r="38" fill="#edf4e6" />
                      <path d="M22 38l11 11 21-23" fill="none" stroke="#50762e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <strong>{resetComplete ? 'Password reset successfully!' : 'Signed up successfully!'}</strong>
                    <span>{resetComplete ? 'Taking you to sign in…' : destination(window.location.search) === '/checkout' ? 'Taking you to checkout…' : 'Taking you to your account…'}</span>
                  </div>
                </div>
              ) : user === undefined && !sessionError ? <p>Checking your session…</p> : user && mode !== 'reset' ? (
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
                      onClick={logout}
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
                      aria-selected={mode !== 'signup'}
                      className={`acc-tab-btn${mode !== 'signup' ? ' is-active' : ''}`}
                      disabled={busy} onClick={() => switchMode('signin')}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'signup'}
                      className={`acc-tab-btn${mode === 'signup' ? ' is-active' : ''}`}
                      disabled={busy} onClick={() => switchMode('signup')}
                    >
                      Sign Up
                    </button>
                  </div>

                  {notice && <p role="status">{notice}</p>}
                  {mode === 'reset' && <p>Enter your account email and choose a new password.</p>}
                  <form autoComplete={mode === 'signup' ? 'off' : 'on'} key={mode} className="acc-form" onSubmit={handleSubmit} aria-busy={busy}>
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
                          <label htmlFor="auth-phone">Phone Number</label>
                          <input
                            id="auth-phone"
                            required
                            type="tel"
                            autoComplete="off"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+919876543210"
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
                        autoComplete={mode === 'signup' ? 'off' : 'email'}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                    </div>

                    {mode !== 'forgot' && (
                    <div className="acc-field">
                      <label htmlFor="auth-password">Password</label>
                      <div className="acc-input-wrap">
                        <input
                          id="auth-password"
                          name="tb-auth-secret"
                          type={showPw ? 'text' : 'password'}
                          required
                          autoComplete={confirmed ? 'new-password' : 'current-password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={confirmed ? 'At least 12 characters' : 'Your password'}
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

                    )}
                    {confirmed && (
                      <div className="acc-field">
                        <label htmlFor="auth-confirm">Confirm Password</label>
                        <div className="acc-input-wrap">
                          <input
                            id="auth-confirm"
                            name="tb-auth-confirm"
                            type={showConfirmPw ? 'text' : 'password'}
                            required
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                          />
                          <button
                            type="button"
                            className="acc-pw-toggle"
                            onClick={() => setShowConfirmPw((v) => !v)}
                          >
                            {showConfirmPw ? 'Hide' : 'Show'}
                          </button>
                        </div>
                      </div>
                    )}

                    {mode === 'signup' && (
                      <label>
                        <input type="checkbox" name="email_marketing" /> Email me offers and product news (optional)
                      </label>
                    )}
                    {mode === 'signup' && (
                      <label><input type="checkbox" name="terms" required /> I agree to the <a href="/terms" target="_blank" rel="noopener" style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}>Terms</a> and <a href="/privacy-policy" target="_blank" rel="noopener" style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}>Privacy Policy</a>.</label>
                    )}
                    {error && <div role="alert" className="acc-error">{error}</div>}
                    <button disabled={busy} type="submit" className="acc-btn-primary">
                      {busy ? 'Please wait…' : labels[mode] + ' →'}
                    </button>
                    {(mode === 'signin' || (mode === 'signup' && error)) && <button disabled={busy} type="button" className="acc-btn-ghost" onClick={() => switchMode('forgot')}>Forgot password?</button>}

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
