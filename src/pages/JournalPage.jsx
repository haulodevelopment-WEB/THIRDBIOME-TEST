import { useSubmission } from '../api/useSubmission.js';
import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import imgDigestion from '../assets/images/journal/digestion-off-science.png';
import imgFeelsOff from '../assets/images/journal/why-gut-feels-off-woman.png';
import imgTributyrate from '../assets/images/journal/microencapsulated-tributyrate.png';
import imgGutBrain1 from '../assets/images/journal/gut-brain-connection.png';
import imgGutBrain2 from '../assets/images/journal/why-gut-affects-mood.png';
import imgBloating from '../assets/images/journal/why-gut-feels-off-colon.png';
import imgProbiotics from '../assets/images/journal/probiotics-fail-postbiotic-fix.png';
import imgButyrate from '../assets/images/journal/butyrate-secret-weapon.png';
import imgPostbiotics from '../assets/images/journal/complete-guide-postbiotics.png';
import imgStory from '../assets/images/journal/third-biome-story.png';
import './journal-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const FEATURED_ARTICLE = {
  tag: 'Gut Health',
  meta: 'Latest · October 2026',
  title: 'Why Is My Digestion Not Normal? Understanding Gut Bacteria, Fibre and Butyrate',
  summary:
    'Digestive discomfort can have many causes. Discover how gut bacteria, dietary fibre, fermentation and butyrate interact to influence digestion, and learn practical ways to support a healthy gut environment.',
  href: '/journal/why-is-my-digestion-not-normal',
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
    href: '/journal/why-does-your-gut-feel-off',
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
    href: '/journal/how-does-microencapsulated-tributyrate-work',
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
    href: '/journal/how-your-gut-talks-to-your-brain',
    image: imgGutBrain1,
  },
  {
    tag: 'Gut Health',
    title: 'The Gut-Brain Axis: How Your Gut Controls Your Mood, Focus, and Energy',
    summary:
      "Brain fog, mood crashes, and afternoon fatigue may be gut issues. Here's the complete science of the gut-brain axis.",
    readTime: '8 min',
    date: 'March 2026',
    href: '/journal/the-gut-brain-axis-mood-focus-energy',
    image: imgGutBrain2,
  },
  {
    tag: 'Gut Health',
    title: "Feeling bloated after every meal? Discover What's Really Happening in Your Gut",
    summary:
      "If you're bloated after meals — even healthy ones — the problem is your gut microbiome. Here's the postbiotic science.",
    readTime: '7 min',
    date: 'March 2026',
    href: '/journal/feeling-bloated-after-every-meal',
    image: imgBloating,
  },
  {
    tag: 'Gut Health',
    title: 'Why Probiotics Fail 50% of the Time—And the Postbiotic Fix',
    summary:
      'Why probiotics often underdeliver for Indian guts — and what postbiotics like Third Biome GTB do differently.',
    readTime: '7 min',
    date: 'March 2026',
    href: '/journal/why-probiotics-fail-and-the-postbiotic-fix',
    image: imgProbiotics,
  },
  {
    tag: 'Gut Health',
    title: 'What Is Butyrate? The Gut Molecule Every Indian Needs to Know',
    summary:
      'The complete guide to butyrate, why urban Indians are deficient, and how Third Biome GTB delivers it.',
    readTime: '8 min',
    date: 'March 2026',
    href: '/journal/what-is-butyrate',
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
    href: '/journal/postbiotics-vs-probiotics-vs-prebiotics',
    image: imgPostbiotics,
  },
  {
    tag: 'Gut Health',
    title: "Third Biome: The Complete Story of India's First Patented Postbiotic Brand",
    summary:
      "Meet Third Biome — India's first patented postbiotic brand, founded in Chennai by Aeobiome Healthcare.",
    readTime: '7 min',
    date: 'March 2026',
    href: '/journal/third-biome-story',
    image: imgStory,
  },
  {
    tag: 'Gut Health',
    title: 'Understanding Postbiotics: India’s Comprehensive Scientific Guide',
    summary:
      'Explore the science of postbiotics, how butyrate supports colonocytes, and what makes precision delivery different.',
    readTime: '8 min',
    date: 'March 2026',
    href: '/journal/understanding-postbiotics',
    image: imgPostbiotics,
  },
];

export default function JournalPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { busy, error, setError, send } = useSubmission();
  const [unsubscribe, setUnsubscribe] = useState(false);

  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Journal | Third Biome';
    return () => {
      document.title = oldTitle;
    };
  }, []);

  const handleGuideSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    const data = { email: email.trim() };
    if (!unsubscribe) data.email_marketing = true;
    if (await send(unsubscribe ? 'unsubscribe' : 'newsletter', data)) setSubmitted(true);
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

        <section className="jn-guide-section" aria-label="Newsletter">
          <div className="jn-shell">
            <div className="jn-guide-box">
              <div className="jn-guide-copy">
                <p className="jn-kicker">MONTHLY LETTER</p>
                <h2>Stay curious about <em>gut health.</em></h2>
                <p>Get gut science, product news and offers by email.</p>
                <div className="jn-guide-pill">Third Biome newsletter <span>Free · Unsubscribe anytime</span></div>
              </div>

              <div className="jn-guide-form">
                {submitted ? (
                  <div className="jn-guide-success">
                    <span role="status">{unsubscribe ? 'If this email was subscribed, marketing emails have been turned off.' : 'Thanks! Your subscription request was received.'}</span>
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
                        aria-label="Newsletter email address"
                      />
                      <button disabled={busy} type="submit">{unsubscribe ? 'Unsubscribe' : 'Subscribe →'}</button>
                    </div>
                    <button type="button" disabled={busy} style={{ background: 'none', border: 0, color: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}
                      onClick={() => { setUnsubscribe(!unsubscribe); setError(''); }}>
                      {unsubscribe ? 'Back to signup' : 'Unsubscribe from marketing emails'}
                    </button>
                    {error && <p role="alert" className="jn-guide-error">{error}</p>}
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
