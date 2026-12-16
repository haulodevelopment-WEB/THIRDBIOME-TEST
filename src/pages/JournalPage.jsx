import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import imgDigestion from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.48 (3).jpeg';
import imgFeelsOff from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.48 (6).jpeg';
import imgTributyrate from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.48 (1).jpeg';
import imgGutBrain1 from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.48 (5).jpeg';
import imgGutBrain2 from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.48 (10).jpeg';
import imgBloating from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.48 (8).jpeg';
import imgProbiotics from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.49.jpeg';
import imgButyrate from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.49 (1).jpeg';
import imgPostbiotics from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.48 (9).jpeg';
import imgStory from '../assets/images/journal/WhatsApp Image 2026-12-16 at 11.26.48.jpeg';
import './journal-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const FEATURED_ARTICLE = {
  tag: 'Gut Health',
  meta: 'Latest · October 2026',
  title: 'Why Is My Digestion Not Normal? Understanding Gut Bacteria, Fibre and Butyrate',
  summary:
    'Digestive discomfort can have many causes. Discover how gut bacteria, dietary fibre, fermentation and butyrate interact to influence digestion, and learn practical ways to support a healthy gut environment.',
  href: 'https://thirdbiome.com/journal/why-is-my-digestion-not-normal-understanding-gut-bacteria-fibre-and-butyrate-6ad5eb4222a4d',
  image: imgDigestion,
};

const SPOTLIGHT_ARTICLES = [
  {
    tag: 'Gut Health',
    title: 'Why Does Your Gut Feel “Off”? Understanding Gut Microbes, Fermentation and Butyrate',
    summary:
      'Why does your gut feel “off” even when you eat well? Explore how gut microbes, fermentation, fibre, transit time and butyrate influence digestion and gut health.',
    readTime: '12 min',
    date: 'October 2026',
    href: 'https://thirdbiome.com/journal/why-does-your-gut-feel-off-understanding-gut-microbes-fermentation-and-butyrate-6ac49d62eac2b',
    image: imgFeelsOff,
  },
  {
    tag: 'Gut Health',
    title:
      'How Does Microencapsulated Tributyrate Work? The Science Behind Colon-Targeted Butyrate Delivery',
    summary:
      'Learn how tributyrate delivers a butyrate precursor through the upper digestive tract to the colon, why microencapsulation matters, and what clinical evidence shows.',
    readTime: '7 min',
    date: 'September 2026',
    href: 'https://thirdbiome.com/journal/how-does-microencapsulated-tributyrate-work-the-science-behind-colon-targeted-butyrate-delivery-6aa292f9671c3',
    image: imgTributyrate,
  },
];

const ARCHIVE_ARTICLES = [
  {
    tag: 'Gut Health',
    title:
      'How Your Gut Talks to Your Brain: The Science Behind the Gut-Brain Axis, Mood & Mental Well-being',
    summary:
      'Discover how gut microbes, butyrate, dietary fibre, stress, sleep and the gut barrier interact across the gut-brain axis.',
    readTime: '5 min',
    date: 'September 2026',
    href: 'https://thirdbiome.com/journal/how-your-gut-talks-to-your-brain-the-science-behind-the-gut-brain-axis-mood-mental-well-being-6a990e2abee9a',
    image: imgGutBrain1,
  },
  {
    tag: 'Gut Health',
    title: 'The Gut-Brain Axis: How Your Gut Controls Your Mood, Focus, and Energy',
    summary:
      "Brain fog, mood crashes, and afternoon fatigue may be gut issues. Here's the complete science of the gut-brain axis.",
    readTime: '8 min',
    date: 'March 2026',
    href: 'https://thirdbiome.com/journal/the-gut-brain-axis-how-your-gut-controls-your-mood-focus-and-energy-69e07cdf5f638',
    image: imgGutBrain2,
  },
  {
    tag: 'Gut Health',
    title: "Feeling bloated after every meal? Discover What's Really Happening in Your Gut",
    summary:
      "If you're bloated after meals — even healthy ones — the problem is your gut microbiome. Here's the postbiotic science.",
    readTime: '7 min',
    date: 'March 2026',
    href: 'https://thirdbiome.com/journal/feeling-bloated-after-every-meal-discover-whats-really-happening-in-your-gut-69de01e154f1f',
    image: imgBloating,
  },
  {
    tag: 'Gut Health',
    title: 'Why Probiotics Fail 50% of the Time—And the Postbiotic Fix',
    summary:
      'Why probiotics often underdeliver for Indian guts — and what postbiotics like Third Biome GTB do differently.',
    readTime: '7 min',
    date: 'March 2026',
    href: 'https://thirdbiome.com/journal/why-probiotics-fail-50-of-the-time-and-the-postbiotic-fix-69dce39a23064',
    image: imgProbiotics,
  },
  {
    tag: 'Gut Health',
    title: 'What Is Butyrate? The Gut Molecule Every Indian Needs to Know',
    summary:
      'The complete guide to butyrate, why urban Indians are deficient, and how Third Biome GTB delivers it.',
    readTime: '8 min',
    date: 'March 2026',
    href: 'https://thirdbiome.com/journal/what-is-butyrate-the-gut-molecule-every-indian-needs-to-know-69ce31638e938',
    image: imgButyrate,
  },
  {
    tag: 'Gut Health',
    title:
      'Postbiotics vs Probiotics vs Prebiotics: What’s the Difference and Which One Does Your Gut Actually Need?',
    summary:
      'Learn what each one does, how they work together, and how to choose the right approach for your gut health.',
    readTime: '9 min',
    date: 'March 2026',
    href: 'https://thirdbiome.com/journal/postbiotic-vs-probiotic-what-the-science-really-says-in-2026-69ccc3587c9d1',
    image: imgPostbiotics,
  },
  {
    tag: 'Gut Health',
    title: "Third Biome: The Complete Story of India's First Patented Postbiotic Brand",
    summary:
      "Meet Third Biome — India's first patented postbiotic brand, founded in Chennai by Aeobiome Healthcare.",
    readTime: '7 min',
    date: 'March 2026',
    href: 'https://thirdbiome.com/journal/third-biome-indias-first-patented-postbiotic-brand-the-full-story-69c64025902e7',
    image: imgStory,
  },
  {
    tag: 'Gut Health',
    title: 'Understanding Postbiotics: India’s Comprehensive Scientific Guide',
    summary:
      'Explore the science of postbiotics, how butyrate supports colonocytes, and what makes precision delivery different.',
    readTime: '8 min',
    date: 'March 2026',
    href: 'https://thirdbiome.com/journal/what-is-a-postbiotic-indias-complete-scientific-guide-69ba2c31ea051',
    image: imgPostbiotics,
  },
];

export default function JournalPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Journal | Third Biome';
    return () => {
      document.title = oldTitle;
    };
  }, []);

  const handleGuideSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="journal-page">
      <Header />
      <main>
        <section className="jn-hero" id="journal-top">
          <div className="jn-shell">
            <p className="jn-kicker">GUT SCIENCE, PLAINLY</p>
            <h1>
              The <em>Third Biome</em> Journal.
            </h1>
            <p className="jn-hero-lead">
              Plain-English gut science, honest takes on the supplement industry, and real stories
              from the T3B community. Published when we have something worth saying.
            </p>
          </div>
        </section>

        <section className="jn-featured-section" aria-label="Featured article">
          <div className="jn-shell">
            <a className="jn-featured-card" href={FEATURED_ARTICLE.href}>
              <div className="jn-featured-media">
                <img src={FEATURED_ARTICLE.image} alt={FEATURED_ARTICLE.title} />
              </div>
              <div className="jn-featured-body">
                <div className="jn-meta-row">
                  <span className="jn-badge">{FEATURED_ARTICLE.tag}</span>
                  <span>{FEATURED_ARTICLE.meta}</span>
                </div>
                <h2>{FEATURED_ARTICLE.title}</h2>
                <p>{FEATURED_ARTICLE.summary}</p>
                <span className="jn-read-btn">Read the article →</span>
              </div>
            </a>
          </div>
        </section>

        <section className="jn-spotlight-section" aria-label="Spotlight articles">
          <div className="jn-shell">
            <div className="jn-spotlight-grid">
              {SPOTLIGHT_ARTICLES.map((article) => (
                <a className="jn-spotlight-card" href={article.href} key={article.href}>
                  <div className="jn-spotlight-media">
                    <img src={article.image} alt={article.title} loading="lazy" />
                  </div>
                  <div className="jn-spotlight-body">
                    <div className="jn-meta-row">
                      <span className="jn-badge">{article.tag}</span>
                      <span>
                        {article.readTime} · {article.date}
                      </span>
                    </div>
                    <h3>{article.title}</h3>
                    <p>{article.summary}</p>
                    <span className="jn-inline-link">Read article →</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="jn-archive-section" aria-label="All journal articles">
          <div className="jn-shell">
            <div className="jn-archive-head">
              <p className="jn-kicker">MORE FROM THE JOURNAL</p>
              <h2>Deep dives &amp; clinical explainers</h2>
            </div>
            <div className="jn-archive-grid">
              {ARCHIVE_ARTICLES.map((article) => (
                <a className="jn-horiz-card" href={article.href} key={article.href}>
                  <div className="jn-horiz-media">
                    <img src={article.image} alt={article.title} loading="lazy" />
                  </div>
                  <div className="jn-horiz-body">
                    <div className="jn-meta-row">
                      <span className="jn-badge">{article.tag}</span>
                      <span>
                        {article.readTime} · {article.date}
                      </span>
                    </div>
                    <h3>{article.title}</h3>
                    <p>{article.summary}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="jn-guide-section" aria-label="Free Beginner's Guide">
          <div className="jn-shell">
            <div className="jn-guide-box">
              <div className="jn-guide-copy">
                <p className="jn-kicker">FREE GUIDE + MONTHLY LETTER</p>
                <h2>
                  Get The Beginner&apos;s Guide to <em>Postbiotics</em>, free.
                </h2>
                <p>
                  Plain-English gut science, the GTB™ mechanism explained, and a 30-day protocol
                  starter.
                </p>
                <div className="jn-guide-pill">
                  Free: The Beginner&apos;s Guide to Postbiotics{' '}
                  <span>PDF · 18 pages · plain English</span>
                </div>
              </div>

              <div className="jn-guide-form">
                {submitted ? (
                  <div className="jn-guide-success">
                    Check your inbox ({email}) — your 18-page Beginner&apos;s Guide to Postbiotics
                    is on its way.
                  </div>
                ) : (
                  <form onSubmit={handleGuideSubmit} noValidate>
                    <div className="jn-guide-input-row">
                      <input
                        type="email"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        aria-label="Email address for free guide"
                      />
                      <button type="submit">Get it free →</button>
                    </div>
                    {error && <p className="jn-guide-error">{error}</p>}
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="jn-footer">
        <div className="jn-shell">
          <div className="jn-footer-top">
            <div>
              <a href="/" className="jn-footer-logo">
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
            <nav aria-label="Journal footer navigation">
              <div>
                <h3>SHOP</h3>
                <a href="/products/biome-balance">Biome Balance</a>
                <a href="/#t3b-club">T3B Club</a>
                <a href="/#gut-quiz">Find your starting point</a>
              </div>
              <div>
                <h3>EXPLORE</h3>
                <a href="/about">About Third Biome</a>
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
          <div className="jn-footer-bottom">
            <span>© {new Date().getFullYear()} Third Biome</span>
            <div>
              <a href="https://thirdbiome.com/privacy-policy">Privacy</a>
              <a href="https://thirdbiome.com/terms-of-service">Terms</a>
              <a href="#journal-top" className="jn-back-top">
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
