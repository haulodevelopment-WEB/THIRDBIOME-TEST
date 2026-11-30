import { useEffect, useRef, Suspense, lazy, useCallback, memo } from 'react';
import colon from '../assets/images/colon-section-art-clean.webp';
import capsule from '../assets/images/capsule-green-ball.webp';

const ColonMascot3D = lazy(() => import('./ColonMascot3D.jsx'));

/*
 * Section 05 – Where It Matters | Colon Capsule Travel Pathway
 * Follows the user's exact red line:
 * - Starts at the top-right opening starting line (Point 0 at x ≈ 1250, y ≈ 148).
 * - Travels smoothly along the upper transverse colon (right to left).
 * - Curves around the upper-left bend and down the left descending colon.
 * - Curves through the lower horizontal colon up to the Red 'X' mark (Point 56 at x ≈ 767, y ≈ 528).
 * - As the balls reach the circular zoom loupe ("third image"), they become hidden.
 * - The journey continues through the colon tube behind the third image, emerges into the
 *   lower vertical descending tube (Point 77 at x ≈ 719, y ≈ 778), travels down to the bottom
 *   exit (Point 84 at x ≈ 715, y ≈ 980), and smoothly exits.
 *
 * Coordinates in colon-section-art-clean.webp space (1568 × 1003).
 */
const COLON_SPLINE_POINTS = [
  { x: 1250.0, y: 148.0, r: -153.1 }, // Point 0: Top-right opening starting line
  { x: 1224.3, y: 134.9, r: -151.7 }, // Point 1
  { x: 1198.9, y: 120.5, r: -153.6 }, // Point 2
  { x: 1172.4, y: 109.2, r: -163.5 }, // Point 3
  { x: 1143.7, y: 104.2, r: -176.6 }, // Point 4
  { x: 1114.6, y: 105.8, r: 171.2 },  // Point 5
  { x: 1086.5, y: 113.1, r: 160.9 },  // Point 6
  { x: 1059.8, y: 124.8, r: 153.4 },  // Point 7
  { x: 1034.5, y: 139.2, r: 148.6 },  // Point 8
  { x: 1010.3, y: 155.0, r: 146.6 },  // Point 9
  { x: 986.2, y: 171.0, r: 147.4 },   // Point 10
  { x: 961.5, y: 186.1, r: 150.3 },   // Point 11
  { x: 935.9, y: 199.7, r: 154.1 },   // Point 12
  { x: 909.4, y: 211.4, r: 158.4 },   // Point 13
  { x: 882.0, y: 221.0, r: 163.2 },   // Point 14
  { x: 853.8, y: 228.2, r: 168.1 },   // Point 15
  { x: 825.1, y: 233.0, r: 173.2 },   // Point 16
  { x: 796.2, y: 235.1, r: 178.4 },   // Point 17
  { x: 767.3, y: 234.6, r: -176.7 },  // Point 18
  { x: 738.4, y: 231.8, r: -172.5 },  // Point 19
  { x: 709.7, y: 227.0, r: -168.9 },  // Point 20
  { x: 681.3, y: 220.6, r: -166.0 },  // Point 21
  { x: 653.2, y: 212.9, r: -163.5 },  // Point 22
  { x: 625.6, y: 204.1, r: -161.4 },  // Point 23
  { x: 598.6, y: 194.5, r: -159.6 },  // Point 24
  { x: 572.3, y: 184.3, r: -158.4 },  // Point 25
  { x: 545.9, y: 173.6, r: -157.9 },  // Point 26
  { x: 518.9, y: 162.6, r: -158.1 },  // Point 27
  { x: 490.4, y: 151.3, r: -161.5 },  // Point 28
  { x: 461.2, y: 143.3, r: -176.2 },  // Point 29: Top-left bend
  { x: 434.2, y: 147.5, r: 153.6 },   // Point 30
  { x: 412.5, y: 167.4, r: 126.7 },   // Point 31
  { x: 399.3, y: 194.3, r: 108.8 },   // Point 32
  { x: 393.7, y: 222.7, r: 98.2 },    // Point 33
  { x: 391.0, y: 251.5, r: 94.7 },    // Point 34
  { x: 388.9, y: 280.4, r: 93.3 },    // Point 35: Left descending colon
  { x: 387.7, y: 309.3, r: 91.4 },    // Point 36
  { x: 387.6, y: 338.2, r: 89.8 },    // Point 37
  { x: 387.9, y: 367.2, r: 88.8 },    // Point 38
  { x: 388.7, y: 396.2, r: 86.7 },    // Point 39
  { x: 391.2, y: 425.0, r: 81.5 },    // Point 40
  { x: 397.3, y: 453.4, r: 73.5 },    // Point 41
  { x: 407.7, y: 480.5, r: 63.7 },    // Point 42
  { x: 422.9, y: 505.2, r: 53.6 },    // Point 43: Bottom-left curve
  { x: 442.1, y: 527.0, r: 44.2 },    // Point 44
  { x: 464.4, y: 545.6, r: 34.3 },    // Point 45
  { x: 489.7, y: 559.6, r: 23.9 },    // Point 46
  { x: 517.2, y: 568.9, r: 15.4 },    // Point 47
  { x: 545.5, y: 575.0, r: 9.8 },     // Point 48
  { x: 574.2, y: 578.8, r: 5.4 },     // Point 49
  { x: 603.4, y: 580.5, r: 0.1 },     // Point 50
  { x: 632.5, y: 578.9, r: -9.2 },    // Point 51
  { x: 660.1, y: 571.3, r: -21.3 },   // Point 52
  { x: 685.8, y: 558.1, r: -27.7 },   // Point 53
  { x: 711.5, y: 544.3, r: -24.5 },   // Point 54
  { x: 738.8, y: 534.0, r: -16.0 },   // Point 55
  { x: 767.2, y: 528.3, r: -6.8 },    // Point 56: Red 'X' mark before circular zoom loupe ("third image")
  { x: 796.1, y: 527.1, r: -0.0 },    // Point 57: Entering third image (hidden)
  { x: 825.1, y: 528.2, r: 3.0 },     // Point 58
  { x: 854.0, y: 530.1, r: 5.9 },     // Point 59
  { x: 882.8, y: 534.2, r: 11.4 },    // Point 60
  { x: 910.9, y: 541.6, r: 19.1 },    // Point 61
  { x: 936.7, y: 552.9, r: 28.1 },    // Point 62
  { x: 961.1, y: 568.4, r: 35.7 },    // Point 63
  { x: 986.1, y: 588.4, r: 45.8 },    // Point 64
  { x: 1003.5, y: 611.9, r: 74.3 },   // Point 65: Colon loop behind third image
  { x: 999.7, y: 636.8, r: 118.4 },   // Point 66
  { x: 977.8, y: 659.4, r: 141.3 },   // Point 67
  { x: 951.0, y: 675.7, r: 153.7 },   // Point 68
  { x: 924.0, y: 686.1, r: 162.0 },   // Point 69
  { x: 896.8, y: 693.3, r: 165.5 },   // Point 70
  { x: 869.1, y: 700.3, r: 165.4 },   // Point 71
  { x: 841.2, y: 707.8, r: 164.4 },   // Point 72
  { x: 813.2, y: 715.9, r: 163.1 },   // Point 73
  { x: 785.4, y: 724.8, r: 159.6 },   // Point 74
  { x: 758.7, y: 736.2, r: 150.1 },   // Point 75
  { x: 735.2, y: 753.6, r: 133.8 },   // Point 76
  { x: 718.9, y: 777.7, r: 111.9 },   // Point 77: Emerging into lower vertical tube (unhidden)
  { x: 714.2, y: 805.8, r: 93.7 },    // Point 78
  { x: 715.2, y: 835.3, r: 89.0 },    // Point 79
  { x: 715.2, y: 864.3, r: 90.3 },    // Point 80
  { x: 714.9, y: 893.1, r: 90.3 },    // Point 81: Vertical descending colon tube
  { x: 715.0, y: 922.1, r: 89.8 },    // Point 82
  { x: 715.1, y: 951.1, r: 90.0 },    // Point 83
  { x: 715.0, y: 980.0, r: 90.2 },    // Point 84: Bottom exit
];
const COLON_W = 1568;
const COLON_H = 1120;

// The red 'X' stop place right before the circular zoom loupe ("third image"):
// At p = 0.4430, the lead bead (id 8) is positioned directly at Point 56 (x ≈ 767, y ≈ 528),
// with trailing balls naturally dispersed along the lower horizontal and descending colon.
const STOP_P = 0.4430;

// Complete colon path across the colon, under callout loupe, and down the descending colon
const COLON_PATH_POINTS = COLON_SPLINE_POINTS;

// Multi-tier green particle system traversing the colon along the red path
// Organic, randomized ball sizes with generous spacing (breathing room) across staggered multi-line tracks
// At rest (STOP_P = 0.4430), balls are spaced comfortably across descending and horizontal colon; upper colon & bend are pristine
const BEADS = [
  // Left Descending Colon: Spacious distribution across Left, Center, and Right tracks
  { id: 0, offset: 0.000, scale: 0.94, opacity: 0.76, lat: 18.0, tier: 'large' },        // Hero large ball on left line
  { id: 1, offset: 0.024, scale: 0.38, opacity: 0.68, lat: -22.0, tier: 'small' },       // Small companion on right line
  { id: 2, offset: 0.048, scale: 0.64, opacity: 0.72, lat: -14.0, tier: 'medium' },      // Medium ball on right-center line
  { id: 3, offset: 0.060, scale: 0.48, opacity: 0.70, lat: 18.0, tier: 'small' },        // Small-medium companion on left line
  { id: 4, offset: 0.072, scale: 0.82, opacity: 0.74, lat: 2.0, tier: 'large' },         // Distinct large ball on center line

  // Lower Left Curve: Staggered across inner and outer curve lines
  { id: 5, offset: -0.020, scale: 0.42, opacity: 0.68, lat: 16.0, tier: 'small' },       // Small-medium companion on outer curve track
  { id: 6, offset: -0.040, scale: 0.56, opacity: 0.72, lat: -16.0, tier: 'medium' },     // Medium ball rounding the inner curve
  { id: 7, offset: -0.062, scale: 0.68, opacity: 0.72, lat: -14.0, tier: 'medium' },     // Medium-large ball on upper track

  // Bottom Horizontal Colon: Staggered across Upper, Center, and Lower horizontal tracks
  { id: 8, offset: -0.082, scale: 0.76, opacity: 0.74, lat: 16.0, tier: 'large' },       // Prominent large ball on lower track
  { id: 9, offset: -0.104, scale: 0.32, opacity: 0.66, lat: 2.0, tier: 'extra-small' },  // Small accent ball on center track
  { id: 10, offset: -0.124, scale: 0.38, opacity: 0.68, lat: -18.0, tier: 'small' },     // Small companion ball on upper track
  { id: 11, offset: -0.166, scale: 0.62, opacity: 0.72, lat: 14.0, tier: 'medium' },     // Medium ball on lower track
  { id: 12, offset: -0.205, scale: 0.44, opacity: 0.70, lat: -14.0, tier: 'small' },     // Small ball before callout loupe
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
  const floatOffsetsRef = useRef(BEADS.map(() => ({ x: 0, y: 0 })));
  const floatTweensRef = useRef([]);

  const handleMascotClick = useCallback(() => {
    const playFn = sectionRef.current?._replayAnim;
    if (playFn) playFn();
    window.dispatchEvent(new CustomEvent('replay-colon-mascot'));
  }, []);

  // Dynamic tracking reference for 3D mascot cell discovery synchronization
  const colonTrackingRef = useRef({
    x: 0.75,
    y: 0.55,
    progress: 0,
    stopP: 0.4430,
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
          scaleX: imgRect.width / COLON_W,
          scaleY: imgRect.height / COLON_H,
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

        // Map animation progress (0..1) so the entire bead group traverses from
        // the top-right starting line (Point 0) all the way to the bottom exit (Point 84)
        const currentProg = -0.20 + clampedProg * 1.55;

        beadRefs.current.forEach((el, i) => {
          if (!el || !BEADS[i]) return;

          const { offset, scale, opacity: targetOpacity, lat = 0 } = BEADS[i];
          const beadProg = currentProg - offset;

          // Ensure beads only appear once safely inside the colon lumen (Points 0-3 are outside/cut-edge)
          if (beadProg < 0.040) {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            return;
          }

          // After exiting out the bottom of the descending tube (Point 84 / x ≈ 715, y ≈ 980)
          if (beadProg > 1.02) {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            return;
          }

          const clampedBeadProg = Math.max(0, Math.min(1.0, beadProg));
          const pt = getSplinePoint(COLON_PATH_POINTS, clampedBeadProg);

          // Dampen lateral offset near the entry so beads stay centered inside the lumen and never clip outer walls
          const entryDamp = Math.min(1.0, Math.max(0.0, (beadProg - 0.040) / 0.045));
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

          // 1. Smooth fade in INSIDE the colon tube lumen (beadProg: 0.040 to 0.075)
          if (beadProg < 0.075) {
            alpha = Math.max(0, Math.min(targetOpacity, ((beadProg - 0.040) / 0.035) * targetOpacity));
          }
          // 2. Red circle mark place (top-left bend, Points 28 to 33.5): hide balls in this region
          else if (beadProg >= 0.310 && beadProg <= 0.408) {
            if (beadProg < 0.325) {
              // Smooth fade out into the bend
              const fadeOut = (0.325 - beadProg) / 0.015;
              alpha = Math.max(0, Math.min(targetOpacity, fadeOut * targetOpacity));
            } else if (beadProg <= 0.398) {
              // Completely hidden inside the red circle
              alpha = 0;
            } else {
              // Smooth fade in out of the bend into descending colon
              const fadeIn = (beadProg - 0.398) / 0.010;
              alpha = Math.max(0, Math.min(targetOpacity, fadeIn * targetOpacity));
            }
          }
          // 3. Entering third image (beadProg 0.670 to 0.705): smoothly fade out behind the circular zoom loupe
          else if (beadProg >= 0.670 && beadProg < 0.705) {
            const fadeOut = (0.705 - beadProg) / 0.035;
            alpha = Math.max(0, Math.min(targetOpacity, fadeOut * targetOpacity));
          }
          // 3. Completely hidden behind the circular zoom loupe ("third image") between beadProg = 0.705 and 0.895
          else if (beadProg >= 0.705 && beadProg <= 0.895) {
            alpha = 0;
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
        // "05 / WHERE IT MATTERS" text glides in smoothly from the left side every time user reaches section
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
          queueRemainingTravelOnEntryRef.current = false;
          pendingNextCallbackRef.current = null;

          const tl = gsap.timeline({
            paused: true,
            onUpdate: () => {
              updateCapsule(animProgressRef.current.p);
            },
            onComplete: () => {
              colonPhaseRef.current = 'resting';
              startFloating();
              if (queueRemainingTravelOnEntryRef.current) {
                queueRemainingTravelOnEntryRef.current = false;
                playRemainingTravel(pendingNextCallbackRef.current);
              }
            },
          });

          tl.fromTo(
            animProgressRef.current,
            { p: 0.0 },
            {
              p: STOP_P,
              duration: 2.8,
              ease: 'power1.out',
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

        // Expose scroll interceptor for fullpage navigation controller in App.jsx:
        // When user scrolls down while resting at the stop place, smoothly triggers
        // the remaining travel (disappearing behind the third image, emerging into
        // the lower vertical tube, and exiting at the bottom) before advancing to Section 06.
        section._handleNextAction = (onComplete) => {
          if (colonPhaseRef.current === 'resting') {
            playRemainingTravel(onComplete);
            return true;
          }
          if (colonPhaseRef.current === 'entering') {
            queueRemainingTravelOnEntryRef.current = true;
            pendingNextCallbackRef.current = onComplete;
            if (entryTimelineRef.current) {
              entryTimelineRef.current.timeScale(2.5);
            }
            return true;
          }
          if (colonPhaseRef.current === 'traveling_remaining') {
            pendingNextCallbackRef.current = onComplete;
            return true;
          }
          return false;
        };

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
            playReverseEntry();
            window.dispatchEvent(new CustomEvent('replay-colon-mascot'));
            setTimeout(() => {
              updateLayout();
              updateCapsule(STOP_P);
            }, 100);
            setTimeout(() => {
              updateLayout();
              updateCapsule(STOP_P);
            }, 400);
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
  }, []);

  return (
    <section ref={sectionRef} className="journey-section colon-section" id="colon" aria-labelledby="colon-title">
      <div className="journey-copy colon-copy">
        <p ref={kickerRef} className="section-kicker">05 / WHERE IT MATTERS</p>
        <h2 id="colon-title">Right where<br />it matters.</h2>
        <p className="journey-description">Inside your colon, butyrate helps fuel the cells<br />that form your gut lining.</p>
        <div className="journey-progress" aria-label="Journey complete: colon, step 3 of 3">
          <div className="journey-progress-heading"><strong>Follow the journey</strong><span>03 / 03</span></div>
          <div className="journey-progress-bars" aria-hidden="true"><span className="is-complete" /><span className="is-complete" /><span className="is-current" /></div>
          <div className="journey-stops"><span>Stomach</span><span>Transit</span><span className="is-active">Colon</span></div>
        </div>
      </div>
      <div className="colon-art" aria-hidden="true">
        <img className="colon-system-art" src={colon} alt="" />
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
          className="colon-mascot"
          onClick={handleMascotClick}
          style={{ cursor: 'pointer' }}
          title="Click Tabby to replay animation"
        >
          <Suspense fallback={null}>
            <ColonMascot3D targetPosRef={colonTrackingRef} />
          </Suspense>
          <div className="colon-mascot-shadow" aria-hidden="true" />
        </div>
        <div className="colon-speech">This is where butyrate<br />gets interesting!</div>
      </div>
    </section>
  );
}

export default memo(ColonSection);
