import ReviewDecision from '../components/ReviewDecision.jsx';
import { readReviews } from '../api/engagement.js';
import { useEffect, useRef, useState, Suspense, lazy } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ShopReviews from '../components/ShopReviews.jsx';
import TabbyChatWidget from '../components/TabbyChatWidget.jsx';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from '../components/ArrowIcon.jsx';
import { addToCart, openCartDrawer } from '../utils/cartStore.js';
import logo from '../assets/images/Brand-LOGO.webp';
import capsule from '../assets/images/gtb-glass-capsule.webp';
import tabbyFaceImg from '../assets/images/tabby-face.webp';
import './shop-page.css';

const TransitMascot3D = lazy(() => import('../components/TransitMascot3D.jsx'));

import { currentPack, initialPack, imageFallback, useCatalogue, refreshCatalogue } from '../api/catalogue.js';
import { formatINR as money } from '../utils/cartStore.js';

const jobs = [
  ['01', 'Support for the gut lining.', 'Butyrate plays a role in the intestinal barrier—the lining between your gut and the rest of your body.'],
  ['02', 'Fuel for colon cells.', 'Cells lining the colon use butyrate as an energy source. GTB™ is a formulation designed to provide a source of butyrate.'],
  ['03', 'A role in gut signalling.', 'Butyrate is involved in cellular communication in the gut. Explore the research to understand the mechanisms and their limits.'],
];
const timeline = [
  ['START HERE', 'Find your moment.', 'Follow the directions on your pack or your healthcare professional’s advice. Choose a routine you can follow.'],
  ['WEEK 1', 'Notice your baseline.', 'The brand’s member stories describe early changes in digestive comfort. Your experience may differ; keep track of how you feel.'],
  ['WEEKS 2–4', 'Check in with yourself.', 'Reflect on your digestion and daily routine. Member experiences are self-reported and do not predict your results.'],
  ['45-DAY STUDY', 'Understand the evidence.', 'The registered study reported outcomes over 45 days. Its findings are separate from the member-experience timeline.'],
];
const questions = [
  ['Is this a probiotic?', 'Biome Balance contains GTB™, a glycerol tributyrate formulation designed to provide a source of butyrate. Probiotics contain live microorganisms.'],
  ['When might I notice a difference?', 'Experiences vary. The brand shares member reports of changes over the first few weeks, but these are not guaranteed outcomes or clinical-trial timepoints.'],
  ['Who should speak with a doctor first?', 'If you are pregnant, nursing, taking medicines or managing a medical condition, ask your healthcare professional before starting.'],
  ['Is the bundle a subscription?', 'No. The packs shown here are one-time purchases.'],
  ['How should I take and store it?', 'Follow the dosage and storage directions on your current pack. Contact the Third Biome team if you need help understanding the instructions.'],
  ['Where can I get delivery or return information?', 'Delivery options, current offers and applicable return conditions are confirmed by the official store. Contact its support team for order-specific help.'],
];
const answers = [
  [
    'What is Biome Balance?',
    [
      'A daily precision postbiotic capsule delivering butyrate directly to the colon.',
      'Choose your pack above to see current pricing and availability.',
    ],
    'Choose your pack',
    '#buy',
  ],
  [
    'What are its ingredients and intended purpose?',
    [
      'Each capsule delivers 500 mg Thirdbiome GTB™ (microencapsulated glycerol tributyrate) with a mint-essenced finish.',
      'Supports gut lining integrity, regularity, and occasional bloating relief without live bacterial die-off.',
    ],
    'Explore the formulation',
    '#ingredients',
  ],
  [
    'How should Biome Balance be used?',
    [
      'Take one capsule daily with water, or as directed by your healthcare practitioner.',
      'Consult your doctor before use if pregnant, nursing, medicated, or managing a condition.',
    ],
    'See routine guidance',
    '#routine',
  ],
  [
    'What scientific information supports its formulation?',
    [
      'Supported by a CTRI-registered clinical trial plus peer-reviewed case-series and narrative-review publications on microencapsulated GTB™.',
      'Full study scopes and limitations are documented on our Evidence and Publications pages.',
    ],
    'Explore the research',
    '#research',
  ],
];
const research = [
  ['01', 'Postbiotic Science', 'How microencapsulated GTB™ delivers butyrate to the colon.', '/science'],
  ['02', 'Clinical Evidence', 'CTRI-registered trial overview, outcomes, and limitations.', '/evidence'],
  ['03', 'Scientific Publications', 'Peer-reviewed case series and narrative reviews with DOIs.', '/scientific-publications'],
  ['04', 'Gut Health Journal', 'Evidence-led articles on postbiotics, butyrate, and digestion.', '/journal'],
];
const heroBenefits = [
  'Promotes Healthy Gut Microbiome', 'Relieves Constipation, Bloating & IBS',
  'Strengthens Gut Barrier', 'Improves Gut Immune Function',
  'Promotes Healthy Gut-Skin Axis', 'Maximizes Nutrient Absorption',
];
const heroDetails = [
  ['How do I compare packs?', 'Each pack shows its bottle count, price and current offers. All packs are one-time purchases.'],
  ['Clinically studied benefits', 'The brand reports a 74% increase in stool butyrate in the GTB arm over 45 days, alongside improvements in digestive symptom scores. Study reference: CTRI/2025/09/094597. Read the study design and limitations for context.'],
  ['How to take', 'The official product page lists one to two capsules daily with water, any time of day, with or without food. Follow the directions on your current pack or your healthcare professional’s advice.'],
  ['Ingredients', 'Thirdbiome GTB™ (microencapsulated glyceryl tributyrate), 500 mg. Vegetarian capsule (HPMC). The brand lists manufacture in a US FDA-registered, WHO-GMP facility.'],
];
const studyHighlights = [
  ['Digestive symptoms improved', 'Reported in the 45-day GTB study.'],
  ['Energy and sleep domains improved', 'Reported in the 45-day GTB study.'],
  ['Stool butyrate rose 74%', 'GTB arm, over 45 days.'],
];
function BenefitIcon({ index = 0 }) {
  const paths = [
    <><circle cx="12" cy="12" r="7" /><circle cx="9" cy="10" r="1" /><circle cx="15" cy="13" r="1" /><path d="m11 15 1 1M13 8l1-1M4 4l2 2m12 12 2 2" /></>,
    <><path d="M9 3v5c-5 0-6 9-2 12 4 3 12 0 12-6 0-4-3-5-5-4V3" /><path d="M8 14c2-2 4 2 7 0" /></>,
    <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z" /><path d="m8 12 3 3 5-6" /></>,
    <><path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 8 15 8 15S25 10 20 5Z" /><path d="M9 11h6m-3-3v6" /></>,
    <><circle cx="12" cy="12" r="9" /><path d="M8 10h1m6 0h1m-8 5c2 2 6 2 8 0M12 3v3" /></>,
    <><path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" /></>,
  ];
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[index % paths.length]}</svg>;
}
function Arrow() { return <ArrowUpRightIcon />; }
function Heading({ kicker, children, id }) { return <div className="sp-heading"><p className="sp-kicker">{kicker}</p><h2 id={id}>{children}</h2></div>; }

function ProductAnswers({ answers }) {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const stepTimerRef = useRef(0);
  const splitRef = useRef(null);
  const stRef = useRef(null);

  useEffect(() => {
    let killed = false;
    let ctx;

    const stepToward = (target) => {
      if (stepTimerRef.current) return;
      const cur = activeRef.current;
      if (cur === target) return;
      const next = cur + (target > cur ? 1 : -1);
      activeRef.current = next;
      setActive(next);
      if (next !== target) {
        stepTimerRef.current = window.setTimeout(() => {
          stepTimerRef.current = 0;
          const st = stRef.current;
          if (!st) return;
          const latest = Math.min(
            answers.length - 1,
            Math.floor(st.progress * answers.length)
          );
          stepToward(latest);
        }, 420);
      }
    };

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger.js'),
      ]);
      if (killed || !splitRef.current) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        stRef.current = ScrollTrigger.create({
          trigger: splitRef.current,
          start: 'center center',
          end: '+=1800',
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              answers.length - 1,
              Math.floor(self.progress * answers.length)
            );
            stepToward(idx);
          },
        });
      }, splitRef);
      ScrollTrigger.refresh();
    })();

    return () => {
      killed = true;
      if (stepTimerRef.current) {
        window.clearTimeout(stepTimerRef.current);
        stepTimerRef.current = 0;
      }
      stRef.current = null;
      ctx?.revert();
    };
  }, [answers.length]);

  const jumpTo = (i) => {
    if (stepTimerRef.current) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = 0;
    }
    activeRef.current = i;
    setActive(i);
    const st = stRef.current;
    if (st) {
      const targetY = st.start + ((i + 0.35) / answers.length) * (st.end - st.start);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return (
    <section className="sp-section sp-answers" aria-labelledby="answers-title">
      <div className="sp-shell">
        <Heading kicker="07 / PRODUCT ANSWERS" id="answers-title">
          Biome Balance:<br /><em>formulation, use & evidence.</em>
        </Heading>
        <div className="sp-answers-split" ref={splitRef}>
          <div className="sp-answers-nav" role="tablist" aria-label="Product questions">
            {answers.map(([q], i) => (
              <button
                key={q}
                type="button"
                role="tab"
                aria-selected={active === i}
                className={`sp-answers-q${active === i ? ' is-active' : i < active ? ' is-past' : ''}`}
                onClick={() => jumpTo(i)}
              >
                <span className="sp-answer-index" aria-hidden="true">0{i + 1}</span>
                <span className="sp-answer-q-text">{q}</span>
                <span className="sp-answer-q-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </div>

          <div className="sp-answers-stage">
            {answers.map(([q, paragraphs, label, href], i) => (
              <article
                key={q}
                aria-hidden={active !== i}
                className={`sp-answer-card${
                  active === i
                    ? ' is-active'
                    : i === active + 1
                      ? ' is-next'
                      : i < active
                        ? ' is-past'
                        : ''
                }`}
              >
                <span className="sp-answer-number">0{i + 1}</span>
                <h3>{q}</h3>
                {paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                <div className="sp-answer-footer">
                  <a className="sp-text-link sp-answer-cta" href={href} tabIndex={active === i ? 0 : -1}>
                    {label} <Arrow />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ShopPage() {
  const { status, product, packs, gallery } = useCatalogue();
  const [revision, update] = useState(0);
  const notice = <ReviewDecision onUpdate={update} />;
  if (status === 'ready' || status === 'paused') return <>{notice}<ProductView product={product} plans={packs} productGallery={gallery} revision={revision} /></>;
  return <div className="shop-page">
    <Header shopPage />
    {notice}
    <main className="sp-catalogue-state" role="status">
      <h1>{status === 'loading' ? 'Loading Biome Balance…' : status === 'inactive'
        ? 'This product is currently unavailable.' : 'We couldn’t load the product.'}</h1>
      {status !== 'loading' && <button className="sp-button" onClick={refreshCatalogue}>Try again</button>}
      <a href="/">Back to home</a>
    </main>
  </div>;
}

function SoldOutButton() {
  return <div className="sp-sold-out">
    <button type="button" className="sp-button sp-checkout-cta" disabled aria-describedby="pack-stock">
      <span>Start my gut reset</span>
      <span className="sp-cta-arrow" aria-hidden="true"><ArrowUpRightIcon /></span>
    </button>
    <strong id="pack-stock" className="sp-stock" role="status">Out of stock</strong>
  </div>;
}

function ProductView({ product, plans, productGallery, revision }) {
  const [reviews, setReviews] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    readReviews(controller.signal).then(setReviews).catch(() => {
      if (!controller.signal.aborted) setReviews({ failed: true });
    });
    return () => controller.abort();
  }, [revision]);
  const rating = Math.round(reviews?.average || 0);
  const summary = {
    average: reviews?.average ?? '–',
    stars: '★'.repeat(rating) + '☆'.repeat(5 - rating),
    caption: !reviews ? 'Loading reviews…' : reviews.failed ? 'Reviews unavailable'
      : reviews.total + (reviews.total === 1 ? ' review' : ' reviews'),
  };
  const [selectedId, select] = useState(() => initialPack(plans, window.location.search)?.id);
  const selected = plans.indexOf(currentPack(plans, selectedId));
  const plan = plans[selected] ?? { available: false, gallery: productGallery };
  const gallery = plan.gallery;
  const name = product.name.trim().split(/\s+/);
  const last = name.pop();
  const [imageIndex, setImageIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [openHeroDetail, setOpenHeroDetail] = useState(0);
  const [sticky, setSticky] = useState(false);
  const [media, setMedia] = useState(null);
  const [physicianHover, setPhysicianHover] = useState(false);
  const [mascotReplay, setMascotReplay] = useState(0);
  const [mascotJumping, setMascotJumping] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const mascotJumpTimerRef = useRef(null);
  const pageRef = useRef(null);
  const buyRef = useRef(null);
  const dialogRef = useRef(null);
  const stageVideoRef = useRef(null);
  const physicianVideoRef = useRef(null);
  const shopMascotGazeRef = useRef({ x: 0.96, y: 0.28, phase: 'completed' });
  const lastFocus = useRef(null);
  useEffect(() => {
    setImageIndex(0);
    setMedia(null);
    select(plan.id);
  }, [plan.id, gallery.length]);

  const triggerMascotJumpAndReplay = () => {
    if (mascotJumpTimerRef.current) window.clearTimeout(mascotJumpTimerRef.current);
    setMascotJumping(false);
    requestAnimationFrame(() => {
      setMascotJumping(true);
    });
    mascotJumpTimerRef.current = window.setTimeout(() => {
      setMascotJumping(false);
    }, 620);
    setMascotReplay(n => n + 1);
  };

  useEffect(() => {
    return () => {
      if (mascotJumpTimerRef.current) window.clearTimeout(mascotJumpTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const oldTitle = document.title;
    document.title = product.name + ' | Shop Third Biome';
    const elements = pageRef.current.querySelectorAll('[data-reveal]');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('sp-entered'); observer.unobserve(entry.target); }
    }), { threshold: 0.08 });
    elements.forEach(el => observer.observe(el));
    const buyObserver = new IntersectionObserver(([entry]) => setSticky(!entry.isIntersecting && entry.boundingClientRect.bottom < 0));
    buyObserver.observe(buyRef.current.closest('section'));
    return () => { observer.disconnect(); buyObserver.disconnect(); document.title = oldTitle; };
  }, [product.name]);

  useEffect(() => {
    const video = stageVideoRef.current;
    if (!video) return;
    if (gallery[imageIndex]?.video) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [imageIndex, plan.id, product.video_path]);

  useEffect(() => {
    if (imageIndex !== 0) return;
    // Scan the Biome Balance bottle from top (y: 0.05) to bottom (y: 0.95), then turn fully toward the viewer
    shopMascotGazeRef.current = { x: 0.96, y: 0.05, phase: 'completed', lookAtVisitor: false };
    let rafId = 0;
    const start = performance.now();
    const scanDuration = 2200;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / scanDuration);
      if (t < 1) {
        const eased = t * t * (3 - 2 * t);
        shopMascotGazeRef.current = {
          x: 0.96,
          y: 0.05 + eased * 0.90,
          phase: 'completed',
          lookAtVisitor: false,
        };
        rafId = requestAnimationFrame(tick);
      } else {
        shopMascotGazeRef.current = {
          x: 0.5,
          y: 0.5,
          phase: 'completed',
          lookAtVisitor: true,
        };
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [imageIndex, mascotReplay]);

  useEffect(() => {
    if (!media) return;
    lastFocus.current = document.activeElement;
    dialogRef.current.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; lastFocus.current?.focus(); };
  }, [media]);
  const closeMedia = () => { dialogRef.current?.close(); setMedia(null); };

  return <div className={`shop-page${sticky ? ' sp-sticky-active' : ''}`} ref={pageRef}>
    <a className="sp-skip" href="#shop-main">Skip to product</a>
    <Header shopPage />
    <main id="shop-main">
      <section className="sp-hero sp-shell" id="buy" aria-labelledby="sp-title">
        <div className="sp-hero-topbar">
          <a className="sp-back" href="/"><ArrowLeftIcon /> Back to home</a>
          <span className="sp-kicker">01 / YOUR DAILY GUT ROUTINE</span>
        </div>

        <div className="sp-showcase">
          <div className="sp-showcase-stage">
            <div className="sp-thumbnails sp-gallery-rail" aria-label="Product gallery">{gallery.map((item, i) => <button key={item.video || item.src} aria-label={`Show ${item.label}`} aria-pressed={i === imageIndex} onClick={() => setImageIndex(i)}><img src={item.src} onError={imageFallback} alt="" />{item.video && <span aria-hidden="true">▶</span>}</button>)}</div>
            <div
              className="sp-gallery-stage"
              onMouseMove={(e) => {
                if (imageIndex !== 0 || !shopMascotGazeRef.current.lookAtVisitor) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
                shopMascotGazeRef.current = { x: nx, y: ny, phase: 'completed', lookAtVisitor: true };
              }}
              onMouseLeave={() => {
                if (imageIndex !== 0 || !shopMascotGazeRef.current.lookAtVisitor) return;
                shopMascotGazeRef.current = { x: 0.5, y: 0.5, phase: 'completed', lookAtVisitor: true };
              }}
            >
              {imageIndex === 0 && (
                <div className="sp-gallery-badges">
                  {plan.badge && <span className="sp-tag">{plan.badge}</span>}
                  <div className="sp-gold-shield" aria-label="Clinically tested postbiotic CTRI trial">
                    <svg className="sp-gold-shield-bg" viewBox="0 0 100 118" aria-hidden="true">
                      <defs>
                        <linearGradient id="sp-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#ead699" />
                          <stop offset="55%" stopColor="#d4b162" />
                          <stop offset="100%" stopColor="#bc9342" />
                        </linearGradient>
                      </defs>
                      <path d="M10 0H90C95.5 0 100 4.5 100 10V76C100 84 95.5 91 88.5 95.5L50 118L11.5 95.5C4.5 91 0 84 0 76V10C0 4.5 4.5 0 10 0Z" fill="url(#sp-gold-grad)" />
                    </svg>
                    <svg className="sp-gold-shield-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.5L4.5 5.8V11.4C4.5 16.3 7.7 20.8 12 22C16.3 20.8 19.5 16.3 19.5 11.4V5.8L12 2.5Z" fill="#fff" />
                      <path d="M9.6 12.1L11.2 13.7L14.7 10.2" fill="none" stroke="#c79e49" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <strong>CLINICALLY<br />TESTED</strong>
                    <span>POSTBIOTIC</span>
                    <small>CTRI TRIAL</small>
                  </div>
                </div>
              )}
              <div className="sp-product-view">
                <div className="sp-product-track" style={{ transform: `translateX(-${imageIndex * 100}%)` }}>
                  {gallery.map((item, i) => (
                    <div key={item.video || item.src} className={`sp-product-slide${item.cover ? ' is-cover' : ''}`}>
                      {item.video ? (
                        <button type="button" className="sp-product-slide-btn" onClick={() => setMedia({ video: item.video, title: 'Product film', poster: item.src })} aria-label="Play product film">
                          <video ref={stageVideoRef} className="sp-product-main" src={item.video} poster={item.src} muted loop playsInline />
                        </button>
                      ) : (
                        <>
                          <img className="sp-product-main" src={item.src} onError={imageFallback} alt={item.label} fetchpriority={i === 0 ? 'high' : undefined} />
                          {i === 0 && (
                            <div
                              className={`sp-shop-mascot${mascotJumping ? ' is-jumping' : ''}`}
                              role="button"
                              tabIndex={0}
                              aria-label="Click Tabby to jump and replay animation"
                              onClick={triggerMascotJumpAndReplay}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  triggerMascotJumpAndReplay();
                                }
                              }}
                            >
                              <Suspense fallback={null}>
                                <TransitMascot3D targetPosRef={shopMascotGazeRef} />
                              </Suspense>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="sp-gallery-caption"><span>{product.name.toUpperCase()}</span><span>GTB™ / 500 mg</span></div>
            </div>
          </div>

          <div className="sp-showcase-copy">
            <div className="sp-title-price-row">
              <div className="sp-title-inline">
                <h1 id="sp-title">{name.join(' ')} <em>{last}.</em></h1>
                {product.category && <span className="sp-new">{product.category}</span>}
              </div>
              {plans.length > 0 && <div className="sp-top-price" aria-live="polite"><strong>{money(plan.price)}</strong>{plan.original && <del>{money(plan.original)}</del>}</div>}
            </div>
            <a className="sp-review-link" href="#reviews"><span aria-hidden="true">{summary.stars}</span> {summary.average} · {summary.caption} <Arrow /></a>
            <p className="sp-claims-note">Claims are ingredient-based and not for the product. Images are for illustration purpose only**</p>
            <p className={`sp-muted sp-product-description${descExpanded ? ' is-expanded' : ''}`}>
              {(descExpanded && product.description) || product.short_description || product.description || 'One daily capsule of GTB™, a clinically studied postbiotic that fuels your gut lining, supports regularity, and relieves occasional bloating without live bacterial die-off.'}
            </p>
            <button
              type="button"
              className="sp-desc-toggle"
              aria-expanded={descExpanded}
              onClick={() => setDescExpanded((v) => !v)}
            >
              {descExpanded ? 'Read less' : 'Read more'}
            </button>
            <div className="sp-benefit-icons" aria-label="Ingredient-based benefits">{heroBenefits.map((benefit, i) => <a key={benefit} href="/evidence#clinical-trial"><span className="sp-benefit-icon"><BenefitIcon index={i} /></span><span>{benefit}<sup>{i + 1}</sup></span></a>)}</div>
            <div className="sp-product-links"><a href="#ingredients">Ingredients ↓</a><a href="#routine">How to take ↓</a><a href="#questions">Good questions ↓</a></div>
          </div>
        </div>

        <div className="sp-pack-deck">
          <div className="sp-pack-deck-head">
            <div>
              <h2>{plans.length ? 'Choose your pack' : product.name}</h2>
              <span className="sp-pack-subtitle">One-time purchase</span>
            </div>
            {plans.length > 0 && <div className="sp-pills" aria-live="polite"><span>{plan.count} capsules ({plan.bottles} {plan.bottles === 1 ? 'bottle' : 'bottles'})</span><span>Mint essenced</span></div>}
          </div>
          {plans.length > 0 && <fieldset className="sp-plans sp-pack-grid" style={{ '--pack-columns': Math.min(plans.length, 3) }}><legend className="sr-only">Choose your pack</legend>{plans.map((item, i) => <label key={item.id} className={`sp-plan${selected === i ? ' selected' : ''}${item.badge ? ' is-featured' : ''}`}><input type="radio" name="pack" disabled={!item.available} checked={selected === i} onChange={() => select(item.id)} /><span className="sp-plan-top">{item.badge && <small className="sp-plan-badge">{item.badge}</small>}<span className="sp-plan-price">{money(item.price)}{item.original && <del>{money(item.original)}</del>}</span></span><span className="sp-plan-copy"><strong>{item.title}</strong><span>{item.note}{item.savings > 0 && ' · Save ' + money(item.savings)}</span>{!item.available && <b className="sp-stock">Out of stock</b>}{item.offers.length > 0 && <span className="sp-offers">{item.offers.map(offer => <span key={offer}>✓ {offer}</span>)}</span>}</span></label>)}</fieldset>}
          <div className="sp-buy-action sp-checkout-bar" ref={buyRef}>
            <div className="sp-checkout-trust">
              {plan.shipping === 0 && <p className="sp-guarantee">Free standard shipping</p>}
              <span>One-time order · No recurring subscription</span>
            </div>
            <div className="sp-checkout-actions">
              {plans.length > 0 && <div className="sp-total" aria-live="polite">
                <span>Your selected pack · {plan.title}</span>
                <strong>{money(plan.price)}</strong>
              </div>}
              {!plan.available ? <SoldOutButton /> : <button
                type="button"
                className="sp-button sp-checkout-cta"
                onClick={() => {
                  addToCart(plan.bottles, 1);
                  openCartDrawer();
                }}
              >
                <span>Start my gut reset</span>
                <span className="sp-cta-arrow" aria-hidden="true"><ArrowUpRightIcon /></span>
              </button>}
            </div>
          </div>
        </div>

        <div className="sp-bento-grid">
          <div className="sp-bento-card sp-bento-tabs-card" aria-label="Product details">
            <p className="sp-bento-kicker">PRODUCT GUIDE</p>
            <div className="sp-bento-tabs" role="tablist" aria-label="Product details">{heroDetails.map(([q], i) => <button key={q} type="button" role="tab" id={`sp-tab-${i}`} aria-selected={openHeroDetail === i} aria-controls={`sp-hero-detail-${i}`} className={`sp-bento-tab${openHeroDetail === i ? ' active' : ''}`} onClick={() => setOpenHeroDetail(i)}>{q}</button>)}</div>
            {heroDetails.map(([q, a], i) => <div key={q} id={`sp-hero-detail-${i}`} role="tabpanel" aria-labelledby={`sp-tab-${i}`} className="sp-bento-tabpanel" hidden={openHeroDetail !== i}><h3>{q}</h3><p>{a}</p>{i === 1 && <a className="sp-text-link" href="/evidence#clinical-trial">Read the evidence <Arrow /></a>}</div>)}
            <div className="sp-guide-meta">
              <div><strong>1 capsule daily</strong><span>With or after food</span></div>
              <div><strong>GTB™ 500 mg</strong><span>Mint essenced postbiotic</span></div>
              <div><strong>One-time order</strong><span>No recurring subscription</span></div>
            </div>
          </div>

          <div className="sp-bento-card sp-hero-evidence">
            <div className="sp-evidence-head">
              <div>
                <p className="sp-bento-kicker">CLINICAL EVIDENCE</p>
                <h2>Benefits</h2>
              </div>
              <div className="sp-evidence-stat"><strong>+74%</strong><span>Stool butyrate</span></div>
            </div>
            <ul><li>Stool butyrate increased 74% in the GTB study.</li><li>Digestive symptom scores improved during the study.</li><li>Energy and sleep domains improved during the study.</li></ul>
            <a className="sp-text-link" href="/evidence#clinical-trial">View the study <Arrow /></a>
            <a className="sp-study-reference" href="/science#study-summary"><strong>Study reference</strong><span>CTRI/2025/09/094597 · 45 days · see study limits</span></a>
          </div>
        </div>

        <div className="sp-study-highlights" aria-label="Reported study findings">{studyHighlights.map(([title, text], i) => <article key={title}><span className="sp-benefit-icon"><BenefitIcon index={i === 0 ? 1 : i === 1 ? 3 : 0} /></span><div><h3>{title}<a href="/evidence#clinical-trial" aria-label={`Evidence source ${i + 1}`}><sup>{i + 1}</sup></a></h3><p>{text}</p></div></article>)}</div>
      </section>
      <section className="sp-shell sp-section sp-jobs" id="inside" aria-labelledby="jobs-title" data-reveal>
        <div className="sp-jobs-top">
          <div className="sp-jobs-intro">
            <Heading kicker="02 / WHAT IT DOES INSIDE YOU" id="jobs-title">One capsule.<br /><em>Three jobs.</em></Heading>
            <p className="sp-muted">Three roles of butyrate to understand a little better.</p>
          </div>
          <div className="sp-jobs-art">
            <img src={capsule} alt="Illustration of a GTB capsule" loading="lazy" />
            <span className="sp-art-label">SMALL CAPSULE. THOUGHTFUL FORMULATION.</span>
          </div>
        </div>
        <div className="sp-job-list sp-jobs-table">
          {jobs.map(([n, title, body]) => (
            <article key={n}>
              <span>{n}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <div className="sp-jobs-footer">
          <a className="sp-button" href="/science">Explore the science <Arrow /></a>
        </div>
      </section>
      <section className="sp-section sp-ingredients" id="ingredients" aria-labelledby="ingredients-title" data-reveal><div className="sp-shell sp-split">
        {plans.length > 0 && <div><Heading kicker="03 / WHAT’S INSIDE" id="ingredients-title">One ingredient.<br /><em>Nothing to hide.</em></Heading><p className="sp-lead">One named active.<br />A clearly stated amount.</p><p className="sp-muted">The brand lists 500 mg of microencapsulated glycerol tributyrate in each capsule, with a vegetarian HPMC shell. The active ingredient and capsule shell are listed separately.</p><div className="sp-pills"><span>GTB™ formulation</span><span>HPMC shell</span></div></div>}
        <div className="sp-facts"><div className="sp-facts-top"><span>FORMULATION AT A GLANCE</span><span>01</span></div><h3>{product.name}</h3><p>Per capsule · 30 capsules per bottle</p><div className="sp-facts-main"><div><strong>Third Biome GTB™</strong><p>Microencapsulated<br />glycerol tributyrate</p></div><strong>500<span>mg</span></strong></div><div className="sp-facts-row"><span>Capsule shell</span><strong>Vegetarian HPMC</strong></div><div className="sp-facts-row"><span>Finish</span><strong>Mint essenced</strong></div><p className="sp-small">Product-information summary. Refer to your current pack for the complete label, directions and storage instructions.</p></div>
      </div></section>
      <section className="sp-shell sp-section sp-routine" id="routine" aria-labelledby="routine-title" data-reveal>
        <div className="sp-routine-head">
          <Heading kicker="04 / HOW TO TAKE · STUDY TIMELINE" id="routine-title">Benefits that build<br /><em>over time.</em></Heading>
        </div>

        <div className="sp-routine-habit">
          <span className="sp-habit-kicker">YOUR PACK GUIDE</span>
          <div className="sp-habit-copy">
            <strong>Your pack is your guide.</strong>
            <p>Follow its dosage and storage instructions. Member stories do not establish causality or guarantee results.</p>
          </div>
          <a className="sp-text-link" href="/evidence">Read the study and its limits <Arrow /></a>
        </div>

        <div className="sp-routine-grid">
          <ol className="sp-timeline-vertical">
            {timeline.map(([label, title, body], i) => (
              <li key={label} className={i === 0 ? 'is-first' : ''}>
                <span className="sp-timeline-node" aria-hidden="true" />
                <span className="sp-timeline-pill">{label}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>

          <div
            className={`sp-physician-card${physicianHover ? ' is-hovered' : ''}`}
            onMouseEnter={() => {
              setPhysicianHover(true);
              physicianVideoRef.current?.play().catch(() => {});
            }}
            onMouseLeave={() => {
              setPhysicianHover(false);
              physicianVideoRef.current?.pause();
            }}
          >
            <div className="sp-physician-media">
              <video
                ref={physicianVideoRef}
                src="/shop/physician.mp4"
                controls={physicianHover}
                muted
                loop
                playsInline
                preload="metadata"
              />
              <span className="sp-physician-badge">CLINICAL PHYSICIAN REVIEW</span>
              <div className="sp-physician-caption">
                <span className="sp-physician-video-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor" stroke="none" />
                  </svg>
                </span>
                <div>
                  <strong>Dr. Prakriti Yadav, MD</strong>
                  <span>Physician explanation · Targeted postbiotic mechanism</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ShopReviews reviews={reviews} summary={summary} onOpenImage={setMedia} />
      <section className="sp-shell sp-section sp-faq" id="questions" aria-labelledby="questions-title" data-reveal>
        <div className="sp-faq-intro">
          <Heading kicker="06 / GOOD QUESTIONS" id="questions-title">Before<br /><em>you start.</em></Heading>
          <div className="sp-faq-tabby-card">
            <div className="sp-faq-tabby-head">
              <span className="sp-faq-tabby-avatar" aria-hidden="true">
                <img src={tabbyFaceImg} alt="" />
              </span>
              <div>
                <strong>Still deciding?</strong>
                <span>Ask Tabby about dosage, ingredients, or delivery.</span>
              </div>
            </div>
            <button type="button" className="sp-button sp-faq-ask-btn" onClick={() => window.dispatchEvent(new CustomEvent('open-tabby-chat'))}>Ask Tabby <Arrow /></button>
          </div>
        </div>
        <div className="sp-faq-list">
          {questions.map(([q, a], i) => (
            <div className={`sp-faq-item${openFaq === i ? ' open' : ''}`} key={q}>
              <h3>
                <button type="button" aria-expanded={openFaq === i} aria-controls={`sp-answer-${i}`} id={`sp-question-${i}`} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  <span>{q}</span>
                  <span aria-hidden="true">{openFaq === i ? '−' : '+'}</span>
                </button>
              </h3>
              <div className="sp-faq-answer" id={`sp-answer-${i}`} role="region" aria-labelledby={`sp-question-${i}`} hidden={openFaq !== i}>
                <p>{a}</p>
                {i === 5 && <a className="sp-text-link" href="/contact">Contact the team <Arrow /></a>}
              </div>
            </div>
          ))}
        </div>
      </section>
      <ProductAnswers answers={answers} />
      <section className="sp-shell sp-section" id="research" aria-labelledby="research-title" data-reveal><Heading kicker="08 / CONNECTED RESEARCH" id="research-title">Continue exploring<br /><em>Third Biome research.</em></Heading><div className="sp-research-grid">{research.map(([n,title,body,url]) => <a key={n} href={url} className="sp-research-card"><div><span>{n} / READ & EXPLORE</span><Arrow /></div><h3>{title}</h3><p>{body}</p><strong>Read more <ArrowRightIcon /></strong></a>)}</div></section>
    </main>
    <SiteFooter shopHref="#buy" topHref="#buy" topLabel="Back to product ↑" />
    {sticky && plans.length > 0 && <div className="sp-mobile-buy"><div><small>{plan.title}</small><strong>{money(plan.price)}</strong></div><button type="button" className="sp-button" disabled={!plan.available} onClick={() => { addToCart(plan.bottles, 1); openCartDrawer(); }}>{plan.available ? 'Add to cart' : 'Out of stock'} <Arrow /></button></div>}
    <TabbyChatWidget />
    {media && <dialog className="sp-media-dialog" ref={dialogRef} onCancel={closeMedia} onClick={e => { if(e.target === e.currentTarget) closeMedia(); }} aria-labelledby="sp-media-title"><div className="sp-media-header"><h2 id="sp-media-title">{media.title}</h2><button onClick={closeMedia} aria-label="Close media">×</button></div>{media.video ? <video controls autoPlay playsInline src={media.video} poster={media.poster} /> : <img src={media.image} alt={media.title} />}</dialog>}
  </div>;
}
