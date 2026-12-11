import { useState, useEffect, useRef, useMemo, useCallback, Suspense, lazy, memo } from 'react';
import molecule from '../assets/images/7th-Section-Molecule.webp';
import { useNearViewport } from '../utils/useNearViewport.js';

const ColonMascot3D = lazy(() => import('./ColonMascot3D.jsx'));

const findings = [
  {
    label: 'What was measured',
    title: 'What was measured',
    summary: 'Stool butyrate—a measurable short-chain fatty acid associated with gut microbial metabolism.',
    detail: 'The company reports a 74% increase from baseline in its GTB arm over 45 days.',
    icon: <><path d="M9 3h6M10 3v6l-5 9.2A1.9 1.9 0 0 0 6.7 21h10.6a1.9 1.9 0 0 0 1.7-2.8L14 9V3" /><path d="M8 15h8M10 18h.01" /></>,
  },
  {
    label: 'Why it matters',
    title: 'Why it matters',
    summary: 'Butyrate is a short-chain fatty acid used by cells lining the colon.',
    detail: 'The finding explores whether a glycerol tributyrate formulation can provide a source of butyrate.',
    icon: <><path d="M20.5 3.5 10 14" /><path d="M20 4c-8.5-1-14 2.8-15 10-.4 2.7.9 5.4 3.8 6 7.3 1.5 12.3-5.8 11.2-16Z" /></>,
  },
  {
    label: 'What we still don’t know',
    title: 'What we still don’t know',
    summary: 'A single study result does not answer every question about long-term outcomes.',
    detail: 'Further research can help clarify how results vary across people, diets, and longer time periods.',
    icon: <><path d="m12 3 9 5v8l-9 5-9-5V8z" /><path d="m3 8 9 5 9-5M12 13v8" /><path d="m7.5 5.5 9 5" /></>,
  },
];

const LineIcon = memo(function LineIcon({ children, className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
});

function ScienceSection() {
  const [active, setActive] = useState(0);
  const current = useMemo(() => findings[active], [active]);
  const handleTabClick = useCallback((index) => {
    setActive(index);
  }, []);
  const sectionRef = useRef(null);
  const isNearViewport = useNearViewport(sectionRef);
  const numberRef = useRef(null);
  const kickerRef = useRef(null);
  const artRef = useRef(null);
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
      const numEl = numberRef.current;
      const artEl = artRef.current;
      const kicker = kickerRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        if (numEl) numEl.textContent = '74';
        if (artEl) artEl.classList.add('is-active');
        if (kicker) {
          kicker.style.opacity = '1';
          kicker.style.transform = 'none';
        }
        return;
      }

      ctx = gsap.context(() => {
        // "09 / THE SCIENCE, MADE SIMPLE" text glides in smoothly from the left side every time user reaches section
        if (kicker) {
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

          ScrollTrigger.create({
            trigger: section,
            start: 'top 75%',
            end: 'bottom 15%',
            onEnter: () => kickerAnim.restart(true),
            onEnterBack: () => kickerAnim.restart(true),
            onLeave: () => gsap.set(kicker, { x: -55, opacity: 0 }),
            onLeaveBack: () => gsap.set(kicker, { x: -55, opacity: 0 }),
          });
        }

        const counter = { val: 0 };
        gsap.to(counter, {
          val: 74,
          duration: 2.2,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            once: true,
            onEnter: () => {
              if (artEl) {
                artEl.classList.add('is-active');
              }
            },
          },
          onUpdate: () => {
            if (numEl) {
              numEl.textContent = Math.round(counter.val);
            }
          },
        });
      }, section);
    }

    initAnim();

    return () => {
      if (ctx) ctx.revert();
    };
  }, []);

  return (
    <section className="science-section" id="science" aria-labelledby="science-title" ref={sectionRef}>
      <div className="science-top">
        <div className="science-copy">
          <p ref={kickerRef} className="section-kicker">09 / THE SCIENCE, MADE SIMPLE</p>
          <h2 id="science-title">The science.<br />Made clearer.</h2>
          <p className="science-intro">Understand what researchers measured, how they studied it, and where the evidence has limits.</p>
          <div className="study-card">
            <span className="study-eyebrow">UNDERSTANDING THE EVIDENCE</span>
            <div className="study-context-head">
              <h3>A finding needs context.</h3>
              <p>Understand what was measured, how it was studied, and what the findings can—and cannot—tell us.</p>
            </div>
            <div className="study-meta study-meta--pillars">
              <div className="study-pillar">
                <strong>The measure</strong>
                <small>What was tracked?</small>
              </div>
              <div className="study-pillar">
                <strong>The method</strong>
                <small>How was it studied?</small>
              </div>
              <div className="study-pillar">
                <strong>The limits</strong>
                <small>What remains uncertain?</small>
              </div>
            </div>
          </div>
        </div>
        <div className="science-art" ref={artRef} aria-hidden="true">
          <div className="science-molecule">
            <div className="science-molecule-floater">
              <img className="science-molecule-img" src={molecule} alt="Biological gut microbiome cellular illustration" />
              <div className="science-cluster-breathe cluster-1" aria-hidden="true" />
              <div className="science-cluster-breathe cluster-2" aria-hidden="true" />
              <div
                className="science-membrane-sweep"
                style={{
                  WebkitMaskImage: `url("${molecule}")`,
                  maskImage: `url("${molecule}")`,
                }}
                aria-hidden="true"
              />
            </div>
          </div>
          <span className={`mascot-ground-shadow science-mascot-shadow${isJumping ? ' is-jumping' : ''}`} aria-hidden="true" />
          <div
            className={`science-mascot science-mascot-3d${isJumping ? ' is-jumping' : ''}`}
            onClick={handleMascotClick}
            style={{ cursor: 'pointer' }}
            title="Click Tabby to jump"
          >
            <Suspense fallback={null}>
              {isNearViewport && <ColonMascot3D staticFacingLeft />}
            </Suspense>
          </div>
          <div className={`science-speech${isJumping ? ' is-jumping' : ''}`}>Let’s look a<br />little closer.</div>
        </div>
      </div>
      <div className="science-explorer">
        <div className="science-explorer-heading">
          <h3>Explore the findings</h3>
          <p>Three simple ways to understand what this means.</p>
        </div>
        <div className="science-explorer-content">
          <div className="science-tabs" role="tablist" aria-label="Explore research findings">
            {findings.map((item, index) => <button key={item.label} id={`science-tab-${index}`} type="button" role="tab" aria-selected={active === index} aria-controls="science-panel" className={active === index ? 'is-active' : ''} onClick={() => handleTabClick(index)}>
              <LineIcon>{item.icon}</LineIcon><span>{item.label}</span>
            </button>)}
          </div>
          <div className="science-panel" id="science-panel" role="tabpanel" aria-labelledby={`science-tab-${active}`}>
            <LineIcon className="science-panel-icon">{current.icon}</LineIcon>
            <div className="science-panel-summary"><strong>{current.title}</strong><p>{current.summary}</p></div>
            <p className="science-panel-detail">{current.detail}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(ScienceSection);
