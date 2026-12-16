import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import { addToCart, openCartDrawer } from '../utils/cartStore.js';
import './gut-score-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const QUESTIONS = [
  {
    id: 'workingAgainst',
    prompt: "What's your gut working against most?",
    options: [
      {
        title: 'Bloating & heaviness',
        sub: 'Gas, fullness, a heavy middle',
        reason:
          'In our case studies bloating & heaviness improved as butyrate supported gut barrier integrity.',
      },
      {
        title: 'Brain fog & low focus',
        sub: 'That mid-afternoon haze',
        reason:
          'In our clinical trial, energy and gut-brain domains improved as colonocytes received steady butyrate.',
      },
      {
        title: 'Irregular digestion',
        sub: 'Unpredictable, day to day',
        reason:
          'In our case studies regularity improved in every case as the gut wall was fuelled.',
      },
      {
        title: 'Skin & immunity',
        sub: 'Breakouts, frequent bugs',
        reason:
          'Butyrate supports tight junctions and immune calm along the gut lining.',
      },
    ],
  },
  {
    id: 'frequency',
    prompt: 'How often does it show up?',
    options: [
      {
        title: 'Most days',
        sub: "It's a constant",
        reason: 'Daily butyrate supports steady baseline gut comfort rather than chasing flare-ups.',
      },
      {
        title: 'A few times a week',
        sub: 'Comes and goes',
        reason: 'Daily butyrate smooths the swings rather than chasing each flare.',
      },
      {
        title: 'Around stress or travel',
        sub: 'Triggered by life',
        reason:
          'Consistent postbiotic butyrate helps buffer the gut barrier during stress and travel.',
      },
      {
        title: 'Cyclically',
        sub: 'Tracks my cycle',
        reason: 'Daily gut-lining support helps steady motility and comfort across your cycle.',
      },
    ],
  },
  {
    id: 'tried',
    prompt: 'What have you already tried?',
    options: [
      {
        title: 'Probiotics',
        sub: 'Strains, not much change',
        reason:
          'Postbiotics skip the colonising gamble, you get the finished compound, not a bet on bacteria.',
      },
      {
        title: 'Diet changes',
        sub: 'Fibre, cutting things out',
        reason:
          'Direct colon-targeted butyrate delivers the active postbiotic without waiting on fermentation.',
      },
      {
        title: 'Nothing yet',
        sub: 'Starting fresh',
        reason:
          'One daily capsule gives you a clean, evidence-led starting point without a complex routine.',
      },
      {
        title: 'A bit of everything',
        sub: 'Still searching',
        reason:
          'Instead of stacking strains, microencapsulated GTB™ delivers butyrate directly to the colon.',
      },
    ],
  },
  {
    id: 'priority',
    prompt: 'What matters most to you?',
    options: [
      {
        title: 'Honest evidence',
        sub: 'Show me the trial',
        reason:
          'Tested in a CTRI-registered, randomised double-blinded trial with published limits.',
      },
      {
        title: 'Simplicity',
        sub: 'One thing, done well',
        reason: 'One capsule daily, 500 mg Thirdbiome GTB™ — nothing extra to juggle.',
      },
      {
        title: 'Long-term repair',
        sub: 'Fix the foundation',
        reason:
          'Butyrate fuels colonocytes and seals the lining, the groundwork, not a quick mask.',
      },
      {
        title: 'Noticeable change',
        sub: 'I want to feel it',
        reason:
          'Most feel a shift by week two, with the fuller picture building through month three.',
      },
    ],
  },
];

export default function GutScorePage() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState('next');
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Gut Score | Third Biome';
    return () => {
      document.title = oldTitle;
    };
  }, []);

  const isComplete = step >= QUESTIONS.length;
  const currentQ = QUESTIONS[step];

  const handleSelect = (option) => {
    const q = QUESTIONS[step];
    setAnswers((prev) => ({ ...prev, [q.id]: option }));
    setDir('next');
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    if (step > 0) {
      setDir('prev');
      setStep((s) => s - 1);
    }
  };

  const handleRetake = () => {
    setDir('prev');
    setAnswers({});
    setStep(0);
  };

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    e.currentTarget.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  };

  const handleCardLeave = (e) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  const progressPct = isComplete ? 100 : (step / QUESTIONS.length) * 100;

  return (
    <div className="gut-score-page">
      <Header />
      <main className="gs-main" id="gut-score-top">
        <div className="gs-shell">
          <div className="gs-hero">
            <span className="gs-kicker">The 30-second finder</span>
            <h1>
              What&apos;s your gut <em>working against?</em>
            </h1>
            <p>
              Four quick questions. No email required to see your result, just an honest,
              personalised starting point.
            </p>
          </div>

          <div className="gs-stage">
            <section
              key={step}
              className={`gs-card is-flip-${dir}`}
              aria-live="polite"
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
            >
            {!isComplete ? (
              <>
                <div className="gs-card-top">
                  <button
                    type="button"
                    className="gs-back-btn"
                    onClick={handleBack}
                    disabled={step === 0}
                  >
                    ← Back
                  </button>
                  <span className="gs-step-label">
                    Question {step + 1} of {QUESTIONS.length}
                  </span>
                </div>

                <div className="gs-progress-track" aria-hidden="true">
                  <div className="gs-progress-fill" style={{ width: `${progressPct}%` }} />
                </div>

                <h2 className="gs-question">{currentQ.prompt}</h2>

                <div className="gs-options-grid">
                  {currentQ.options.map((opt, idx) => {
                    const isSelected = answers[currentQ.id]?.title === opt.title;
                    return (
                      <button
                        key={opt.title}
                        type="button"
                        style={{ '--i': idx }}
                        className={`gs-option-btn${isSelected ? ' is-selected' : ''}`}
                        onClick={() => handleSelect(opt)}
                      >
                        <strong>{opt.title}</strong>
                        <span>{opt.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="gs-card-top">
                  <button type="button" className="gs-back-btn" onClick={handleBack}>
                    ← Back
                  </button>
                  <span className="gs-match-pill" style={{ marginBottom: 0 }}>
                    Your match · 1 of 1
                  </span>
                </div>

                <div className="gs-result-head">
                  <h2>
                    Start with <em>Biome Balance.</em>
                  </h2>
                  <p>
                    One focused formula, built for the gut lining behind everything you told us.
                    Here&apos;s why it fits:
                  </p>
                </div>

                <div className="gs-reasons-box">
                  <p className="gs-reasons-label">Personalised for you</p>
                  <ul className="gs-reasons-list">
                    {QUESTIONS.map((q, idx) => (
                      <li key={q.id} style={{ '--i': idx }}>
                        {answers[q.id]?.reason || q.options[0].reason}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="gs-product-match">
                  <div className="gs-product-info">
                    <div className="gs-product-thumb">
                      <img src="/shop/product.jpeg" alt="Biome Balance" />
                    </div>
                    <div>
                      <h3>Biome Balance</h3>
                      <span>Foundational gut health · 500mg GTB™</span>
                    </div>
                  </div>
                  <div className="gs-product-actions">
                    <button
                      type="button"
                      className="gs-btn-primary"
                      onClick={() => {
                        addToCart(1, 1);
                        openCartDrawer();
                      }}
                    >
                      Add to cart
                    </button>
                    <a className="gs-btn-secondary" href="/products/biome-balance">
                      See full details
                    </a>
                  </div>
                </div>

                <div className="gs-retake-row">
                  <button type="button" className="gs-retake-btn" onClick={handleRetake}>
                    Retake the quiz
                  </button>
                </div>
              </>
            )}
            </section>
          </div>
        </div>
      </main>

      <footer className="gs-footer">
        <div className="gs-footer-shell">
          <div className="gs-footer-top">
            <div>
              <a href="/" className="gs-footer-logo">
                <img src={logo} alt="" />
                THIRD BIOME
              </a>
              <h2>
                Trust the gut.
                <br />
                <em>Question the noise.</em>
              </h2>
              <p>
                A considered approach to gut care.
                <br />
                Explore GTB™, the formulation and the evidence.
              </p>
            </div>
            <nav aria-label="Gut Score footer navigation">
              <div>
                <h3>SHOP</h3>
                <a href="/products/biome-balance">Biome Balance</a>
                <a href="/#t3b-club">T3B Club</a>
                <a href="/gut-score">Find your starting point</a>
              </div>
              <div>
                <h3>EXPLORE</h3>
                <a href="/about">About Third Biome</a>
                <a href="/journal">Journal</a>
                <a href="https://thirdbiome.com/evidence">The evidence</a>
              </div>
              <div>
                <h3>SUPPORT</h3>
                <a href="https://thirdbiome.com/contact">Contact the team</a>
                <a href="https://thirdbiome.com/account">Track your order</a>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-tabby-chat'))}
                >
                  Ask Tabby
                </button>
              </div>
            </nav>
          </div>
          <div className="gs-footer-bottom">
            <span>© {new Date().getFullYear()} Third Biome</span>
            <div>
              <a href="https://thirdbiome.com/privacy-policy">Privacy</a>
              <a href="https://thirdbiome.com/terms-of-service">Terms</a>
              <a href="#gut-score-top" className="gs-back-top">
                Back to top ↑
              </a>
            </div>
          </div>
        </div>
      </footer>

      <Suspense fallback={null}>
        <TabbyChatWidget />
      </Suspense>
    </div>
  );
}
