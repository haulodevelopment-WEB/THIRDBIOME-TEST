import { useSubmission } from '../api/useSubmission.js';
import { visitorData, popupEnabled } from '../api/engagement.js';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import brandLogo from '../assets/images/Brand-LOGO.webp';
import './first-visit-offer-modal.css';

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
  const dialog = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [sendByEmail, setSendByEmail] = useState(false);
  const [email, setEmail] = useState('');
  const { busy, error, setError, send } = useSubmission();
  const [submitted, setSubmitted] = useState(false);
  const [sms, setSms] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    popupEnabled(controller.signal).then(enabled => {
      if (enabled && !controller.signal.aborted) timer = setTimeout(() => setIsOpen(true), 1400);
    }).catch(() => {});
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const modal = dialog.current;
    const previous = document.activeElement;
    const background = [];
    // Keep only the branch containing this dialog interactive.
    for (let node = modal; node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          background.push(sibling);
        }
      }
    }
    modal.focus({ preventScroll: true });
    return () => {
      background.forEach(node => { node.inert = false; });
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (isOpen && submitted) dialog.current.focus({ preventScroll: true });
  }, [isOpen, submitted]);

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      handleDismiss();
      return;
    }
    if (event.key !== 'Tab') return;
    const modal = dialog.current;
    const controls = Array.from(modal.querySelectorAll('button:enabled, input:enabled, a[href]'))
      .filter(node => node.getClientRects().length && node.tabIndex >= 0);
    const first = controls[0];
    const last = controls.at(-1);
    if (!first || event.target === modal || event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  const handleDismiss = () => {
    setIsOpen(false);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    let data;
    try { data = visitorData(phone, sms, sendByEmail, email); }
    catch (err) { setError(err.message); return; }
    if (!await send('visitor', data)) return;
    setSubmitted(true);
  };

  if (!isOpen) return null;

  return (
    <div
      className="first-visit-modal-backdrop"
      ref={dialog}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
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
            <span>Third Biome news and offers</span>
          </div>
          <h2 id="first-visit-offer-title" className="first-visit-title">
            Your gut says hi.
          </h2>
          <p className="first-visit-subtitle">
            Get product news, offers and the occasional gut fact worth sharing at dinner. No spam. Pinky promise.
          </p>
          <ul className="first-visit-benefits">
            <li>
              <CheckIcon />
              <span>Sign up with your mobile number</span>
            </li>
            <li>
              <CheckIcon />
              <span>Choose how to receive updates</span>
            </li>
            <li>
              <CheckIcon />
              <span>Unsubscribe anytime</span>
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
                  Signup received
                </span>
                <h3 className="first-visit-form-heading" style={{ marginBottom: 4 }}>
                  You&apos;re all set.
                </h3>
                <p className="first-visit-success-copy">
                  Thanks for signing up for Third Biome updates.
                </p>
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
                  <input type="checkbox" checked={sms} onChange={e => { setSms(e.target.checked); setError(''); }} />
                  <span>I agree to receive offers and product news by SMS.</span>
                </label>
                <label className="first-visit-checkbox-row">
                  <input
                    type="checkbox"
                    checked={sendByEmail}
                    onChange={(e) => {
                      setSendByEmail(e.target.checked);
                      if (error) setError('');
                    }}
                  />
                  <span>Also email me offers and product news (optional)</span>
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

                <button disabled={busy} type="submit" className="first-visit-submit-btn">
                  Sign me up &rarr;
                </button>

                <p className="first-visit-fineprint">
                  You can unsubscribe anytime.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
