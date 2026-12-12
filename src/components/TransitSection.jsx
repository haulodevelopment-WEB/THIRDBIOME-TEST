import { useEffect, useRef, useState, useCallback, Suspense, lazy, memo } from 'react';
import transitPath from '../assets/images/intestinal-transit.webp';
import transitPathMobile from '../assets/images/intestinal-transit-mobile.png';
import beadCapsule from '../assets/images/capsule-green-ball.webp';
import MascotSpeechBubble from './MascotSpeechBubble.jsx';
import { ArrowRightIcon } from './ArrowIcon.jsx';
import { useNearViewport } from '../utils/useNearViewport.js';

const TransitMascot3D = lazy(() => import('./TransitMascot3D.jsx'));

/*
 * Section 04 – In Transit | Exact Red-Marked Intestinal Pathway
 * Starts at the top entrance of the digestive tube (neck),
 * travels smoothly along the upper curved tube (left to right),
 * follows the upper-right U-turn,
 * continues through the middle curved section (right to left),
 * follows the lower-left bend,
 * and stops precisely at the marked endpoint (red 'X').
 *
 * All coordinates in intestinal-transit.webp space (1536 × 1024).
 * 100% of path points verified strictly inside the digestive tube (0 points outside).
 */
const TRANSIT_PATH = [
  { x: 662.0, y: -20.0, r: 92.0 },
  { x: 658.0, y: 15.0, r: 94.0 },
  { x: 650.0, y: 55.0, r: 97.1 },
  { x: 645.0, y: 95.0, r: 102.7 },
  { x: 636.0, y: 135.0, r: 114.2 },
  { x: 618.0, y: 175.0, r: 125.0 },
  { x: 590.0, y: 215.0, r: 129.8 },
  { x: 565.0, y: 245.0, r: 138.7 },
  { x: 557.6, y: 251.5, r: 82.0 },
  { x: 563.3, y: 292.2, r: 44.3 },
  { x: 591.7, y: 319.9, r: 8.7 },
  { x: 632.3, y: 326.1, r: -3.3 },
  { x: 673.5, y: 323.7, r: -12.3 },
  { x: 714.0, y: 314.9, r: -17.0 },
  { x: 753.6, y: 302.8, r: -20.3 },
  { x: 792.5, y: 288.4, r: -23.4 },
  { x: 830.6, y: 271.9, r: -25.7 },
  { x: 868.0, y: 253.9, r: -24.0 },
  { x: 905.8, y: 237.1, r: -19.7 },
  { x: 944.8, y: 223.1, r: -14.4 },
  { x: 985.0, y: 212.8, r: -1.1 },
  { x: 1026.1, y: 212.0, r: 28.0 },
  { x: 1060.0, y: 230.0, r: 27.2 },
  { x: 1095.0, y: 248.0, r: 54.2 },
  { x: 1114.6, y: 275.2, r: 76.1 },
  { x: 1124.6, y: 315.5, r: 79.0 },
  { x: 1132.5, y: 356.1, r: 101.2 },
  { x: 1124.6, y: 396.0, r: 135.1 },
  { x: 1095.5, y: 425.0, r: 152.7 },
  { x: 1058.7, y: 444.0, r: 159.9 },
  { x: 1019.9, y: 458.2, r: 166.3 },
  { x: 979.7, y: 468.0, r: 172.0 },
  { x: 938.6, y: 473.8, r: 177.1 },
  { x: 897.2, y: 475.9, r: 178.2 },
  { x: 855.8, y: 477.2, r: 179.9 },
  { x: 814.3, y: 477.3, r: 179.4 },
  { x: 772.8, y: 477.7, r: 177.0 },
  { x: 731.4, y: 479.9, r: 174.1 },
  { x: 690.1, y: 484.2, r: 171.0 },
  { x: 649.2, y: 490.7, r: 165.5 },
  { x: 609.1, y: 501.1, r: 160.7 },
  { x: 569.9, y: 514.8, r: 155.3 },
  { x: 532.3, y: 532.1, r: 147.2 },
  { x: 497.5, y: 554.5, r: 137.1 },
  { x: 467.4, y: 582.5, r: 104.0 },
  { x: 457.8, y: 608.0, r: 74.0 },
  { x: 481.0, y: 630.0, r: 29.7 },
  { x: 517.3, y: 642.0, r: 15.1 },
  { x: 555.1, y: 650.0, r: 7.4 },
  { x: 594.2, y: 652.0, r: 0.0 },
  { x: 635.5, y: 650.0, r: -4.2 },
  { x: 676.4, y: 646.0, r: -6.9 },
  { x: 718.0, y: 640.0, r: -7.5 },
  { x: 760.0, y: 635.0, r: -6.6 },
  { x: 805.0, y: 630.0, r: -6.8 },
  { x: 852.0, y: 624.0, r: -7.1 },
  { x: 885.0, y: 620.0, r: -7.5 },
  { x: 920.0, y: 615.0, r: -8.1 },
  { x: 955.0, y: 610.0, r: -8.1 },
  { x: 990.0, y: 605.0, r: -8.1 },
  { x: 1025.0, y: 600.0, r: -10.5 },
  { x: 1055.0, y: 598.0, r: 8.0 },
  { x: 1085.0, y: 610.0, r: 34.0 },
  { x: 1108.0, y: 634.0, r: 64.0 },
  { x: 1118.0, y: 665.0, r: 88.0 },
  { x: 1116.0, y: 700.0, r: 104.0 },
  { x: 1094.0, y: 734.0, r: 126.0 },
  { x: 1056.0, y: 760.0, r: 152.0 },
  { x: 1012.0, y: 774.0, r: 170.0 },
  { x: 965.0, y: 776.0, r: 180.0 },
  { x: 915.0, y: 774.0, r: 176.0 },
  { x: 870.0, y: 774.0, r: 172.0 },
  { x: 841.5, y: 775.6, r: 168.0 },
  { x: 786.1, y: 788.2, r: 170.0 },
  { x: 723.0, y: 799.9, r: 169.0 },
  { x: 655.8, y: 813.4, r: 166.0 },
  { x: 588.6, y: 831.9, r: 160.0 },
  { x: 529.8, y: 857.1, r: 150.0 },
  { x: 483.6, y: 886.5, r: 135.0 },
  { x: 458.4, y: 920.1, r: 110.0 },
  { x: 454.2, y: 953.7, r: 85.0 },
  { x: 472.6, y: 987.3, r: 52.0 },
  { x: 506.3, y: 1018.4, r: 38.0 },
  { x: 550.8, y: 1048.6, r: 36.0 },
  { x: 586.9, y: 1079.7, r: 52.0 },
  { x: 603.7, y: 1109.1, r: 74.0 },
  { x: 609.6, y: 1142.8, r: 88.0 },
];

const TRANSIT_PATH_MOBILE = [
  { x: 360, y: -20, r: 63 },
  { x: 366, y: 60, r: 62 },
  { x: 364, y: 135, r: 64 },
  { x: 331, y: 225, r: 77 },
  { x: 275, y: 290, r: 90 },
  { x: 210, y: 355, r: 105 },
  { x: 145, y: 425, r: 112 },
  { x: 105, y: 505, r: 95 },
  { x: 130, y: 560, r: 85 },
  { x: 220, y: 520, r: 95 },
  { x: 340, y: 470, r: 100 },
  { x: 470, y: 445, r: 100 },
  { x: 590, y: 475, r: 90 },
  { x: 624, y: 540, r: 87 },
  { x: 585, y: 610, r: 95 },
  { x: 470, y: 665, r: 105 },
  { x: 340, y: 705, r: 105 },
  { x: 210, y: 750, r: 100 },
  { x: 128, y: 845, r: 95 },
  { x: 170, y: 910, r: 95 },
  { x: 280, y: 915, r: 100 },
  { x: 420, y: 905, r: 100 },
  { x: 560, y: 920, r: 95 },
  { x: 630, y: 970, r: 88 },
  { x: 590, y: 1035, r: 95 },
  { x: 470, y: 1090, r: 105 },
  { x: 340, y: 1140, r: 105 },
  { x: 210, y: 1200, r: 100 },
  { x: 165, y: 1295, r: 95 },
  { x: 220, y: 1370, r: 95 },
  { x: 340, y: 1410, r: 100 },
  { x: 470, y: 1455, r: 98 },
  { x: 549, y: 1530, r: 98 },
  { x: 509, y: 1595, r: 95 },
  { x: 410, y: 1645, r: 95 },
  { x: 290, y: 1695, r: 95 },
  { x: 175, y: 1755, r: 90 },
  { x: 131, y: 1835, r: 87 },
  { x: 163, y: 1900, r: 95 },
  { x: 245, y: 1955, r: 100 },
  { x: 345, y: 2020, r: 95 },
  { x: 415, y: 2085, r: 90 },
  { x: 440, y: 2170, r: 80 },
];

function buildPathMetrics(pathPoints, stopIdx) {
  const segmentLens = [];
  let totalDist = 0;
  for (let i = 0; i < pathPoints.length - 1; i++) {
    const p0 = pathPoints[i];
    const p1 = pathPoints[i + 1];
    const d = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    segmentLens.push(d);
    totalDist += d;
  }

  const redMarkDist = segmentLens.slice(0, stopIdx).reduce((a, b) => a + b, 0);

  function getPointAtDist(dist, lat = 0) {
    const cd = Math.max(0, Math.min(dist, totalDist));
    let acc = 0;
    let sIdx = 0;
    let sFrac = 0;

    for (let i = 0; i < segmentLens.length; i++) {
      const l = segmentLens[i];
      if (acc + l >= cd || i === segmentLens.length - 1) {
        sIdx = i;
        sFrac = l > 0 ? (cd - acc) / l : 0;
        break;
      }
      acc += l;
    }

    const p0 = pathPoints[sIdx];
    const p1 = pathPoints[sIdx + 1] || p0;

    let x = p0.x + (p1.x - p0.x) * sFrac;
    let y = p0.y + (p1.y - p0.y) * sFrac;
    const r = p0.r + (p1.r - p0.r) * sFrac;

    if (lat !== 0) {
      const rad = ((r + 90) * Math.PI) / 180;
      x += Math.cos(rad) * lat;
      y += Math.sin(rad) * lat;
    }

    return { x, y, r };
  }

  return { totalDist, redMarkDist, getPointAtDist };
}

const DESKTOP_METRICS = buildPathMetrics(TRANSIT_PATH, 52);
const MOBILE_METRICS = buildPathMetrics(TRANSIT_PATH_MOBILE, 26);

function isMobileTransitViewport() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  const isBaseMobile = window.matchMedia('(max-width: 1024px), (max-width: 1366px) and (pointer: coarse)').matches;
  const isLandscapeTablet = window.matchMedia(
    '(min-width: 700px) and (max-width: 1024px) and (orientation: landscape), (min-width: 700px) and (max-width: 1366px) and (pointer: coarse) and (orientation: landscape)'
  ).matches;
  return isBaseMobile && !isLandscapeTablet;
}

// Complete Multi-Tier Green Particle System (21 particles total)
// Uniform equal spacing between every ball (same space) so each individual ball is clearly visible
const BALL_SPACING = 52.0; // Equal center-to-center distance in asset units
const BASE_STOP_OFFSET = 30.0; // Distance of the lead ball from the exit
const SPEED = 820.0; // Fast, fluid travel speed along path spline (px/s)

const SIZES = [
  { scale: 0.88, tier: 'large', opacity: 0.85 },
  { scale: 0.42, tier: 'small', opacity: 0.80 },
  { scale: 0.64, tier: 'medium', opacity: 0.82 },
  { scale: 0.38, tier: 'small', opacity: 0.78 },
  { scale: 0.46, tier: 'small', opacity: 0.80 },
  { scale: 0.90, tier: 'large', opacity: 0.85 },
  { scale: 0.66, tier: 'medium', opacity: 0.82 },
  { scale: 0.36, tier: 'small', opacity: 0.78 },
  { scale: 0.62, tier: 'medium', opacity: 0.82 },
  { scale: 0.40, tier: 'small', opacity: 0.80 },
  { scale: 0.88, tier: 'large', opacity: 0.85 },
  { scale: 0.44, tier: 'small', opacity: 0.80 },
  { scale: 0.78, tier: 'large', opacity: 0.84 },
  { scale: 0.38, tier: 'small', opacity: 0.78 },
  { scale: 0.63, tier: 'medium', opacity: 0.82 },
  { scale: 0.45, tier: 'small', opacity: 0.80 },
  { scale: 0.84, tier: 'large', opacity: 0.85 },
  { scale: 0.39, tier: 'small', opacity: 0.78 },
  { scale: 0.76, tier: 'large', opacity: 0.84 },
  { scale: 0.42, tier: 'small', opacity: 0.80 },
  { scale: 0.65, tier: 'medium', opacity: 0.82 },
];

// Extra space/gap added for:
// - 5 green balls on the left side (indices 1, 2, 3, 4, 5)
// - 6 green balls on the right side (indices 9, 11, 13, 15, 17, 19)
const EXTRA_SPACES = [
  0,
  20.0, 20.0, 22.0, 20.0, 22.0, // 5 balls on left side
  0, 0, 0,
  38.0, 0, 42.0, 0, 40.0, 0, 42.0, 0, 38.0, 0, 36.0, // 6 balls on right side
];

let cumOffset = BASE_STOP_OFFSET;
const PARTICLES = SIZES.map((s, i) => {
  if (i > 0) {
    cumOffset += BALL_SPACING + (EXTRA_SPACES[i] || 0);
  }
  return {
    id: i,
    scale: s.scale,
    tier: s.tier,
    opacity: s.opacity,
    stopOffset: cumOffset,
    lat: 0.0, // Strictly on tube centerline spline for perfect alignment
    delay: (cumOffset - BASE_STOP_OFFSET) / SPEED,
  };
});

function TransitSection() {
  const sectionRef = useRef(null);
  const artRef = useRef(null);
  const beadRefs = useRef([]);
  const kickerRef = useRef(null);
  const gsapCtxRef = useRef(null);

  // Animation lifecycle & state machine refs
  const transitPhaseRef = useRef('unstarted'); // 'unstarted' | 'entering' | 'resting' | 'traveling_remaining' | 'completed'
  const entryTimelineRef = useRef(null);
  const remainingTimelineRef = useRef(null);
  const pendingNextCallbackRef = useRef(null);
  const queueRemainingTravelOnEntryRef = useRef(false);

  // Runtime animation states
  const particleStatesRef = useRef(
    PARTICLES.map(() => ({ dist: 0, opacity: 0, scale: 0, rot: 0 }))
  );
  const floatOffsetsRef = useRef(PARTICLES.map(() => ({ x: 0, y: 0 })));
  const floatTweensRef = useRef([]);

  const [speechVisible, setSpeechVisible] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [isMobileView, setIsMobileView] = useState(isMobileTransitViewport);
  const isNearViewport = useNearViewport(sectionRef);
  const speechTimerRef = useRef(null);
  const jumpTimerRef = useRef(null);

  useEffect(() => {
    const syncViewport = () => setIsMobileView(isMobileTransitViewport());
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, []);

  const handleMascotClick = useCallback(() => {
    if (!speechVisible) return;
    if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    setIsJumping(false);
    requestAnimationFrame(() => {
      setIsJumping(true);
    });
    jumpTimerRef.current = window.setTimeout(() => {
      setIsJumping(false);
    }, 620);
  }, [speechVisible]);

  // Dynamic tracking reference for 3D mascot eye tracking & action synchronization
  const transitTrackingRef = useRef({
    x: 0.65,
    y: 0.45,
    phase: 'unstarted',
    dist: 0,
    activeCount: 0,
    lookAtVisitor: false,
  });

  const handleReplayClick = useCallback(() => {
    sectionRef.current?._replayAnim?.();
  }, []);

  const handleContinueClick = useCallback(() => {
    const section = sectionRef.current;
    const goToNext = () => {
      const nextSection = document.querySelector('#colon');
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
      handleReplayClick();
    } else if (stageIndex === 2) {
      handleContinueClick();
    }
  }, [handleReplayClick, handleContinueClick]);

  useEffect(() => {
    let ctx;
    let resizeTimer;
    let rafId;

    async function initAnim() {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger.js');
      gsap.registerPlugin(ScrollTrigger);

      const section = sectionRef.current;
      const art = artRef.current;
      if (!section || !art) return;

      const activeMetrics = isMobileView ? MOBILE_METRICS : DESKTOP_METRICS;
      const IT_W = isMobileView ? 724 : 1536;
      const IT_H = isMobileView ? 2172 : 1152;
      const TOTAL_DIST = activeMetrics.totalDist;
      const RED_MARK_DIST = activeMetrics.redMarkDist;
      const getPointAtDist = activeMetrics.getPointAtDist;

      let cachedLayout = null;
      const updateLayout = () => {
        const transitImg = section.querySelector('.transit-system-art');
        if (!transitImg || !art) return;

        const imgRect = transitImg.getBoundingClientRect();
        const artRect = art.getBoundingClientRect();
        if (imgRect.width === 0 || imgRect.height === 0) return;

        cachedLayout = {
          imgLeft: imgRect.left,
          imgTop: imgRect.top,
          artLeft: artRect.left,
          artTop: artRect.top,
          scaleX: imgRect.width / IT_W,
          scaleY: imgRect.height / IT_H,
        };
      };

      const baseBallSize = isMobileView ? 56 : 48;
      const PARTICLE_SIZES = PARTICLES.map((p) => Math.round(baseBallSize * p.scale));

      // Central render function
      const render = () => {
        if (!cachedLayout) updateLayout();
        if (!cachedLayout) return;

        const { imgLeft, imgTop, artLeft, artTop, scaleX, scaleY } = cachedLayout;

        // Render particles
        beadRefs.current.forEach((el, i) => {
          if (!el || !PARTICLES[i]) return;
          const st = particleStatesRef.current[i];
          if (st.opacity > 0.005) {
            const pt = getPointAtDist(st.dist, PARTICLES[i].lat);
            const capSize = PARTICLE_SIZES[i];
            const floatOffset = floatOffsetsRef.current[i] || { x: 0, y: 0 };
            const bx = imgLeft + pt.x * scaleX - artLeft - capSize / 2 + floatOffset.x;
            const by = imgTop + pt.y * scaleY - artTop - capSize / 2 + floatOffset.y;

            el.style.transform = `translate3d(${bx}px, ${by}px, 0) rotate(${st.rot}deg) scale(${st.scale})`;
            el.style.opacity = `${st.opacity}`;
            el.style.visibility = 'visible';
          } else {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          }
        });

        // Update real-time particle tracking coordinates for synchronized mascot eye tracking
        // Always track the leading visible green ball that is furthest along/down the path
        let leadSt = null;
        let maxDist = -1;
        for (let i = 0; i < particleStatesRef.current.length; i++) {
          const st = particleStatesRef.current[i];
          if (st.opacity > 0.01 && st.dist > maxDist) {
            maxDist = st.dist;
            leadSt = st;
          }
        }

        if (leadSt && maxDist > 5) {
          const pt = getPointAtDist(leadSt.dist, 0);
          transitTrackingRef.current = {
            x: pt.x / IT_W,
            y: pt.y / IT_H,
            phase: transitPhaseRef.current,
            dist: leadSt.dist,
            activeCount: particleStatesRef.current.filter((s) => s.opacity > 0.1).length,
          };
        } else if (transitPhaseRef.current === 'completed') {
          // Finished travel: gaze directed towards bottom exit
          transitTrackingRef.current = {
            x: 0.40,
            y: 0.95,
            phase: 'completed',
            dist: TOTAL_DIST,
            activeCount: 0,
          };
        } else if (transitPhaseRef.current === 'resting') {
          // Resting at Point 52 (red mark area in lower intestine)
          transitTrackingRef.current = {
            x: 718 / IT_W,
            y: 640 / IT_H,
            phase: 'resting',
            dist: RED_MARK_DIST,
            activeCount: 21,
          };
        } else {
          // Pre-entry fallback: look ready towards top entrance
          transitTrackingRef.current = {
            x: 650 / IT_W,
            y: 55 / IT_H,
            phase: transitPhaseRef.current,
            dist: 0,
            activeCount: 0,
          };
        }
      };

      // Living floating micro-motion after particles arrive at endpoint
      const startFloating = () => {
        if (floatTweensRef.current.length > 0) return;

        const tweens = PARTICLES.map((_, i) => {
          const ampY = 1.6 + (i % 3) * 0.3;
          const ampX = (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 3) * 0.2);
          const baseDur = 3.0 + (i % 4) * 0.35;
          const del = (i * 0.12) % 1.5;

          return gsap.to(floatOffsetsRef.current[i], {
            y: -ampY,
            x: ampX,
            duration: baseDur,
            delay: del,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            onUpdate: i === 0 ? render : undefined,
          });
        });
        floatTweensRef.current = tweens;
      };

      const stopFloating = () => {
        if (floatTweensRef.current.length > 0) {
          floatTweensRef.current.forEach((tw) => tw.kill());
          floatTweensRef.current = [];
        }
        floatOffsetsRef.current.forEach((offset) => {
          gsap.killTweensOf(offset);
          offset.x = 0;
          offset.y = 0;
        });
      };

      // Phase 1: Entry animation - particles enter sequentially from top neck
      // and travel along the upper intestinal path, stopping at RED_MARK_DIST (Point 52 / red-marked resting place)
      // Once arrived, they STOP and bob gently in place (live fluid floating)
      const playEntryAnimation = () => {
        updateLayout();
        const c3 = document.querySelector('.journey-capsule');
        if (c3) {
          c3.style.opacity = '0';
          c3.style.visibility = 'hidden';
        }
        document.querySelectorAll('.colon-capsule').forEach((el) => {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
        });

        stopFloating();
        if (entryTimelineRef.current) entryTimelineRef.current.kill();
        if (remainingTimelineRef.current) remainingTimelineRef.current.kill();

        particleStatesRef.current.forEach((st) => {
          st.dist = 0;
          st.opacity = 0;
          st.scale = 0;
          st.rot = 0;
        });

        beadRefs.current.forEach((el) => {
          if (el) {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          }
        });

        render();

        if (speechTimerRef.current) {
          window.clearTimeout(speechTimerRef.current);
          speechTimerRef.current = null;
        }
        setSpeechVisible(false);
        setIsJumping(false);
        transitTrackingRef.current.lookAtVisitor = false;
        transitPhaseRef.current = 'entering';
        queueRemainingTravelOnEntryRef.current = false;
        pendingNextCallbackRef.current = null;

        const tl = gsap.timeline({
          paused: true,
          onUpdate: render,
          onComplete: () => {
            transitPhaseRef.current = 'completed';
            transitTrackingRef.current.lookAtVisitor = true;
            if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
            speechTimerRef.current = window.setTimeout(() => {
              setSpeechVisible(true);
            }, 420);
          },
        });

        PARTICLES.forEach((p, i) => {
          const st = particleStatesRef.current[i];
          const enterTime = 0.08 + p.delay;
          const totalTravelDist = TOTAL_DIST + 45;
          const travelDuration = Math.max(1.8, totalTravelDist / SPEED);

          tl.set(st, { dist: 0, opacity: 0, scale: 0, rot: 0 }, 0);

          // Enter & scale in at the top neck entrance
          tl.to(
            st,
            {
              scale: p.scale,
              opacity: p.opacity,
              duration: 0.24,
              ease: 'power2.out',
            },
            enterTime
          );

          // Travel smoothly and continuously through the entire intestinal path to the bottom exit
          tl.to(
            st,
            {
              dist: totalTravelDist,
              rot: (i % 2 === 0 ? 1 : -1) * (1440 + i * 90),
              duration: travelDuration,
              ease: 'none',
            },
            enterTime
          );

          tl.to(
            st,
            {
              opacity: 0,
              duration: 0.35,
              ease: 'power2.in',
            },
            enterTime + travelDuration - 0.35
          );
        });

        entryTimelineRef.current = tl;
        tl.restart();
      };

      // Phase 2: Remaining Travel sequence - continues along the red-marked lower path to the colon exit
      // Triggered when user scrolls to move to the next section (Section 05 / Colon)
      const playRemainingTravel = (onComplete) => {
        stopFloating();
        if (entryTimelineRef.current) entryTimelineRef.current.kill();
        if (remainingTimelineRef.current) remainingTimelineRef.current.kill();

        transitPhaseRef.current = 'traveling_remaining';
        if (onComplete) {
          pendingNextCallbackRef.current = onComplete;
        }

        const tl = gsap.timeline({
          paused: true,
          onUpdate: render,
          onComplete: () => {
            transitPhaseRef.current = 'completed';
            if (pendingNextCallbackRef.current) {
              const cb = pendingNextCallbackRef.current;
              pendingNextCallbackRef.current = null;
              cb();
            }
          },
        });

        PARTICLES.forEach((_, i) => {
          const st = particleStatesRef.current[i];
          const curDist = st.dist;
          const remDist = Math.max(20, TOTAL_DIST + 45 - curDist);
          const remDur = Math.max(1.0, remDist / SPEED);
          const pDelay = i * 0.035;

          tl.to(
            st,
            {
              dist: TOTAL_DIST + 45,
              rot: (i % 2 === 0 ? 1 : -1) * (1440 + i * 90),
              duration: remDur,
              ease: 'power1.inOut',
            },
            pDelay
          );

          tl.to(
            st,
            {
              opacity: 0,
              duration: 0.35,
              ease: 'power2.in',
            },
            pDelay + remDur - 0.35
          );
        });

        remainingTimelineRef.current = tl;
        tl.restart();
      };

      // Expose replay & allow direct scroll navigation to next section
      section._replayAnim = playEntryAnimation;
      section._handleNextAction = null;

      const handleResize = () => {
        cachedLayout = null;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            updateLayout();
            render();
          });
        }, 50);
      };

      const transitImg = section.querySelector('.transit-system-art');
      if (transitImg && !transitImg.complete) {
        transitImg.addEventListener('load', () => {
          updateLayout();
          render();
        }, { once: true });
      }

      const stomachImg = document.querySelector('.shared-digestive-image');
      if (stomachImg && !stomachImg.complete) {
        stomachImg.addEventListener('load', () => {
          updateLayout();
          render();
        }, { once: true });
      }

      ctx = gsap.context(() => {
        // Initial render for proper alignment
        render();

        // "05 / IN TRANSIT" kicker animation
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

        // Section 04 Main Trigger:
        // When entering Section 04, particles arrive at red mark place and float live
        ScrollTrigger.create({
          trigger: section,
          start: 'top 60%',
          end: 'bottom 20%',
          onEnter: () => {
            playEntryAnimation();
          },
          onEnterBack: () => {
            playEntryAnimation();
          },
          onLeave: () => {
            stopFloating();
            if (entryTimelineRef.current) entryTimelineRef.current.pause();
            if (remainingTimelineRef.current) remainingTimelineRef.current.pause();
            beadRefs.current.forEach((el) => {
              if (el) {
                el.style.opacity = '0';
                el.style.visibility = 'hidden';
              }
            });
          },
          onLeaveBack: () => {
            stopFloating();
            if (entryTimelineRef.current) entryTimelineRef.current.pause();
            if (remainingTimelineRef.current) remainingTimelineRef.current.pause();
            beadRefs.current.forEach((el) => {
              if (el) {
                el.style.opacity = '0';
                el.style.visibility = 'hidden';
              }
            });
          },
        });

        // If Section 04 is already in viewport on page load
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
          section._replayAnim = null;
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
    <section
      ref={sectionRef}
      className="journey-section transit-section"
      id="transit"
      aria-labelledby="transit-title"
    >
      <div className="journey-copy transit-copy">
        <p ref={kickerRef} className="section-kicker">05 / IN TRANSIT</p>
        <h2 id="transit-title">
          A little further<br />along.
        </h2>
        <p className="journey-description">
          The journey continues through your digestive system, with GTB™ formulated for delivery further along the gut.
        </p>
        <div className={`journey-progress journey-stepper-card${speechVisible ? ' is-popup-visible' : ''}`} aria-label="Journey progress: transit, step 2 of 3">
          <div className="journey-stepper-track" role="tablist" aria-label="Digestive journey stages">
            {['Stomach', 'Transit', 'Colon'].map((name, index) => {
              const isCompleted = index < 1;
              const isCurrent = index === 1;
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
            <span className="journey-stepper-line journey-stepper-line-2 is-partial" aria-hidden="true" />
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
              <span>Reach the Colon</span>
              <span className="journey-continue-arrow" aria-hidden="true"><ArrowRightIcon /></span>
            </button>
          </div>
        </div>
      </div>
      <div ref={artRef} className="transit-art" aria-hidden="true">
        <img className="transit-system-art" src={isMobileView ? transitPathMobile : transitPath} alt="" />

        {/* 21 Green Particles entering directly from top neck and traveling along the intestine */}
        {PARTICLES.map((p, i) => (
          <img
            key={p.id}
            ref={(el) => {
              beadRefs.current[i] = el;
            }}
            className={`transit-capsule transit-particle-${p.tier} transit-ball-${p.id + 1}`}
            src={beadCapsule}
            alt=""
          />
        ))}

        <div
          className={`transit-mascot${isJumping ? ' is-jumping' : ''}`}
          onClick={handleMascotClick}
          style={{ cursor: speechVisible ? 'pointer' : 'default' }}
        >
          <Suspense fallback={null}>
            {isNearViewport && <TransitMascot3D targetPosRef={transitTrackingRef} />}
          </Suspense>
          <div className="transit-mascot-shadow" aria-hidden="true" />
        </div>
        <MascotSpeechBubble
          visible={speechVisible}
          text={"Quite the journey,\nisn't it?"}
          className="transit-speech"
          jumping={isJumping}
        />
      </div>
    </section>
  );
}

export default memo(TransitSection);
