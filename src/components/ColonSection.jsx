import { useEffect, useRef, useState, Suspense, lazy, useCallback, memo } from 'react';
import colon from '../assets/images/colon-section-art-clean.webp';
import colonMobile from '../assets/images/colon-section-art-mobile.png';
import capsule from '../assets/images/capsule-green-ball.webp';
import MascotSpeechBubble from './MascotSpeechBubble.jsx';
import { ArrowRightIcon } from './ArrowIcon.jsx';
import { useNearViewport } from '../utils/useNearViewport.js';

const ColonMascot3D = lazy(() => import('./ColonMascot3D.jsx'));

/*
 * Section 05 – Where It Matters | Colon Capsule Travel Pathway
 * Enters from Section 04's bottom-left exit via the top S-curved connector (x ≈ 730, y = 0),
 * travels cleanly centered down the S-curve into the upper-left descending colon (x ≈ 498),
 * rounds the lower-left curve and horizontal colon up to the circular zoom loupe (x ≈ 845),
 * hides smoothly behind the loupe, and exits down the lower vertical stem (x ≈ 734, y = 975).
 *
 * Coordinates in colon-section-art-clean.webp space (1346 × 1168).
 */
const COLON_SPLINE_POINTS = [
  { x: 494.0, y: 0.0, r: 90.0 },     // Top S-curve entrance (joins Section 04 bottom exit)
  { x: 502.0, y: 40.0, r: 88.0 },
  { x: 504.0, y: 80.0, r: 94.0 },
  { x: 496.0, y: 120.0, r: 112.0 },
  { x: 472.0, y: 160.0, r: 130.0 },
  { x: 410.0, y: 200.0, r: 142.0 },
  { x: 345.0, y: 240.0, r: 140.0 },
  { x: 295.0, y: 280.0, r: 132.0 },
  { x: 258.0, y: 320.0, r: 122.0 },
  { x: 222.0, y: 360.0, r: 112.0 },
  { x: 198.0, y: 400.0, r: 104.0 },
  { x: 184.0, y: 450.0, r: 96.0 },
  { x: 176.0, y: 500.0, r: 92.0 },   // Left descending colon centerline
  { x: 176.0, y: 550.0, r: 90.0 },
  { x: 168.0, y: 600.0, r: 90.0 },
  { x: 168.0, y: 650.0, r: 88.0 },
  { x: 180.0, y: 700.0, r: 78.0 },
  { x: 198.0, y: 740.0, r: 60.0 },
  { x: 240.0, y: 775.0, r: 38.0 },   // Bottom-left curve
  { x: 300.0, y: 800.0, r: 18.0 },
  { x: 365.0, y: 805.0, r: 2.0 },    // Lower horizontal colon
  { x: 430.0, y: 795.0, r: -10.0 },
  { x: 490.0, y: 780.0, r: -16.0 },
  { x: 550.0, y: 768.0, r: -16.0 },
  { x: 610.0, y: 758.0, r: -12.0 },  // Approaching circular zoom loupe
  { x: 665.0, y: 752.0, r: 0.0 },    // Entering circular zoom loupe
  { x: 720.0, y: 765.0, r: 30.0 },
  { x: 760.0, y: 800.0, r: 90.0 },
  { x: 735.0, y: 845.0, r: 140.0 },  // Loop behind loupe
  { x: 680.0, y: 880.0, r: 160.0 },
  { x: 615.0, y: 905.0, r: 158.0 },
  { x: 555.0, y: 930.0, r: 140.0 },
  { x: 510.0, y: 960.0, r: 112.0 },
  { x: 492.0, y: 995.0, r: 94.0 },   // Emerging into lower vertical stem
  { x: 492.0, y: 1040.0, r: 90.0 },
  { x: 493.0, y: 1090.0, r: 90.0 },
  { x: 491.0, y: 1140.0, r: 90.0 },  // Bottom exit
];
const COLON_W = 1346;
const COLON_H = 1168;
const COLON_MOBILE_W = 957;
const COLON_MOBILE_H = 1644;

const COLON_MOBILE_SPLINE_POINTS = [
  { x: 534, y: -20, r: 90 },
  { x: 547, y: 45, r: 88 },
  { x: 557, y: 135, r: 92 },
  { x: 544, y: 225, r: 105 },
  { x: 504, y: 315, r: 120 },
  { x: 440, y: 395, r: 130 },
  { x: 359, y: 450, r: 135 },
  { x: 288, y: 495, r: 135 },
  { x: 252, y: 540, r: 130 },
  { x: 200, y: 585, r: 125 },
  { x: 168, y: 630, r: 115 },
  { x: 140, y: 675, r: 100 },
  { x: 135, y: 765, r: 90 },
  { x: 135, y: 855, r: 85 },
  { x: 139, y: 900, r: 75 },
  { x: 154, y: 945, r: 50 },
  { x: 240, y: 995, r: 15 },
  { x: 360, y: 1015, r: 0 },
  { x: 464, y: 1015, r: -5 },
  { x: 620, y: 1005, r: -15 },
  { x: 745, y: 965, r: -45 },
  { x: 795, y: 880, r: -85 },
  { x: 810, y: 780, r: -95 },
  { x: 775, y: 675, r: -120 },
  { x: 694, y: 585, r: -155 },
  { x: 610, y: 645, r: 145 },
  { x: 530, y: 705, r: 155 },
  { x: 473, y: 720, r: 155 },
  { x: 362, y: 765, r: 145 },
  { x: 314, y: 810, r: 135 },
  { x: 260, y: 855, r: 115 },
  { x: 240, y: 945, r: 75 },
  { x: 310, y: 1035, r: 45 },
  { x: 454, y: 1125, r: 40 },
  { x: 510, y: 1215, r: 80 },
  { x: 487, y: 1260, r: 120 },
  { x: 368, y: 1350, r: 95 },
  { x: 375, y: 1410, r: 90 },
  { x: 379, y: 1485, r: 90 },
];

function isMobileColonViewport() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  const isBaseMobile = window.matchMedia('(max-width: 1024px), (max-width: 1366px) and (pointer: coarse)').matches;
  const isLandscapeTablet = window.matchMedia(
    '(min-width: 700px) and (max-width: 1024px) and (orientation: landscape), (min-width: 700px) and (max-width: 1366px) and (pointer: coarse) and (orientation: landscape)'
  ).matches;
  return isBaseMobile && !isLandscapeTablet;
}

// Stop point before the circular zoom loupe
const STOP_P = 0.500;

// Complete colon path across the colon, under callout loupe, and down the descending colon
const COLON_PATH_POINTS = COLON_SPLINE_POINTS;

// Green particle system traversing centered inside the colon tunnel
const BEADS = [
  { id: 0, offset: 0.000, scale: 0.90, opacity: 0.78, lat: 4.0, tier: 'large' },
  { id: 1, offset: 0.032, scale: 0.40, opacity: 0.70, lat: -5.0, tier: 'small' },
  { id: 2, offset: 0.064, scale: 0.64, opacity: 0.74, lat: 3.0, tier: 'medium' },
  { id: 3, offset: 0.096, scale: 0.48, opacity: 0.72, lat: -4.0, tier: 'small' },
  { id: 4, offset: 0.128, scale: 0.80, opacity: 0.76, lat: 2.0, tier: 'large' },
  { id: 5, offset: -0.028, scale: 0.44, opacity: 0.70, lat: -4.0, tier: 'small' },
  { id: 6, offset: -0.056, scale: 0.58, opacity: 0.74, lat: 5.0, tier: 'medium' },
  { id: 7, offset: -0.086, scale: 0.68, opacity: 0.74, lat: -3.0, tier: 'medium' },
  { id: 8, offset: -0.116, scale: 0.76, opacity: 0.76, lat: 4.0, tier: 'large' },
  { id: 9, offset: -0.148, scale: 0.34, opacity: 0.68, lat: -2.0, tier: 'extra-small' },
  { id: 10, offset: -0.178, scale: 0.40, opacity: 0.70, lat: 5.0, tier: 'small' },
  { id: 11, offset: -0.210, scale: 0.62, opacity: 0.74, lat: -4.0, tier: 'medium' },
  { id: 12, offset: -0.242, scale: 0.44, opacity: 0.72, lat: 3.0, tier: 'small' },
];

function getSplinePoint(points, prog) {
  const clamped = Math.min(Math.max(prog, 0), 1);
  const idx = clamped * (points.length - 1);
  const i0 = Math.floor(idx);
  const i1 = Math.min(i0 + 1, points.length - 1);
  const frac = idx - i0;

  const p0 = points[i0];
  const p1 = points[i1];

  return {
    x: p0.x + (p1.x - p0.x) * frac,
    y: p0.y + (p1.y - p0.y) * frac,
    r: p0.r + (p1.r - p0.r) * frac,
  };
}

function ColonSection() {
  const sectionRef = useRef(null);
  const beadRefs = useRef([]);
  const kickerRef = useRef(null);
  const gsapCtxRef = useRef(null);
  const animProgressRef = useRef({ p: 0 });
  const [speechVisible, setSpeechVisible] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [isMobileView, setIsMobileView] = useState(isMobileColonViewport);
  const isNearViewport = useNearViewport(sectionRef);
  const speechTimerRef = useRef(null);
  const jumpTimerRef = useRef(null);

  useEffect(() => {
    const syncViewport = () => setIsMobileView(isMobileColonViewport());
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, []);
  const floatOffsetsRef = useRef(BEADS.map(() => ({ x: 0, y: 0 })));
  const floatTweensRef = useRef([]);

  const handleReplayClick = useCallback(() => {
    const playFn = sectionRef.current?._replayAnim;
    if (playFn) playFn();
    window.dispatchEvent(new CustomEvent('replay-colon-mascot'));
  }, []);

  const handleMascotClick = useCallback(() => {
    if (speechVisible) {
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
      setIsJumping(false);
      requestAnimationFrame(() => {
        setIsJumping(true);
      });
      jumpTimerRef.current = window.setTimeout(() => {
        setIsJumping(false);
      }, 620);
      return;
    }
    handleReplayClick();
  }, [speechVisible, handleReplayClick]);

  const handleContinueClick = useCallback(() => {
    const section = sectionRef.current;
    const goToNext = () => {
      const nextSection = document.querySelector('#approach, section.approach-section');
      if (nextSection) {
        nextSection.scrollIntoView({ behavior: 'smooth' });
      }
    };
    if (section && typeof section._handleNextAction === 'function') {
      const handled = section._handleNextAction(goToNext);
      if (handled) return;
    }
    goToNext();
  }, []);

  const handleStageSelect = useCallback((stageIndex) => {
    if (stageIndex === 0) {
      document.querySelector('#how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    } else if (stageIndex === 1) {
      document.querySelector('#transit')?.scrollIntoView({ behavior: 'smooth' });
    } else if (stageIndex === 2) {
      handleMascotClick();
    }
  }, [handleMascotClick]);

  // Dynamic tracking reference for 3D mascot cell discovery synchronization
  const colonTrackingRef = useRef({
    x: 0.75,
    y: 0.55,
    progress: 0,
    stopP: 0.480,
    phase: 'unstarted',
    activeCount: 0,
  });

  // Animation lifecycle & state machine refs
  const colonPhaseRef = useRef('unstarted'); // 'unstarted' | 'entering' | 'resting' | 'traveling_remaining' | 'completed'
  const entryTimelineRef = useRef(null);
  const remainingTimelineRef = useRef(null);
  const pendingNextCallbackRef = useRef(null);
  const queueRemainingTravelOnEntryRef = useRef(false);

  useEffect(() => {
    let ctx;
    let resizeTimer;
    let rafId;

    async function initAnim() {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger.js');
      gsap.registerPlugin(ScrollTrigger);

      const section = sectionRef.current;
      const beads = beadRefs.current;
      const firstCap = beads[0];
      if (!section || !firstCap) return;

      const activeColonW = isMobileView ? COLON_MOBILE_W : COLON_W;
      const activeColonH = isMobileView ? COLON_MOBILE_H : COLON_H;
      const activeColonPoints = isMobileView ? COLON_MOBILE_SPLINE_POINTS : COLON_PATH_POINTS;

      let cachedLayout = null;
      const updateLayout = () => {
        const colonImg = section.querySelector('.colon-system-art');
        const art = firstCap ? firstCap.parentElement : null;
        if (!colonImg || !art) return;

        const imgRect = colonImg.getBoundingClientRect();
        const artRect = art.getBoundingClientRect();
        if (imgRect.width === 0 || imgRect.height === 0) return;

        cachedLayout = {
          imgLeft: imgRect.left,
          imgTop: imgRect.top,
          artLeft: artRect.left,
          artTop: artRect.top,
          scaleX: imgRect.width / activeColonW,
          scaleY: imgRect.height / activeColonH,
        };
      };

      const getBaseCapSize = () => {
        if (firstCap && firstCap.offsetWidth) return firstCap.offsetWidth;
        if (typeof window !== 'undefined' && window.innerWidth <= 620) {
          return window.innerWidth <= 380 ? 16 : 18;
        }
        return 56;
      };

      const updateCapsule = (prog) => {
        if (!cachedLayout) updateLayout();
        if (!cachedLayout) return;

        const { imgLeft, imgTop, artLeft, artTop, scaleX, scaleY } = cachedLayout;

        const clampedProg = Math.min(Math.max(prog, 0), 1);
        animProgressRef.current.p = clampedProg;

        const currentProg = -0.10 + clampedProg * 1.35;

        beadRefs.current.forEach((el, i) => {
          if (!el || !BEADS[i]) return;

          const { offset, scale, opacity: targetOpacity, lat = 0 } = BEADS[i];
          const beadProg = currentProg - offset;

          // Ensure beads appear cleanly inside the top S-curve connector
          if (beadProg < 0.015) {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            return;
          }

          // After exiting out the bottom of the descending tube
          if (beadProg > 1.02) {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            return;
          }

          const clampedBeadProg = Math.max(0, Math.min(1.0, beadProg));
          const pt = getSplinePoint(activeColonPoints, clampedBeadProg);

          // Dampen lateral offset in the narrow S-curve connector so beads stay dead-center
          const entryDamp = Math.min(1.0, Math.max(0.0, (beadProg - 0.28) / 0.10));
          const effectiveLat = lat * entryDamp;

          // Calculate lateral offset perpendicular to tangent angle r
          const rad = (pt.r * Math.PI) / 180.0;
          const nx = -Math.sin(rad) * effectiveLat;
          const ny = Math.cos(rad) * effectiveLat;

          const floatOffset = floatOffsetsRef.current[i] || { x: 0, y: 0 };
          const capSize = getBaseCapSize();
          const x = imgLeft + (pt.x + nx) * scaleX - artLeft - capSize / 2 + floatOffset.x;
          const y = imgTop + (pt.y + ny) * scaleY - artTop - capSize / 2 + floatOffset.y;

          let alpha = targetOpacity;

          // 1. Smooth fade in near the top S-curve entrance
          if (beadProg < 0.055) {
            alpha = Math.max(0, Math.min(targetOpacity, ((beadProg - 0.015) / 0.040) * targetOpacity));
          }
          // 2. Smoothly hide behind the circular zoom loupe (x >= 635, y between 620 and 965)
          else if (pt.x >= 635 && pt.y >= 620 && pt.y <= 965) {
            if (pt.x < 665 && pt.y < 860) {
              alpha = Math.max(0, Math.min(targetOpacity, ((665 - pt.x) / 30) * targetOpacity));
            } else if (pt.y > 925) {
              alpha = Math.max(0, Math.min(targetOpacity, ((pt.y - 925) / 35) * targetOpacity));
            } else {
              alpha = 0;
            }
          }
          // 4. Emerging from under the third image into the lower vertical tube (Point 77 / beadProg ≈ 0.917): smoothly reappears
          else if (beadProg > 0.895 && beadProg <= 0.925) {
            const fadeIn = (beadProg - 0.895) / 0.030;
            alpha = Math.max(0, Math.min(targetOpacity, fadeIn * targetOpacity));
          }
          // 5. Smooth fade out as beads exit out the bottom of the descending vertical colon tube (beadProg >= 0.97)
          else if (beadProg >= 0.97) {
            const fadeOut = Math.max(0, 1 - (beadProg - 0.97) / 0.03);
            alpha = targetOpacity * fadeOut;
          }
          // 6. Normal travel along the red line (transverse colon, descending colon, horizontal colon, and vertical tube)
          else {
            alpha = targetOpacity;
          }

          // Faded natural translucency matching Section 04 (no harsh neon glow)
          el.style.filter = '';

          el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${pt.r}deg) scale(${scale})`;
          el.style.opacity = `${alpha}`;
          el.style.visibility = alpha > 0.01 ? 'visible' : 'hidden';
        });

        // Update real-time coordinates for mascot cell discovery gaze & gesture tracking
        colonTrackingRef.current = {
          x: 0.74,
          y: 0.54,
          progress: clampedProg,
          stopP: STOP_P,
          phase: colonPhaseRef.current,
          activeCount: BEADS.filter((b) => b.opacity > 0.1).length,
        };
      };

      const startFloating = () => {
        if (floatTweensRef.current.length > 0) return;

        const tweens = BEADS.map((b, i) => {
          let yDist = -3.5 - (i % 3) * 0.9;
          let xDist = (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 3) * 0.4);
          let dur = 2.0 + (i % 4) * 0.3;

          if (b.tier === 'extra-small') {
            yDist = -1.5 - (i % 3) * 0.4;
            xDist = (i % 2 === 0 ? 1 : -1) * (0.6 + (i % 2) * 0.3);
            dur = 2.1 + (i % 3) * 0.25;
          } else if (b.tier === 'small') {
            yDist = -2.2 - (i % 3) * 0.5;
            xDist = (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 3) * 0.3);
            dur = 2.5 + (i % 4) * 0.3;
          } else if (b.tier === 'medium') {
            yDist = -2.8 - (i % 3) * 0.6;
            xDist = (i % 2 === 0 ? 1 : -1) * (1.0 + (i % 3) * 0.4);
            dur = 2.9 + (i % 4) * 0.35;
          }

          const del = (i * 0.14) % 1.5;

          return gsap.to(floatOffsetsRef.current[i], {
            y: yDist,
            x: xDist,
            duration: dur,
            delay: del,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            onUpdate: i === 0 ? () => updateCapsule(animProgressRef.current.p) : undefined,
          });
        });
        floatTweensRef.current = tweens;
      };

      const stopFloating = () => {
        if (floatTweensRef.current.length > 0) {
          floatTweensRef.current.forEach((tw) => tw.kill());
          floatTweensRef.current = [];
        }
        floatOffsetsRef.current.forEach((offset, idx) => {
          gsap.to(offset, {
            x: 0,
            y: 0,
            duration: 0.35,
            ease: 'power2.out',
            onUpdate: idx === 0 ? () => updateCapsule(animProgressRef.current.p) : undefined,
            onComplete: () => {
              offset.x = 0;
              offset.y = 0;
            },
          });
        });
      };

      const handleResize = () => {
        cachedLayout = null;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            updateLayout();
            updateCapsule(animProgressRef.current.p);
          });
        }, 50);
      };

      const colonImg = section.querySelector('.colon-system-art');
      if (colonImg && !colonImg.complete) {
        colonImg.addEventListener('load', () => {
          updateLayout();
          updateCapsule(animProgressRef.current.p);
        }, { once: true });
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        updateCapsule(1.0);
        return;
      }

      ctx = gsap.context(() => {
        // "06 / WHERE IT MATTERS" text glides in smoothly from the left side every time user reaches section
        if (kickerRef.current) {
          const kickerAnim = gsap.fromTo(
            kickerRef.current,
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
            onLeave: () => gsap.set(kickerRef.current, { x: -55, opacity: 0 }),
            onLeaveBack: () => gsap.set(kickerRef.current, { x: -55, opacity: 0 }),
          });

          if (ScrollTrigger.isInViewport(section)) {
            kickerAnim.play();
          }
        }

        // The red 'X' stop place right before the circular zoom loupe ("third image"):
        // At STOP_P (0.4430), the lead bead (id 8) is positioned directly at Point 56 (x ≈ 767, y ≈ 528),
        // with trailing balls naturally dispersed along the lower horizontal and descending colon.

        const playRemainingTravel = (onComplete) => {
          stopFloating();
          if (entryTimelineRef.current) entryTimelineRef.current.kill();
          if (remainingTimelineRef.current) remainingTimelineRef.current.kill();

          colonPhaseRef.current = 'traveling_remaining';
          pendingNextCallbackRef.current = onComplete;

          const currentP = animProgressRef.current.p;
          if (currentP >= 0.99) {
            colonPhaseRef.current = 'completed';
            if (onComplete) onComplete();
            return;
          }

          const remainingFraction = Math.max(0.1, (1.0 - currentP) / (1.0 - STOP_P));
          const dur = Math.max(1.8, 4.2 * remainingFraction);

          const remTl = gsap.timeline({
            paused: true,
            onUpdate: () => {
              updateCapsule(animProgressRef.current.p);
            },
            onComplete: () => {
              colonPhaseRef.current = 'completed';
              beadRefs.current.forEach((el) => {
                if (el) {
                  el.style.opacity = '0';
                  el.style.visibility = 'hidden';
                }
              });
              const cb = pendingNextCallbackRef.current;
              pendingNextCallbackRef.current = null;
              if (cb) cb();
            },
          });

          remTl.fromTo(
            animProgressRef.current,
            { p: currentP },
            {
              p: 1.0,
              duration: dur,
              ease: 'power1.inOut',
            }
          );

          remainingTimelineRef.current = remTl;
          remTl.restart();
        };

        // Complete trajectory animation along the user's exact red line:
        // Starts at top-right opening starting line (Point 0), traverses along upper colon,
        // left descending colon, and stops at the Red 'X' mark (Point 56).
        // Balls gently float while resting at the stop place.
        const playEntryAnimation = () => {
          cachedLayout = null;
          updateLayout();
          const c3 = document.querySelector('.journey-capsule');
          if (c3) { c3.style.opacity = '0'; c3.style.visibility = 'hidden'; }
          document.querySelectorAll('.transit-capsule').forEach((el) => {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          });

          stopFloating();
          if (entryTimelineRef.current) entryTimelineRef.current.kill();
          if (remainingTimelineRef.current) remainingTimelineRef.current.kill();

          beadRefs.current.forEach((el) => {
            if (el) {
              el.style.opacity = '0';
              el.style.visibility = 'hidden';
            }
          });

          animProgressRef.current.p = 0.0;
          updateCapsule(0.0);

          colonPhaseRef.current = 'entering';
          if (speechTimerRef.current) {
            window.clearTimeout(speechTimerRef.current);
            speechTimerRef.current = null;
          }
          setSpeechVisible(false);
          setIsJumping(false);
          colonTrackingRef.current.lookAtVisitor = false;
          queueRemainingTravelOnEntryRef.current = false;
          pendingNextCallbackRef.current = null;

          const tl = gsap.timeline({
            paused: true,
            onUpdate: () => {
              updateCapsule(animProgressRef.current.p);
            },
            onComplete: () => {
              colonPhaseRef.current = 'completed';
              beadRefs.current.forEach((el) => {
                if (el) {
                  el.style.opacity = '0';
                  el.style.visibility = 'hidden';
                }
              });
              colonTrackingRef.current.lookAtVisitor = true;
              if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
              speechTimerRef.current = window.setTimeout(() => {
                setSpeechVisible(true);
              }, 420);
            },
          });

          tl.fromTo(
            animProgressRef.current,
            { p: 0.0 },
            {
              p: 1.0,
              duration: 5.4,
              ease: 'none',
            }
          );

          entryTimelineRef.current = tl;
          tl.restart();
        };

        // Reverse scroll entrance: immediately restores Section 05 into its exact
        // multi-line resting state with clean bend and live floating bobbing
        const playReverseEntry = () => {
          cachedLayout = null;
          updateLayout();
          stopFloating();
          if (entryTimelineRef.current) entryTimelineRef.current.kill();
          if (remainingTimelineRef.current) remainingTimelineRef.current.kill();

          animProgressRef.current.p = STOP_P;
          updateCapsule(STOP_P);
          colonPhaseRef.current = 'resting';
          startFloating();

          gsap.fromTo(
            beadRefs.current.filter(Boolean),
            { opacity: 0 },
            {
              opacity: (i) => {
                const b = BEADS[i];
                const beadProg = (-0.20 + STOP_P * 1.55) - (b ? b.offset : 0);
                if (beadProg < 0.040 || (beadProg >= 0.310 && beadProg <= 0.408)) return 0;
                return b ? b.opacity : 0.75;
              },
              duration: 0.35,
              ease: 'power2.out',
              stagger: 0.015,
              onComplete: () => {
                updateCapsule(STOP_P);
              },
            }
          );
        };

        section._replayAnim = playEntryAnimation;
        section._handleNextAction = null;

        // Initial render
        updateCapsule(0);

        // Helper to check if section is actively in the viewport
        const isSectionInView = () => {
          if (!section) return false;
          const rect = section.getBoundingClientRect();
          return rect.bottom > 80 && rect.top < window.innerHeight - 80;
        };

        // Section 05 Main Trigger:
        // Handles both forward entrance (from Transit) and back scroll entrance (from Approach)
        // Guarded against false onLeave triggers during scroll navigation
        ScrollTrigger.create({
          trigger: section,
          start: 'top 70%',
          end: 'bottom 20%',
          onEnter: () => {
            cachedLayout = null;
            playEntryAnimation();
            window.dispatchEvent(new CustomEvent('replay-colon-mascot'));
            setTimeout(() => {
              updateLayout();
              updateCapsule(animProgressRef.current.p);
            }, 300);
            setTimeout(() => {
              updateLayout();
              updateCapsule(animProgressRef.current.p);
            }, 1350);
          },
          onEnterBack: () => {
            cachedLayout = null;
            playEntryAnimation();
            window.dispatchEvent(new CustomEvent('replay-colon-mascot'));
            setTimeout(() => {
              updateLayout();
              updateCapsule(animProgressRef.current.p);
            }, 300);
            setTimeout(() => {
              updateLayout();
              updateCapsule(animProgressRef.current.p);
            }, 1350);
          },
          onLeave: () => {
            if (isSectionInView()) return;
            stopFloating();
            if (entryTimelineRef.current) entryTimelineRef.current.kill();
            if (remainingTimelineRef.current) remainingTimelineRef.current.kill();
            beadRefs.current.forEach((el) => {
              if (el) {
                el.style.opacity = '0';
                el.style.visibility = 'hidden';
              }
            });
            colonPhaseRef.current = 'unstarted';
            queueRemainingTravelOnEntryRef.current = false;
            pendingNextCallbackRef.current = null;
          },
          onLeaveBack: () => {
            if (isSectionInView()) return;
            stopFloating();
            if (entryTimelineRef.current) entryTimelineRef.current.kill();
            if (remainingTimelineRef.current) remainingTimelineRef.current.kill();
            beadRefs.current.forEach((el) => {
              if (el) {
                el.style.opacity = '0';
                el.style.visibility = 'hidden';
              }
            });
            colonPhaseRef.current = 'unstarted';
            queueRemainingTravelOnEntryRef.current = false;
            pendingNextCallbackRef.current = null;
          },
        });

        // If Section 05 is already in viewport on page load
        if (ScrollTrigger.isInViewport(section)) {
          playEntryAnimation();
        }

        window.addEventListener('resize', handleResize);
      }, section);

      gsapCtxRef.current = {
        revert: () => {
          if (entryTimelineRef.current) entryTimelineRef.current.kill();
          if (remainingTimelineRef.current) remainingTimelineRef.current.kill();
          stopFloating();
          section._handleNextAction = null;
          ctx.revert();
          window.removeEventListener('resize', handleResize);
          clearTimeout(resizeTimer);
          cancelAnimationFrame(rafId);
        },
      };
    }

    initAnim();

    return () => {
      if (gsapCtxRef.current) gsapCtxRef.current.revert();
    };
  }, [isMobileView]);

  return (
    <section ref={sectionRef} className="journey-section colon-section" id="colon" aria-labelledby="colon-title">
      <div className="journey-copy colon-copy">
        <p ref={kickerRef} className="section-kicker">06 / WHERE IT MATTERS</p>
        <h2 id="colon-title">Right where<br />it matters.</h2>
        <p className="journey-description">Inside your colon, butyrate helps fuel the cells <br />that form your gut lining.</p>
        <div className={`journey-progress journey-stepper-card${speechVisible ? ' is-popup-visible' : ''}`} aria-label="Journey complete: colon, step 3 of 3">
          <div className="journey-stepper-track" role="tablist" aria-label="Digestive journey stages">
            {['Stomach', 'Transit', 'Colon'].map((name, index) => {
              const isCompleted = index < 2;
              const isCurrent = index === 2;
              return (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  className={`journey-stepper-step${isCurrent ? ' is-active' : ''}${isCompleted ? ' is-complete' : ''}`}
                  onClick={() => handleStageSelect(index)}
                >
                  <span className="journey-stepper-node" aria-hidden="true" />
                  <span className="journey-stepper-label">{name}</span>
                </button>
              );
            })}
            <span className="journey-stepper-line journey-stepper-line-1 is-filled" aria-hidden="true" />
            <span className="journey-stepper-line journey-stepper-line-2 is-filled" aria-hidden="true" />
          </div>
          <div className="journey-stepper-actions">
            <button type="button" className="journey-replay-btn" onClick={handleReplayClick}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <span>Replay</span>
            </button>
            <button type="button" className="journey-continue-btn" onClick={handleContinueClick}>
              <span>See Our Approach</span>
              <span className="journey-continue-arrow" aria-hidden="true"><ArrowRightIcon /></span>
            </button>
          </div>
        </div>
      </div>
      <div className="colon-art" aria-hidden="true">
        <img className="colon-system-art" src={isMobileView ? colonMobile : colon} alt="" />
        {BEADS.map((bead, i) => (
          <img
            key={bead.id}
            ref={(el) => (beadRefs.current[i] = el)}
            className={`colon-capsule colon-particle-${bead.tier} colon-capsule-anim colon-ball-${i + 1}`}
            src={capsule}
            alt=""
          />
        ))}
        <div
          className={`colon-mascot${isJumping ? ' is-jumping' : ''}`}
          onClick={handleMascotClick}
          style={{ cursor: 'pointer' }}
          title={speechVisible ? 'Click Tabby to jump' : 'Click Tabby to replay animation'}
        >
          <Suspense fallback={null}>
            {isNearViewport && <ColonMascot3D targetPosRef={colonTrackingRef} />}
          </Suspense>
          <div className="colon-mascot-shadow" aria-hidden="true" />
        </div>
        <MascotSpeechBubble
          visible={speechVisible}
          text={"This is where butyrate\ngets interesting!"}
          className="colon-speech"
          jumping={isJumping}
        />
      </div>
    </section>
  );
}

export default memo(ColonSection);
