import { useEffect, useRef, useState, useCallback, Suspense, lazy, memo } from 'react';
import { ArrowUpRightIcon } from './ArrowIcon.jsx';
import bacteria from '../assets/images/probiotic-bacteria.webp';
import gtbCapsule from '../assets/images/gtb-glass-capsule.webp';
import { useNearViewport } from '../utils/useNearViewport.js';

const TransitMascot3D = lazy(() => import('./TransitMascot3D.jsx'));

const comparisons = [
  { question: "What’s inside?", icon: <><rect x="5" y="10" width="14" height="8" rx="4" transform="rotate(-40 12 14)" /><path d="m10 16 5-5" /></>, probiotics: 'Selected live microorganisms, with the specific strains depending on the product.', gtb: 'A formulation containing glycerol tributyrate (GTB™), a precursor that can provide butyrate.' },
  { question: 'How does it work?', icon: <><path d="M12 3.5 14 5l2.5-.3.6 2.4 2.1 1.5-1 2.4 1 2.4-2.1 1.5-.6 2.4L14 17l-2 1.5L10 17l-2.5.3-.6-2.4-2.1-1.5 1-2.4-1-2.4 2.1-1.5.6-2.4L10 5z" /><circle cx="12" cy="11" r="3" /></>, probiotics: 'Effects depend on the strains and how they interact with the host and microbiota.', gtb: 'Designed to provide a source of butyrate in the colon.' },
  { question: 'What’s the focus?', icon: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>, probiotics: 'Different strains and formulations are studied for different health outcomes.', gtb: 'A butyrate-focused formulation with proprietary delivery design.' },
];

const RowIcon = memo(function RowIcon({ children }) {
  return <svg className="approach-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
});

function ApproachSection() {
  const sectionRef = useRef(null);
  const isNearViewport = useNearViewport(sectionRef);
  const kickerRef = useRef(null);
  const mobileStepRef = useRef('top'); // 'top' | 'bottom'
  const approachGazeRef = useRef({ x: 0.55, y: 0.08, phase: 'completed' });
  const [isJumping, setIsJumping] = useState(false);
  const jumpTimerRef = useRef(null);

  const handleMascotClick = useCallback(() => {
    if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    setIsJumping(false);
    requestAnimationFrame(() => {
      setIsJumping(true);
    });
    jumpTimerRef.current = window.setTimeout(() => {
      setIsJumping(false);
    }, 620);
  }, []);

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let ctx;

    async function initAnim() {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger.js');
      gsap.registerPlugin(ScrollTrigger);

      const section = sectionRef.current;
      const kicker = kickerRef.current;
      if (!section || !kicker) return;

      // Expose scroll interceptor for mobile view (2-step scroll sequence)
      // Step 1: User views top part (Heading, Probiotics & GTB visuals, What's inside?)
      // Step 2 (next scroll): Smoothly reveals bottom content (How does it work?, What's the focus?, Research link)
      // Step 3 (subsequent scroll): Proceeds to Section 07
      section._handleNextAction = (onComplete) => {
        const isMobile = window.innerWidth <= 900;
        if (isMobile && mobileStepRef.current === 'top') {
          mobileStepRef.current = 'bottom';
          const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
          const secTop = section.getBoundingClientRect().top + currentScrollY;
          const secHeight = section.offsetHeight;
          const vh = window.innerHeight;
          const targetY = Math.max(secTop, secTop + secHeight - vh);

          gsap.to(window, {
            scrollTo: { y: targetY, autoKill: false },
            duration: 0.85,
            ease: 'power2.out',
            overwrite: 'auto',
            onComplete: () => {
              ScrollTrigger.refresh();
            },
          });
          return true; // Intercepted: reveal bottom content
        }
        mobileStepRef.current = 'top';
        return false; // Proceed to next section
      };

      section._handlePrevAction = (onComplete) => {
        const isMobile = window.innerWidth <= 900;
        if (isMobile && mobileStepRef.current === 'bottom') {
          mobileStepRef.current = 'top';
          const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
          const secTop = section.getBoundingClientRect().top + currentScrollY;

          gsap.to(window, {
            scrollTo: { y: secTop, autoKill: false },
            duration: 0.85,
            ease: 'power2.out',
            overwrite: 'auto',
            onComplete: () => {
              ScrollTrigger.refresh();
            },
          });
          return true; // Intercepted: return to top content
        }
        mobileStepRef.current = 'top';
        return false; // Proceed to previous section
      };

      section._setScrollStep = (step) => {
        mobileStepRef.current = step;
      };

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        kicker.style.opacity = '1';
        kicker.style.transform = 'none';
        return;
      }

      ctx = gsap.context(() => {
        // "08 / A DIFFERENT APPROACH" text glides in smoothly from the left side every time user reaches section
        const kickerAnim = gsap.fromTo(
          kicker,
          { x: -55, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 1.45,
            delay: 0.18,
            ease: 'power3.out',
            paused: true,
          }
        );

        // Manage continuous in-view animation: pause when section leaves viewport, resume when visible
        // Also re-trigger the kicker text glide on every arrival
        // Smooth eyesight animation: glances up at the comparison details, then down-right at the research button
        const gazeTl = gsap.timeline({ repeat: -1, paused: true });
        gazeTl
          .to(approachGazeRef.current, { x: 0.52, y: 0.05, duration: 0.9, ease: 'sine.inOut' })
          .to(approachGazeRef.current, { x: 0.52, y: 0.05, duration: 1.4 })
          .to(approachGazeRef.current, { x: 0.94, y: 0.85, duration: 0.95, ease: 'sine.inOut' })
          .to(approachGazeRef.current, { x: 0.94, y: 0.85, duration: 1.5 });

        ScrollTrigger.create({
          trigger: section,
          start: 'top 80%',
          end: 'bottom 15%',
          onEnter: () => {
            section.classList.add('is-in-view');
            kickerAnim.restart(true);
            gazeTl.play();
          },
          onEnterBack: () => {
            section.classList.add('is-in-view');
            kickerAnim.restart(true);
            gazeTl.play();
          },
          onLeave: () => {
            section.classList.remove('is-in-view');
            gsap.set(kicker, { x: -55, opacity: 0 });
            gazeTl.pause();
          },
          onLeaveBack: () => {
            section.classList.remove('is-in-view');
            gsap.set(kicker, { x: -55, opacity: 0 });
            gazeTl.pause();
          },
        });

        // Initial in-view check on page load
        if (ScrollTrigger.isInViewport(section)) {
          section.classList.add('is-in-view');
          kickerAnim.play();
          gazeTl.play();
        }
      }, section);
    }

    initAnim();

    return () => {
      if (ctx) ctx.revert();
      const el = sectionRef.current;
      if (el) {
        el._handleNextAction = null;
        el._handlePrevAction = null;
        el._setScrollStep = null;
      }
    };
  }, []);

  return (
    <section ref={sectionRef} className="approach-section" id="approach" aria-labelledby="approach-title">
      <div className="approach-top">
        <div className="approach-copy">
          <p ref={kickerRef} className="section-kicker">08 / A DIFFERENT APPROACH</p>
          <h2 id="approach-title">Not all gut<br />support works<br />the same way.</h2>
          <p>Probiotics add live bacteria. Third Biome delivers tributyrate—a direct source of butyrate.</p>
        </div>
        <div className="approach-options">
          <article className="approach-option">
            <div className="approach-visual probiotics-visual">
              <div className="approach-floater probiotics-floater">
                <div className="approach-glow probiotics-glow" aria-hidden="true" />
                <span className="probiotics-particle p-particle-1" aria-hidden="true" />
                <span className="probiotics-particle p-particle-2" aria-hidden="true" />
                <span className="probiotics-particle p-particle-3" aria-hidden="true" />
                <span className="probiotics-particle p-particle-4" aria-hidden="true" />
                <span className="probiotics-particle p-particle-5" aria-hidden="true" />
                <img src={bacteria} alt="Probiotics microorganisms" className="approach-img probiotics-img" />
              </div>
            </div>
            <h3>Probiotics</h3>
            <p>Selected live microorganisms.</p>
          </article>
          <article className="approach-option">
            <div className="approach-visual gtb-visual">
              <div className="approach-floater gtb-floater">
                <div className="approach-glow gtb-glow" aria-hidden="true" />
                <img src={gtbCapsule} alt="Third Biome GTB capsule" className="approach-img gtb-img" />
                <div
                  className="gtb-membrane-sweep"
                  style={{
                    WebkitMaskImage: `url("${gtbCapsule}")`,
                    maskImage: `url("${gtbCapsule}")`,
                  }}
                  aria-hidden="true"
                />
              </div>
            </div>
            <h3>Third Biome GTB™</h3>
            <p>Glycerol tributyrate formulation.</p>
          </article>
        </div>
      </div>
      <div className="approach-table" role="table" aria-label="Comparison of probiotics and Third Biome GTB">
        {comparisons.map(row => <div className="approach-row" role="row" key={row.question}>
          <div className="approach-label" role="rowheader"><RowIcon>{row.icon}</RowIcon><strong>{row.question}</strong></div>
          <div className="approach-probiotics" role="cell">{row.probiotics}</div>
          <div className="approach-gtb" role="cell">{row.gtb}</div>
        </div>)}
      </div>
      <div className="approach-research-row">
        <div className="approach-mascot-wrap">
          <div
            className={`approach-mascot-3d${isJumping ? ' is-jumping' : ''}`}
            onClick={handleMascotClick}
            style={{ cursor: 'pointer' }}
            title="Click Tabby to jump"
          >
            <Suspense fallback={null}>
              {isNearViewport && <TransitMascot3D targetPosRef={approachGazeRef} />}
            </Suspense>
            <div className="mascot-ground-shadow approach-mascot-shadow" aria-hidden="true" />
          </div>
        </div>
        <div className={`approach-speech-cta${isJumping ? ' is-jumping' : ''}`}>
          <span className="approach-speech-question">Want to see the research?</span>
          <a className="research-link" href="/evidence">
            <span>Explore the evidence</span>
            <span className="research-arrow" aria-hidden="true"><ArrowUpRightIcon /></span>
          </a>
        </div>
      </div>
    </section>
  );
}

export default memo(ApproachSection);
