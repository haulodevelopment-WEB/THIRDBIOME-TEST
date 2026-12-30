import { useCatalogue } from '../api/catalogue.js';
import { formatINR } from '../utils/cartStore.js';
import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import moleculeImg from '../assets/images/7th-Section-Molecule.webp';
import packImg from '../assets/images/biome-balance-pack.webp';
import './science-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const HERO_STATS = [
  ['+74%', 'Stool Butyrate Increase'],
  ['45 Days', 'Clinical Study Duration'],
  ['500 mg', 'Micro-Encapsulated GTB™'],
  ['100%', 'Gastric Acid Protected'],
];

const MECHANISM_STEPS = [
  {
    num: '01',
    title: 'Micro-Encapsulation Core',
    body: '500 mg of Glyceryl Tributyrate is stabilised within a protective matrix.',
  },
  {
    num: '02',
    title: 'Gastric Acid Bypass',
    body: 'The vegetarian HPMC capsule is designed to remain intact through stomach acidity.',
  },
  {
    num: '03',
    title: 'Colonic Release & Absorption',
    body: 'Colonic lipases break down tributyrate, releasing three butyrate molecules.',
  },
];

const TRIAL_DETAILS = [
  ['Trial Registry ID', 'CTRI/2025/09/094597'],
  ['Trial Duration', '45 days'],
  ['Study Format', 'Randomised, Double-Blind'],
  ['Primary Endpoint', '+74% Stool Butyrate'],
];

const ENDPOINTS = [
  {
    num: '01',
    metric: '+74%',
    meter: '74%',
    tag: '+74% SCFA Concentration',
    title: 'Stool Butyrate',
    body: 'Increase in short-chain fatty acid concentration measured in the GTB™ arm across the 45-day protocol.',
  },
  {
    num: '02',
    metric: 'DSSI ↓',
    meter: '82%',
    tag: 'GI Symptom Tracking',
    title: 'Digestive Symptom Score Index',
    body: 'Reported improvement in occasional bloating, irregularity and abdominal heaviness.',
  },
  {
    num: '03',
    metric: 'Vitality ↑',
    meter: '78%',
    tag: 'Systemic Vitality',
    title: 'Energy & Sleep',
    body: 'Improvements in perceived vitality and restorative rest alongside gut-barrier support.',
  },
];

const COMPARISON_ROWS = [
  {
    dimension: 'Biological Nature',
    probiotics: 'Live bacterial cultures (CFUs)',
    prebiotics: 'Indigestible plant fibers & sugars',
    gtb: 'Pure, defined postbiotic metabolite',
  },
  {
    dimension: 'Gastric Acid Stability',
    probiotics: 'High die-off in stomach acid',
    prebiotics: 'Resistant, but causes early gas',
    gtb: '100% pH-protected targeted delivery',
  },
  {
    dimension: 'Action Mechanism',
    probiotics: 'Must survive & colonize (days to weeks)',
    prebiotics: 'Fermented by existing gut flora',
    gtb: 'Direct, immediate fuel for gut lining',
  },
  {
    dimension: 'Side Effects & Gas',
    probiotics: 'Frequent bloating & CFU volatility',
    prebiotics: 'High incidence of excess gas',
    gtb: 'Zero fermentation, zero bloating',
  },
  {
    dimension: 'Shelf Stability',
    probiotics: 'Heat-sensitive, requires refrigeration',
    prebiotics: 'Shelf-stable',
    gtb: 'Room temperature stable, 24-mo potency',
  },
];

const QUALITY_STANDARDS = [
  {
    num: '01',
    title: 'US FDA-Registered Facility',
    body: 'Manufacturing in a registered facility.',
  },
  {
    num: '02',
    title: 'WHO-GMP Certified',
    body: 'Quality assurance protocols.',
  },
  {
    num: '03',
    title: '100% Vegetarian HPMC',
    body: 'Plant-derived vegetarian capsules.',
  },
  {
    num: '04',
    title: 'Third-Party Lab Tested',
    body: 'Independent verification of potency and microbiological purity.',
  },
];

const SCIENTIFIC_FAQS = [
  {
    q: '1. What are postbiotics?',
    a: 'Postbiotics are bioactive microbial metabolites—such as short-chain fatty acids—produced during healthy gut fermentation. Unlike live probiotics that must survive stomach acid and compete to colonise the gut, postbiotics deliver the finished functional compound directly.',
  },
  {
    q: '2. What is butyrate and what is its role in gut health?',
    a: 'Butyrate is a four-carbon short-chain fatty acid and the primary energy source for colonocytes (the cells lining your colon). It helps fuel epithelial barrier repair, supports tight-junction integrity, modulates local immune signalling, and participates in gut-brain communication.',
  },
  {
    q: '3. How does GTB™ differ from standard probiotic supplements?',
    a: 'Standard probiotics rely on live bacterial strains surviving gastric acid, heat, and colonisation resistance. Thirdbiome GTB™ (micro-encapsulated glyceryl tributyrate) delivers a defined, shelf-stable postbiotic precursor directly to the colon without requiring bacterial survival or fermentation.',
  },
  {
    q: '4. What does clinical research say about ThirdBiome GTB™ and its limits?',
    a: 'In our CTRI-registered, 45-day randomised double-blinded human study (CTRI/2025/09/094597), the GTB™ arm raised stool butyrate by +74% and showed improvements across digestive comfort, energy, and sleep domains. Study limits—including cohort size and protocol boundaries—are openly disclosed.',
  },
  {
    q: '5. When is the best time of day to take Biome Balance?',
    a: 'Take one 500 mg vegetarian HPMC capsule daily with water, ideally alongside a meal at a consistent time each day to support steady colonic butyrate availability.',
  },
  {
    q: '6. Can I take Biome Balance alongside other vitamins or medications?',
    a: 'Biome Balance is a defined postbiotic formulation designed to fit smoothly into daily routines. If you take prescription medications, are pregnant or nursing, or manage a diagnosed medical condition, consult your physician before combining supplements.',
  },
  {
    q: '7. How long does it take to see results?',
    a: 'In our T3B Club cohorts and 45-day clinical study protocol, many participants noticed calmer digestion within the first two weeks, with deeper gut-lining and regularity support building consistently across 30 to 45 days of daily use.',
  },
];

export default function SciencePage() {
  const { status, packs } = useCatalogue();
  const bundle = status === 'ready' ? packs.find(pack => pack.bottles === 3) : null;
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Science & Clinical Validation | Third Biome';
  }, []);

  return (
    <div className="sci-page" id="science-top">
      <Header />

      <main className="sci-main">
        {/* Section 01 – Hero / Clinical Validation */}
        <section className="sci-hero" aria-labelledby="sci-hero-title">
          <div className="sci-shell">
            <div className="sci-hero-copy">
              <span className="sci-eyebrow">01 / Clinical Validation</span>
              <h1 id="sci-hero-title">
                Clinical Validation of <span>Thirdbiome Postbiotic.</span>
              </h1>
              <p className="sci-hero-desc">
                Biome Balance delivers 500 mg of micro-encapsulated GTB™ directly to the colon,
                bypassing upper stomach acids to fuel the epithelial gut lining and elevate
                short-chain fatty acids.
              </p>
              <div className="sci-hero-links">
                <a href="#how-it-works" className="sci-btn-primary">
                  How it works →
                </a>
                <a href="#study-summary" className="sci-btn-ghost">
                  Study summary
                </a>
              </div>
            </div>

            <div className="sci-stats-grid" aria-label="Key clinical statistics">
              {HERO_STATS.map(([val, label]) => (
                <div className="sci-stat-card" key={label}>
                  <span className="sci-stat-val">{val}</span>
                  <span className="sci-stat-label">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 02 – How GTB™ Works */}
        <section className="sci-section" id="how-it-works" aria-labelledby="sci-how-title">
          <div className="sci-shell">
            <div className="sci-section-head">
              <span className="sci-eyebrow">02 / How GTB™ Works</span>
              <h2 id="sci-how-title">A Defined Molecule. A Targeted Delivery Architecture.</h2>
              <p>
                Unlike live bacteria that may perish in gastric acid, GTB™ uses specialised
                micro-encapsulation to navigate the upper gastrointestinal tract and release
                butyrate in the colon.
              </p>
            </div>

            <div className="sci-steps-grid">
              {MECHANISM_STEPS.map((step, idx) => (
                <button
                  type="button"
                  key={step.num}
                  className={`sci-step-card${activeStep === idx ? ' is-active' : ''}`}
                  onClick={() => setActiveStep(idx)}
                >
                  <span className="sci-step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </button>
              ))}
            </div>

            <div className="sci-tributyrate-callout">
              <div>
                <h3>Why Tributyrate Outperforms Raw Sodium Butyrate Salts</h3>
                <p>
                  Standard sodium butyrate salts degrade in the stomach, carry a high sodium
                  burden, and emit an intense odor. Thirdbiome GTB™ binds butyric acid to a natural
                  glycerol backbone, yielding 3x more butyrate per molecule with zero pungent scent
                  and targeted colon delivery.
                </p>
              </div>
              <div className="sci-tributyrate-media">
                <img src={moleculeImg} alt="Glyceryl Tributyrate molecular architecture" />
                <span>3x Butyrate Yield · Zero Odor</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04 – Clinical Trial Verification */}
        <section className="sci-section" id="study-summary" aria-labelledby="sci-trial-title">
          <div className="sci-shell">
            <div className="sci-section-head">
              <span className="sci-eyebrow">04 / Clinical Trial Verification</span>
              <h2 id="sci-trial-title">Randomised, Double-Blinded Human Study.</h2>
              <p>
                A registered human clinical study evaluating the daily 500 mg GTB™ protocol across
                45 days with verified laboratory endpoints.
              </p>
            </div>

            <div className="sci-trial-grid">
              {TRIAL_DETAILS.map(([label, value]) => (
                <div className="sci-trial-card" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 05 – Clinical Endpoints */}
        <section className="sci-section" aria-labelledby="sci-endpoints-title">
          <div className="sci-shell">
            <div className="sci-section-head">
              <span className="sci-eyebrow">05 / Clinical Endpoints</span>
              <h2 id="sci-endpoints-title">Observed Study Results</h2>
            </div>

            <div className="sci-endpoints-grid">
              {ENDPOINTS.map((ep) => (
                <article className="sci-endpoint-card" key={ep.title}>
                  <div className="sci-endpoint-top">
                    <span className="sci-endpoint-num">{ep.num}</span>
                    <span className="sci-endpoint-tag">{ep.tag}</span>
                  </div>
                  <div className="sci-endpoint-metric">{ep.metric}</div>
                  <h3>{ep.title}</h3>
                  <p>{ep.body}</p>
                  <div className="sci-endpoint-bar" aria-hidden="true">
                    <span style={{ width: ep.meter }} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 06 – Postbiotic Science */}
        <section className="sci-section" id="postbiotic-science" aria-labelledby="sci-evolution-title">
          <div className="sci-shell">
            <div className="sci-section-head">
              <span className="sci-eyebrow">06 / Postbiotic Science</span>
              <h2 id="sci-evolution-title">The Evolution of Gut Care</h2>
              <p>Why Postbiotics Are The Next Scientific Frontier.</p>
            </div>

            <div className="sci-table-wrap">
              <table className="sci-table">
                <thead>
                  <tr>
                    <th>Dimension</th>
                    <th>Traditional Probiotics</th>
                    <th>Prebiotic Fibers</th>
                    <th className="is-gtb-col">Third Biome GTB™</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.dimension}>
                      <td>{row.dimension}</td>
                      <td>{row.probiotics}</td>
                      <td>{row.prebiotics}</td>
                      <td className="is-gtb-col">{row.gtb}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sci-mobile-compare" aria-label="Comparison summary">
              {COMPARISON_ROWS.map((row) => (
                <article className="sci-mobile-compare-card" key={row.dimension}>
                  <h3>{row.dimension}</h3>
                  <div className="sci-mobile-compare-row">
                    <span>Traditional Probiotics</span>
                    <strong>{row.probiotics}</strong>
                  </div>
                  <div className="sci-mobile-compare-row">
                    <span>Prebiotic Fibers</span>
                    <strong>{row.prebiotics}</strong>
                  </div>
                  <div className="sci-mobile-compare-row is-gtb">
                    <span>Third Biome GTB™</span>
                    <strong>{row.gtb}</strong>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 07 – Purity & Manufacturing */}
        <section className="sci-section" aria-labelledby="sci-purity-title">
          <div className="sci-shell">
            <div className="sci-section-head">
              <span className="sci-eyebrow">07 / Purity & Manufacturing</span>
              <h2 id="sci-purity-title">Clean Standards. Pharmaceutical-Grade Precision.</h2>
              <p>
                Formulated under international quality benchmarks, with batch testing for potency,
                identity and heavy-metal purity.
              </p>
            </div>

            <div className="sci-standards-grid">
              {QUALITY_STANDARDS.map((item) => (
                <article className="sci-standard-card" key={item.num}>
                  <span className="sci-standard-num">STANDARD {item.num}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 08 – Safety & Scientific FAQs */}
        <section className="sci-section" aria-labelledby="sci-faq-title">
          <div className="sci-shell">
            <div className="sci-section-head">
              <span className="sci-eyebrow">08 / Safety & Scientific FAQs</span>
              <h2 id="sci-faq-title">Frequently Asked Scientific Questions</h2>
            </div>

            <div className="sci-faq-list">
              {SCIENTIFIC_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div className={`sci-faq-item${isOpen ? ' is-open' : ''}`} key={item.q}>
                    <button
                      type="button"
                      className="sci-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="sci-faq-icon" aria-hidden="true">
                        +
                      </span>
                    </button>
                    {isOpen && <div className="sci-faq-body">{item.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Start Your Protocol */}
        <section className="sci-section" aria-labelledby="sci-cta-title">
          <div className="sci-shell">
            <div className="sci-cta-box">
              <div>
                <span className="sci-eyebrow">Start Your Protocol</span>
                <h2 id="sci-cta-title">Experience the Science of Biome Balance</h2>
                <p>
                  One daily capsule. 500 mg micro-encapsulated GTB™. Backed by registered clinical
                  data.
                </p>
                <div className="sci-cta-checks">
                  {bundle?.shipping === 0 && <span>✓ Free standard shipping</span>}
                  <span>✓ One-time order</span>
                </div>
                <div className="sci-cta-offer">
                  <div className="sci-cta-price-block">
                    <span className="sci-cta-plan">3-Month Gut Reset Protocol</span>
                    <div className="sci-cta-prices">
                      <strong>{bundle?.available ? formatINR(bundle.price) : status === 'loading' ? 'Loading…' : 'Unavailable'}</strong>
                      {bundle?.available && bundle.original && <del>{formatINR(bundle.original)}</del>}
                    </div>
                  </div>
                  <a href={bundle?.available ? '/products/biome-balance?variant=' + bundle.id : '/products/biome-balance'} className="sci-btn-primary">
                    Start my gut reset →
                  </a>
                </div>
              </div>

              <div className="sci-cta-pack">
                <img src={packImg} alt="Biome Balance 3-Month Gut Reset pack" />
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
