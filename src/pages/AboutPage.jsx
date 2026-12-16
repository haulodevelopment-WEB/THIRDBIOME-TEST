import { lazy, Suspense, useEffect } from 'react';
import Header from '../components/Header.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './about-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const RECEIPTS = [
  ['Facility', 'US FDA-registered, WHO-GMP, ISO, HACCP, Halal'],
  ['Trial', 'CTRI-registered, randomised, double-blinded RCT'],
  ['Active', 'GRAS-status butyrate / tributyrin'],
  ['IP', 'Proprietary technology'],
];

const PEOPLE = [
  {
    initial: 'J',
    name: 'Jayavardhini',
    role: 'Founder & CEO',
    bio: 'A builder who saw a category-sized problem, gut health with no real postbiotic answer in India, and decided to build the solution from scratch. Leads product vision, brand, and the T3B Club stewardship model. Firm believer in doing fewer things properly.',
  },
  {
    initial: 'A',
    name: 'Dr. Ariarasudhan',
    role: 'Clinical Lead & Co-founder',
    bio: "The clinical mind behind Thirdbiome GTB™. Designed the formulation, led the CTRI-registered RCT, and ensures every claim is backed by science he'd stake his name on. Spends most of his time on the gut-brain and gut-skin evidence base.",
  },
];

const VALUES = [
  [
    '01 · Honesty',
    'We publish our limits.',
    'Our RCT had no placebo arm. We say so. Our case studies are single-participant. We say so. You can fact-check everything.',
  ],
  [
    '02 · Science',
    'Mechanism first, marketing second.',
    "We don't claim benefits we can't explain at the molecular level. Butyrate → colonocytes → tight junctions → immune calm.",
  ],
  [
    '03 · Simplicity',
    'One honest ingredient.',
    'Thirdbiome GTB™, 500 mg. One ingredient. Less is more when less is actually better.',
  ],
  [
    '04 · Stewardship',
    'We follow you through it.',
    "The T3B Club isn't just a subscription, it's a 30-day protocol with weekly check-ins and doctor access.",
  ],
  [
    '05 · India',
    'Made here, for here.',
    "Formulated by Indian doctors, manufactured in an Indian facility that's US FDA-registered. Building a category India deserves.",
  ],
  [
    '06 · Patience',
    'Gut repair takes a season.',
    "We'd rather tell you the truth about timelines than sell you a quick fix. Most feel a shift by week two. Full picture is month three.",
  ],
];

const RESEARCH_LINKS = [
  [
    'Scientific Publications',
    'Peer-reviewed case series and narrative reviews.',
    'https://thirdbiome.com/scientific-publications',
  ],
  [
    'Clinical Evidence',
    'CTRI-registered trial and cohort disclosures.',
    'https://thirdbiome.com/evidence',
  ],
  [
    'Postbiotic Science',
    'How Thirdbiome GTB™ works in the gut.',
    'https://thirdbiome.com/science',
  ],
];

export default function AboutPage() {
  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'About | Third Biome';
    return () => {
      document.title = oldTitle;
    };
  }, []);

  return (
    <div className="about-page">
      <Header />
      <main>
        <section className="ab-hero" id="about-top">
          <div className="ab-shell">
            <p className="ab-kicker">01 / INDIA&apos;S FIRST POSTBIOTIC BRAND</p>
            <h1>
              Meet <em>Third Biome.</em>
            </h1>
            <p className="ab-hero-lead">
              We built the category India didn&apos;t have, formulated by doctors, tested in a
              registered trial, made in a US FDA-registered facility.
            </p>
            <div className="ab-quote-card">
              <blockquote>
                &ldquo;Gut health is full of hype, strain counts no one can verify, mood claims
                with no mechanism. We&apos;re building the opposite: a brand you can
                fact-check.&rdquo;
              </blockquote>
            </div>
          </div>
        </section>

        <section className="ab-section">
          <div className="ab-shell ab-why-grid">
            <div>
              <p className="ab-kicker">02 / WHY WE BUILT THIS</p>
              <h2 className="ab-h2">
                We&apos;d rather be <em>right</em> than loud.
              </h2>
            </div>
            <div className="ab-why-copy">
              <p>
                India&apos;s gut health market is flooded with probiotics, most competing on strain
                counts, most dying in your stomach before they reach where they&apos;re needed. We
                saw a category-sized gap and a body of published science on butyrate that no Indian
                brand had touched.
              </p>
              <p>
                Thirdbiome GTB™ is the result: India&apos;s first proprietary postbiotic of its
                kind, designed to deliver butyrate directly to the colon using precision
                microencapsulation. We ran a double-blinded trial before we ran ads. We publish
                its limits, not just its wins.
              </p>
              <div className="ab-why-highlight">
                No celebrity endorsements. No 12-step supplement routines. One honest capsule a day.
              </div>
            </div>
          </div>

          <div className="ab-shell ab-receipts-block">
            <div className="ab-receipts-box">
              <div className="ab-receipts-head">
                <p className="ab-kicker">BUILT TO BE FACT-CHECKED</p>
                <h2 className="ab-receipts-title">The receipts.</h2>
              </div>
              <div className="ab-receipts-grid">
                {RECEIPTS.map(([label, value]) => (
                  <article className="ab-receipt-card" key={label}>
                    <span>{label}</span>
                    <p>{value}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="ab-section ab-people-section">
          <div className="ab-shell">
            <p className="ab-kicker">03 / THE PEOPLE</p>
            <h2 className="ab-h2">
              Who <em>built it.</em>
            </h2>
            <div className="ab-people-grid">
              {PEOPLE.map((person) => (
                <article className="ab-person-card" key={person.name}>
                  <div className="ab-person-head">
                    <span className="ab-person-avatar" aria-hidden="true">
                      {person.initial}
                    </span>
                    <div>
                      <h3>{person.name}</h3>
                      <span>{person.role}</span>
                    </div>
                  </div>
                  <p>{person.bio}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ab-section ab-values-section">
          <div className="ab-shell">
            <p className="ab-kicker">04 / WHAT DRIVES EVERYTHING</p>
            <h2 className="ab-h2">
              Six things we <em>stand for.</em>
            </h2>
            <div className="ab-values-grid">
              {VALUES.map(([tag, title, body]) => (
                <article className="ab-value-card" key={tag}>
                  <span className="ab-value-tag">{tag}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ab-section">
          <div className="ab-shell">
            <div className="ab-org-card">
              <p className="ab-kicker">05 / VERIFIED ORGANIZATION</p>
              <h2>Who is behind Third Biome?</h2>
              <p>
                Third Biome is operated by Aeobiome Healthcare in Chennai, India, founded to
                develop doctor-formulated, evidence-led postbiotic supplements.
              </p>
              <p>
                Our scientific publications and clinical framework involve medical and research
                contributors including Dr. Naresh Kumar, Dr. V. Ariarasudhan, and Jayavardhini S.
              </p>
            </div>
          </div>
        </section>

        <section className="ab-section">
          <div className="ab-shell">
            <p className="ab-kicker">06 / CONNECTED RESEARCH</p>
            <h2 className="ab-h2">
              Explore our <em>research &amp; publications</em>
            </h2>
            <div className="ab-research-grid">
              {RESEARCH_LINKS.map(([title, body, href]) => (
                <a className="ab-research-card" href={href} key={title}>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                  <strong>Read more →</strong>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="ab-section ab-cta-section">
          <div className="ab-shell">
            <div className="ab-cta-box">
              <div>
                <p className="ab-kicker">JOIN THE MOVEMENT</p>
                <h2 className="ab-h2" style={{ marginBottom: 0 }}>
                  Trust the gut. <em>Question the noise.</em>
                </h2>
              </div>
              <div className="ab-cta-actions">
                <a className="ab-btn-primary" href="/products/biome-balance">
                  Shop Biome Balance →
                </a>
                <a className="ab-btn-secondary" href="/#buy">
                  Explore T3B Club
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="ab-footer">
        <div className="ab-shell">
          <div className="ab-footer-top">
            <div>
              <a href="/" className="ab-footer-logo">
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
            <nav aria-label="About footer navigation">
              <div>
                <h3>SHOP</h3>
                <a href="/products/biome-balance">Biome Balance</a>
                <a href="/#t3b-club">T3B Club</a>
                <a href="/#gut-quiz">Find your starting point</a>
              </div>
              <div>
                <h3>EXPLORE</h3>
                <a href="/#how-it-works">How it works</a>
                <a href="https://thirdbiome.com/evidence">The evidence</a>
                <a href="https://thirdbiome.com/scientific-publications">Publications</a>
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
          <div className="ab-footer-bottom">
            <span>© {new Date().getFullYear()} Third Biome</span>
            <div>
              <a href="https://thirdbiome.com/privacy-policy">Privacy</a>
              <a href="https://thirdbiome.com/terms-of-service">Terms</a>
              <a href="#about-top" className="ab-back-top">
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
