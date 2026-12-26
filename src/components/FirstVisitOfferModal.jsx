import { useEffect, useState } from 'react';
import brandLogo from '../assets/images/Brand-LOGO.webp';
import './first-visit-offer-modal.css';

const STORAGE_SEEN_KEY = 'tb_first_visit_offer_seen_v1';
const STORAGE_LEAD_KEY = 'tb_first_visit_offer_lead_v1';
const WELCOME_OFFER_CODE = 'BIOME10';

function CheckIcon() {
  return (
    <svg
      className="first-visit-check-icon"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M13.3334 4L6.00008 11.3333L2.66675 8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FirstVisitOfferModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [sendByEmail, setSendByEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 1400);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleDismiss = () => {
    try {
      localStorage.setItem(STORAGE_SEEN_KEY, submitted ? 'submitted' : 'dismissed');
    } catch {
      // Ignore storage errors
    }
    setIsOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const digitsOnly = phone.replace(/\D/g, '');
    const normalizedPhone =
      digitsOnly.length === 12 && digitsOnly.startsWith('91')
        ? digitsOnly.slice(2)
        : digitsOnly;

    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    const trimmedEmail = email.trim();
    if (sendByEmail) {
      if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setError('Please enter a valid email address or uncheck the email option.');
        return;
      }
    }

    try {
      localStorage.setItem(
        STORAGE_LEAD_KEY,
        JSON.stringify({
          phone: `+91${normalizedPhone}`,
          email: sendByEmail ? trimmedEmail : null,
          optedInEmail: sendByEmail,
          submittedAt: new Date().toISOString(),
        })
      );
      localStorage.setItem(STORAGE_SEEN_KEY, 'submitted');
    } catch {
      // Ignore storage errors
    }

    setSubmitted(true);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(WELCOME_OFFER_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="first-visit-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-visit-offer-title"
      onClick={handleDismiss}
    >
      <div
        className="first-visit-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="first-visit-mobile-top-row">
          <button
            type="button"
            className="first-visit-later-btn"
            onClick={handleDismiss}
          >
            {submitted ? 'Close' : 'Maybe later'}
          </button>
        </div>

        <div className="first-visit-modal-left">
          <div className="first-visit-brand-pill">
            <img src={brandLogo} alt="" className="first-visit-brand-logo" />
            <span>A little something for your first order</span>
          </div>
          <h2 id="first-visit-offer-title" className="first-visit-title">
            Your gut says hi.
          </h2>
          <p className="first-visit-subtitle">
            Get a first-order offer, plus the occasional gut fact worth sharing at dinner. No spam. Pinky promise.
          </p>
          <ul className="first-visit-benefits">
            <li>
              <CheckIcon />
              <span>Sign up with your mobile number</span>
            </li>
            <li>
              <CheckIcon />
              <span>Get your welcome offer details</span>
            </li>
            <li>
              <CheckIcon />
              <span>Use it when you&apos;re ready to shop</span>
            </li>
          </ul>
        </div>

        <div className="first-visit-modal-right">
          <div className="first-visit-top-row">
            <button
              type="button"
              className="first-visit-later-btn"
              onClick={handleDismiss}
            >
              {submitted ? 'Close' : 'Maybe later'}
            </button>
          </div>

          <div className="first-visit-form-body">
            {submitted ? (
              <div className="first-visit-success-box">
                <span className="first-visit-success-pill">
                  <CheckIcon />
                  Welcome offer unlocked
                </span>
                <h3 className="first-visit-form-heading" style={{ marginBottom: 4 }}>
                  You&apos;re all set.
                </h3>
                <p className="first-visit-success-copy">
                  Your first-order welcome code is ready below. Apply it at checkout whenever you&apos;re ready to shop Biome Balance.
                </p>
                <div className="first-visit-code-box">
                  <strong>{WELCOME_OFFER_CODE}</strong>
                  <button
                    type="button"
                    className="first-visit-copy-btn"
                    onClick={handleCopyCode}
                  >
                    {copied ? 'Copied' : 'Copy code'}
                  </button>
                </div>
                <button
                  type="button"
                  className="first-visit-submit-btn"
                  onClick={handleDismiss}
                >
                  Continue exploring &rarr;
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h3 className="first-visit-form-heading">Get started</h3>

                <div className="first-visit-field-group">
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    className="first-visit-input"
                    placeholder="Mobile number (+91)"
                    aria-label="Mobile number (+91)"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (error) setError('');
                    }}
                  />
                </div>

                <label className="first-visit-checkbox-row">
                  <input
                    type="checkbox"
                    checked={sendByEmail}
                    onChange={(e) => {
                      setSendByEmail(e.target.checked);
                      if (error) setError('');
                    }}
                  />
                  <span>Also send my offer by email (optional)</span>
                </label>

                {sendByEmail && (
                  <div className="first-visit-field-group">
                    <input
                      type="email"
                      autoComplete="email"
                      className="first-visit-input"
                      placeholder="Email address"
                      aria-label="Email address"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                    />
                  </div>
                )}

                {error && <p className="first-visit-error">{error}</p>}

                <button type="submit" className="first-visit-submit-btn">
                  Send my offer &rarr;
                </button>

                <p className="first-visit-fineprint">
                  By signing up, you agree to receive updates about your offer. Unsubscribe anytime.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
