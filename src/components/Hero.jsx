import { useEffect, useRef, useCallback, useState, memo } from 'react';
import molecule from '../assets/images/microbiome-molecule.webp';
import capsule from '../assets/images/green-capsule.webp';
import HeroMascot3D from './HeroMascot3D.jsx';
import MascotSpeechBubble from './MascotSpeechBubble.jsx';
import { useNearViewport } from '../utils/useNearViewport.js';

const MOLECULE_PATH =
  'M 240,724 C 275,725 350,650 420,500 C 455,430 480,418 520,418 C 580,418 640,465 720,545 C 780,600 890,670 980,676 C 1040,676 1090,640 1140,530 C 1180,440 1230,375 1285,350 C 1340,325 1410,295 1500,296';

function Hero() {
  const heroRef = useRef(null);
  const capsuleRef = useRef(null);
  const moleculeRef = useRef(null);
  const svgRef = useRef(null);
  const [showMascotQuote, setShowMascotQuote] = useState(false);
  const isNearViewport = useNearViewport(heroRef);

  const handleWalkComplete = useCallback(() => {
    setShowMascotQuote(true);
  }, []);

  const handleReplayStart = useCallback(() => {
    setShowMascotQuote(false);
  }, []);

  // Synchronized capsule micro-reaction triggered by mascot touch (without green glow)
  const triggerCapsuleGlow = useCallback(async () => {
    const cap = capsuleRef.current;
    if (!cap) return;
    const { gsap } = await import('gsap');
    const sweep = cap.querySelector('.capsule-light-sweep');

    const touchTl = gsap.timeline();
    touchTl.to(cap, {
      scale: 1.05,
      duration: 0.14,
      ease: 'power4.out',
    });
    if (sweep) {
      touchTl.fromTo(
        sweep,
        { opacity: 0, x: -70 },
        { opacity: 0.95, x: 90, duration: 0.42, ease: 'power2.inOut' },
        '<'
      );
    }
    touchTl.to(cap, {
      scale: 1,
      duration: 0.55,
      ease: 'power2.inOut',
    });
  }, []);

  const isSwitchingRef = useRef(false);

  // Tactile switch animation on button click: completes switch animation BEFORE redirect
  const handleSwitchButtonClick = useCallback(async (event, target) => {
    event.preventDefault();
    event.stopPropagation();
    if (isSwitchingRef.current) return;
    isSwitchingRef.current = true;

    const buttonEl = event.currentTarget;
    const orb = buttonEl?.querySelector('.button-orb');
    const label = buttonEl?.querySelector('.button-label');
    const { gsap } = await import('gsap');

    buttonEl.classList.add('is-switched');

    // Tactile toggle switch timeline: orb moves from left to right side with smooth animation
    const tl = gsap.timeline({
      onComplete: () => {
        if (target.startsWith('/')) {
          isSwitchingRef.current = false;
          window.location.assign(target);
          return;
        }

        // Once switch animation completes, smoothly redirect to the target section
        const targetQuery = target === '#shop' ? '#approach, section.approach-section' : target;
        const targetEl = document.querySelector(targetQuery);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }

        try {
          const dummyAnchor = document.createElement('a');
          dummyAnchor.href = target;
          dummyAnchor.style.display = 'none';
          document.body.appendChild(dummyAnchor);
          dummyAnchor.click();
          dummyAnchor.remove();
        } catch { }

        // Reset state smoothly after user has observed switch activation and scroll starts
        setTimeout(() => {
          if (buttonEl) {
            buttonEl.classList.remove('is-switched');
            gsap.to([buttonEl, orb, label], {
              x: 0,
              y: 0,
              scale: 1,
              scaleX: 1,
              scaleY: 1,
              duration: 0.38,
              ease: 'power2.out',
              clearProps: 'transform,filter',
              onComplete: () => {
                isSwitchingRef.current = false;
              },
            });
          } else {
            isSwitchingRef.current = false;
          }
        }, 850);
      },
    });

    // 1. Subtle Button Track Tactile Press
    tl.to(
      buttonEl,
      {
        scale: 0.985,
        duration: 0.12,
        ease: 'power1.out',
      },
      0
    ).to(buttonEl, {
      scale: 1,
      duration: 0.28,
      ease: 'power2.out',
    });

    // 2. Bubble Orb Switch Toggle Motion: moves fully across from left to right
    if (orb && buttonEl) {
      const buttonRect = buttonEl.getBoundingClientRect();
      const orbRect = orb.getBoundingClientRect();

      // Symmetrical padding: distance from button's left edge to orb's left edge
      const leftPadding = Math.max(orbRect.left - buttonRect.left, 8);
      // Target position places orb with equal padding on the right curve of the capsule
      const targetRight = buttonRect.right - leftPadding;
      const targetTravel = Math.max(targetRight - orbRect.right, 40);
      const targetX = targetTravel; // full travel distance to the right
      const midX = Math.round(targetX * 0.55);

      tl.to(
        orb,
        {
          x: midX,
          scaleX: 1.15,
          scaleY: 0.88,
          duration: 0.26,
          ease: 'power2.in',
        },
        0
      )
        .to(orb, {
          x: targetX,
          scaleX: 1,
          scaleY: 1,
          duration: 0.28,
          ease: 'back.out(1.15)',
        });

      // 3. Label text switches places, smoothly shifting left to make room
      if (label) {
        const labelTargetX = -Math.round(orbRect.width + 10);
        tl.to(
          label,
          {
            x: Math.round(labelTargetX * 0.5),
            duration: 0.22,
            ease: 'power2.in',
          },
          0
        ).to(label, {
          x: labelTargetX,
          duration: 0.28,
          ease: 'back.out(1.15)',
        });
      }
    }
  }, []);

  useEffect(() => {
    let ctx;

    async function initAnim() {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger.js');
      gsap.registerPlugin(ScrollTrigger);

      const cap = capsuleRef.current;
      const hero = heroRef.current;
      const mol = moleculeRef.current;
      const svg = svgRef.current;
      if (!cap || !hero) return;

      const line1 = hero.querySelector('.hero-title-line-1');
      const line2 = hero.querySelector('.hero-title-line-2');
      const line3 = hero.querySelector('.hero-title-line-3');
      const subtitle = hero.querySelector('.hero-subtitle');
      const desc = hero.querySelector('.hero-desc');
      const btn1 = hero.querySelector('.hero-btn-1');
      const btn2 = hero.querySelector('.hero-btn-2');
      const microPills = hero.querySelector('.hero-stats');

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        if (cap) gsap.set(cap, { opacity: 1, scale: 1, y: 0, rotation: 0 });
        if (line1) gsap.set([line1, line2, line3, subtitle, desc, btn1, btn2, microPills], { opacity: 1, y: 0, scale: 1 });
        return;
      }

      ctx = gsap.context(() => {
        // Hero Left-Side Text Entrance Animation (slow, smooth, and premium)
        const textTl = gsap.timeline({
          delay: 0.18,
          onComplete: () => {
            gsap.set([line1, line2, line3, subtitle, desc, btn1, btn2, microPills], {
              opacity: 1,
              y: 0,
              scale: 1,
              clearProps: 'opacity,transform',
            });
          },
        });

        // 1. "YOUR GUT" – Fade in and slide upward
        if (line1) {
          textTl.fromTo(
            line1,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' }
          );
        }

        // 2. "KNOWS" – Fade in and slide upward with a calm, gentle stagger
        if (line2) {
          textTl.fromTo(
            line2,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' },
            '-=1.14'
          );
        }

        // 3. "BUTYRATE." – Fade in with a subtle scale effect
        if (line3) {
          textTl.fromTo(
            line3,
            { opacity: 0, y: 28, scale: 0.94, transformOrigin: 'left center' },
            { opacity: 1, y: 0, scale: 1, duration: 1.4, ease: 'power3.out' },
            '-=1.14'
          );
        }

        // 4. "It's time you did too." – Smooth fade-in and slide upward
        if (subtitle) {
          textTl.fromTo(
            subtitle,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' },
            '-=1.14'
          );
        }

        // 5. Description paragraph – Fade in from below
        if (desc) {
          textTl.fromTo(
            desc,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' },
            '-=1.14'
          );
        }

        // 6. "Meet Butyrate" button – Fade in with a slight upward movement
        if (btn1) {
          textTl.fromTo(
            btn1,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' },
            '-=1.14'
          );
        }

        // 7. "Shop Biome Balance" button – Fade in with a slight upward movement
        if (btn2) {
          textTl.fromTo(
            btn2,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' },
            '-=1.14'
          );
        }

        // 8. Minimal frosted micro-pills – Fade in softly below CTA buttons
        if (microPills) {
          textTl.fromTo(
            microPills,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' },
            '-=1.05'
          );
        }

        // Initial state for green capsule
        gsap.set(cap, {
          opacity: 0,
          scale: 0.75,
          y: 20,
          rotation: -20,
          transformOrigin: 'center center',
        });

        // One-time entrance timeline on hero load
        const tl = gsap.timeline({
          delay: 0.15,
          onComplete: () => {
            hero.classList.add('capsule-animated');
          },
        });

        // 1. Entrance: upward move (20px -> 0), scale (0.75 -> 1), rotation (-20° -> 0°), fade-in
        tl.to(cap, {
          opacity: 1,
          scale: 1,
          y: 0,
          rotation: 0,
          duration: 1.8,
          ease: 'power3.out',
        });

        // 2. Subtle resting drop shadow (no green glow)
        tl.to(
          cap,
          {
            filter: 'drop-shadow(0 8px 22px rgba(20, 45, 15, 0.18))',
            duration: 0.45,
            ease: 'sine.out',
          },
          '-=0.45'
        );

        // Continuous subtle organic breathing & living glow pulse on molecule
        let moleculeBreathe;
        if (mol) {
          moleculeBreathe = gsap.to(mol, {
            y: -4,
            scale: 1.012,
            filter:
              'drop-shadow(0 0 32px rgba(195, 130, 255, 0.42)) drop-shadow(0 0 65px rgba(255, 215, 145, 0.32))',
            duration: 5.2,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
        }

        // Active hero state for live ambient animations
        hero.classList.add('hero-in-view');

        // Pause animation when hero leaves viewport, resume when visible
        ScrollTrigger.create({
          trigger: hero,
          start: 'top bottom',
          end: 'bottom top',
          onEnter: () => {
            hero.classList.add('hero-in-view');
            if (moleculeBreathe) moleculeBreathe.play();
            if (svg && svg.unpauseAnimations) svg.unpauseAnimations();
          },
          onLeave: () => {
            hero.classList.remove('hero-in-view');
            if (moleculeBreathe) moleculeBreathe.pause();
            if (svg && svg.pauseAnimations) svg.pauseAnimations();
          },
          onEnterBack: () => {
            hero.classList.add('hero-in-view');
            if (moleculeBreathe) moleculeBreathe.play();
            if (svg && svg.unpauseAnimations) svg.unpauseAnimations();
          },
          onLeaveBack: () => {
            hero.classList.remove('hero-in-view');
            if (moleculeBreathe) moleculeBreathe.pause();
            if (svg && svg.pauseAnimations) svg.pauseAnimations();
          },
        });
      }, hero);
    }

    initAnim();

    return () => {
      if (ctx) ctx.revert();
    };
  }, []);

  return (
    <section ref={heroRef} className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">
          <span className="hero-title-line-1">Your gut</span>
          <span className="hero-title-line-2">knows</span>
          <span className="hero-title-line-3 accent">butyrate.</span>
        </h1>
        <h2 className="hero-subtitle">Meet Biome Balance.</h2>
        <p className="hero-desc">A daily formulation designed around butyrate.</p>
        <div className="hero-actions">
          <a
            className="button button-primary hero-btn-1"
            href="/science"
            onClick={(e) => handleSwitchButtonClick(e, '/science')}
            aria-label="Meet Butyrate"
          >
            <span className="button-bg" aria-hidden="true" />
            <span className="button-orb" aria-hidden="true" />
            <span className="button-label">Meet Butyrate</span>
          </a>
          <a
            className="button button-secondary hero-btn-2"
            href="/products/biome-balance"
            onClick={(e) => handleSwitchButtonClick(e, '/products/biome-balance')}
            aria-label="Shop Biome Balance"
          >
            <span className="button-bg" aria-hidden="true" />
            <span className="button-orb" aria-hidden="true" />
            <span className="button-label">Shop Biome Balance</span>
          </a>
        </div>
        <div className="hero-stats" aria-label="Key product facts">
          <div className="hero-stat-item">
            <strong className="hero-stat-value">1</strong>
            <span className="hero-stat-label">ACTIVE INGREDIENT</span>
          </div>
          <div className="hero-stat-item">
            <strong className="hero-stat-value">500 mg</strong>
            <span className="hero-stat-label">PER CAPSULE</span>
          </div>
          <div className="hero-stat-item">
            <strong className="hero-stat-value">Daily</strong>
            <span className="hero-stat-label">SIMPLE ROUTINE</span>
          </div>
        </div>
      </div>
      <div className="hero-art" aria-label="Meet your gut microbiome" role="img">
        <div ref={moleculeRef} className="molecule-art molecule-wrapper" aria-hidden="true">
          <img className="molecule-image" src={molecule} alt="" />
          <svg
            ref={svgRef}
            className="molecule-fx-svg"
            viewBox="0 0 1567 1004"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <filter id="heroMoleculeGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="7" result="blur1" />
                <feGaussianBlur stdDeviation="15" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur2" />
                  <feMergeNode in="blur1" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="heroParticleGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="pBlur" />
                <feMerge>
                  <feMergeNode in="pBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Ambient soft glow along pathway */}
            <path
              id="heroMoleculeTrack"
              d={MOLECULE_PATH}
              stroke="rgba(255, 225, 175, 0.35)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#heroMoleculeGlow)"
              className="molecule-path-ambient"
            />

            {/* Glowing micro-particles moving slowly along the pathway */}
            <circle r="4" fill="#ffffff" filter="url(#heroParticleGlow)" opacity="0.9">
              <animateMotion dur="8.4s" repeatCount="indefinite" path={MOLECULE_PATH} />
            </circle>
            <circle r="3.2" fill="#ffe394" filter="url(#heroParticleGlow)" opacity="0.85">
              <animateMotion dur="10.8s" begin="-3.2s" repeatCount="indefinite" path={MOLECULE_PATH} />
            </circle>
            <circle r="4.5" fill="#ffffff" filter="url(#heroParticleGlow)" opacity="0.95">
              <animateMotion dur="13.2s" begin="-6.5s" repeatCount="indefinite" path={MOLECULE_PATH} />
            </circle>
            <circle r="2.8" fill="#ffcceb" filter="url(#heroParticleGlow)" opacity="0.8">
              <animateMotion dur="9.6s" begin="-1.8s" repeatCount="indefinite" path={MOLECULE_PATH} />
            </circle>
            <circle r="3.6" fill="#e8c7ff" filter="url(#heroParticleGlow)" opacity="0.9">
              <animateMotion dur="12.0s" begin="-8.2s" repeatCount="indefinite" path={MOLECULE_PATH} />
            </circle>
          </svg>
        </div>
        {isNearViewport && (
          <HeroMascot3D
            onCapsuleTouch={triggerCapsuleGlow}
            onWalkComplete={handleWalkComplete}
            onReplayStart={handleReplayStart}
          />
        )}
        <MascotSpeechBubble
          visible={showMascotQuote}
          text={"Hi! I’m Tabby — ready to fuel\nyour gut with butyrate?"}
          className="hero-speech"
        />
        <div ref={capsuleRef} className="capsule-art">
          <div className="capsule-floater">
            <img className="capsule-image" src={capsule} alt="Third Biome GTB capsule" />
            <div
              className="capsule-light-sweep"
              style={{
                WebkitMaskImage: `url("${capsule}")`,
                maskImage: `url("${capsule}")`,
              }}
              aria-hidden="true"
            />
            <div
              className="capsule-shimmer"
              style={{
                WebkitMaskImage: `url("${capsule}")`,
                maskImage: `url("${capsule}")`,
              }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
      <span className="hero-bottom-fade" aria-hidden="true" />
      <span className="hero-glow" aria-hidden="true" />
    </section>
  );
}

export default memo(Hero);
