import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './contact-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const TOPICS = [
  'My order / delivery',
  'Product & ingredient question',
  'The science / evidence',
  'T3B Club membership',
  'Press / partnership',
  'Something else',
];

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = 'Contact Us | Third Biome';
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="cnt-page" id="contact-top">
      <Header />

      <main className="cnt-main">
        <section className="cnt-hero">
          <div className="cnt-shell">
            <div className="cnt-hero-copy">
              <span className="cnt-eyebrow">We&apos;re a real team</span>
              <h1>
                <span>Talk to us.</span>
              </h1>
              <p>
                Questions about your gut, your order, or the science? A real person on our support
                team replies within 24 hours, no bots, no runaround.
              </p>
            </div>
          </div>
        </section>

        <section className="cnt-section">
          <div className="cnt-shell">
            <div className="cnt-grid">
              <div>
                <div className="cnt-section-head">
                  <span className="cnt-eyebrow">Fastest ways to reach us</span>
                  <h2>Pick whatever&apos;s easiest.</h2>
                </div>

                <div className="cnt-channels">
                  <a
                    href="https://wa.me/910000000000"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cnt-channel-card"
                  >
                    <div>
                      <strong>Chat on WhatsApp</strong>
                      <span>Placeholder, +91 00000 00000 · fastest, Mon-Sat 10am-7pm</span>
                    </div>
                    <span className="cnt-channel-arrow" aria-hidden="true">
                      →
                    </span>
                  </a>

                  <a href="mailto:support@thirdbiome.com" className="cnt-channel-card">
                    <div>
                      <strong>support@thirdbiome.com</strong>
                      <span>Placeholder address · replies within 24 hours</span>
                    </div>
                    <span className="cnt-channel-arrow" aria-hidden="true">
                      →
                    </span>
                  </a>

                  <a
                    href="/track-order"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cnt-channel-card"
                  >
                    <div>
                      <strong>Track your order</strong>
                      <span>See status &amp; delivery estimate in your account</span>
                    </div>
                    <span className="cnt-channel-arrow" aria-hidden="true">
                      →
                    </span>
                  </a>
                </div>

                <div className="cnt-info-grid">
                  <div className="cnt-info-row">
                    <span>Registered office</span>
                    <strong>Peelamedu, Coimbatore - 641004, Tamil Nadu, India</strong>
                  </div>
                  <div className="cnt-info-row">
                    <span>Support hours</span>
                    <strong>Mon-Sat, 10:00-19:00 IST</strong>
                  </div>
                  <div className="cnt-info-row">
                    <span>Media &amp; partnerships</span>
                    <strong>hello@thirdbiome.com (placeholder)</strong>
                  </div>
                </div>
              </div>

              <div className="cnt-form-card">
                <div className="cnt-section-head">
                  <span className="cnt-eyebrow">Send a message</span>
                  <h2>Write to us directly.</h2>
                </div>

                {submitted ? (
                  <div className="cnt-success-box">
                    <h3>Message received</h3>
                    <p>
                      Thanks, {name}. Our support team has received your note regarding{' '}
                      <strong>{topic}</strong> and will reply to <strong>{email}</strong> within
                      24 hours.
                    </p>
                    <button
                      type="button"
                      className="cnt-submit-btn"
                      onClick={() => {
                        setSubmitted(false);
                        setMessage('');
                      }}
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form className="cnt-form" onSubmit={handleSubmit}>
                    <div className="cnt-field">
                      <label htmlFor="cnt-name">Name</label>
                      <input
                        id="cnt-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                      />
                    </div>

                    <div className="cnt-field">
                      <label htmlFor="cnt-email">Email</label>
                      <input
                        id="cnt-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                    </div>

                    <div className="cnt-field">
                      <label htmlFor="cnt-topic">Topic</label>
                      <select
                        id="cnt-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                      >
                        {TOPICS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="cnt-field">
                      <label htmlFor="cnt-message">Message</label>
                      <textarea
                        id="cnt-message"
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us how we can help..."
                      />
                    </div>

                    <div className="cnt-submit-row">
                      <button type="submit" className="cnt-submit-btn">
                        Send message
                      </button>
                      <span className="cnt-submit-note">
                        No spam. A real person replies within 24 hours.
                      </span>
                    </div>
                  </form>
                )}
              </div>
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
