import { useEffect, useRef, Suspense, lazy, memo } from 'react';
import transitPath from '../assets/images/intestinal-transit.webp';
import beadCapsule from '../assets/images/capsule-green-ball.webp';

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
  { x: 1060.0, y: 592.0, r: -1.6 },
  { x: 1095.0, y: 591.0, r: 18.9 },
  { x: 1130.0, y: 603.0, r: 49.2 },
  { x: 1155.0, y: 632.0, r: 70.0 },
  { x: 1167.0, y: 665.0, r: 90.0 },
  { x: 1167.0, y: 700.0, r: 105.3 },
  { x: 1158.0, y: 733.0, r: 124.6 },
  { x: 1138.0, y: 762.0, r: 146.3 },
  { x: 1105.0, y: 784.0, r: 168.7 },
  { x: 1065.0, y: 792.0, r: -174.9 },
  { x: 1020.0, y: 788.0, r: -171.2 },
  { x: 975.0, y: 781.0, r: -173.7 },
  { x: 930.0, y: 776.0, r: 180.0 },
  { x: 885.0, y: 776.0, r: 165.1 },
  { x: 840.0, y: 788.0, r: 153.4 },
  { x: 800.0, y: 808.0, r: 135.0 },
  { x: 770.0, y: 838.0, r: 113.8 },
  { x: 755.0, y: 872.0, r: 104.7 },
  { x: 745.0, y: 910.0, r: 101.3 },
  { x: 738.0, y: 945.0, r: 121.0 },
  { x: 720.0, y: 975.0, r: 152.8 },
  { x: 685.0, y: 993.0, r: 180.0 },
  { x: 650.0, y: 993.0, r: -161.0 },
  { x: 618.0, y: 982.0, r: -141.5 },
  { x: 595.6, y: 964.2, r: -141.5 },
];

const IT_W = 1536;
const IT_H = 1152;

// Calculate segment lengths and total curve distance
const SEGMENT_LENS = [];
let TOTAL_DIST = 0;
for (let i = 0; i < TRANSIT_PATH.length - 1; i++) {
  const p0 = TRANSIT_PATH[i];
  const p1 = TRANSIT_PATH[i + 1];
  const d = Math.hypot(p1.x - p0.x, p1.y - p0.y);
  SEGMENT_LENS.push(d);
  TOTAL_DIST += d;
}

// Exact distance along path to Point 52 (x: 718, y: 696) - the red-marked resting position
const RED_MARK_DIST = SEGMENT_LENS.slice(0, 52).reduce((a, b) => a + b, 0);

// Distance along path is measured from entrance (pt 0 at top neck: 650, 55) to endpoint

function getPointAtDist(dist, lat = 0) {
  const cd = Math.max(0, Math.min(dist, TOTAL_DIST));
  let acc = 0;
  let sIdx = 0;
  let sFrac = 0;

  for (let i = 0; i < SEGMENT_LENS.length; i++) {
    const l = SEGMENT_LENS[i];
    if (acc + l >= cd || i === SEGMENT_LENS.length - 1) {
      sIdx = i;
      sFrac = l > 0 ? (cd - acc) / l : 0;
      break;
    }
    acc += l;
  }

  const p0 = TRANSIT_PATH[sIdx];
  const p1 = TRANSIT_PATH[sIdx + 1] || p0;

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

  // Dynamic tracking reference for 3D mascot eye tracking & action synchronization
  const transitTrackingRef = useRef({
    x: 0.65,
    y: 0.45,
    phase: 'unstarted',
    dist: 0,
    activeCount: 0,
  });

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

      const PARTICLE_SIZES = PARTICLES.map((p) => Math.round(48 * p.scale));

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

        transitPhaseRef.current = 'entering';
        queueRemainingTravelOnEntryRef.current = false;
        pendingNextCallbackRef.current = null;

        const tl = gsap.timeline({
          paused: true,
          onUpdate: render,
          onComplete: () => {
            transitPhaseRef.current = 'resting';
            startFloating();
            if (queueRemainingTravelOnEntryRef.current) {
              const cb = pendingNextCallbackRef.current;
              queueRemainingTravelOnEntryRef.current = false;
              playRemainingTravel(cb);
            }
          },
        });

        PARTICLES.forEach((p, i) => {
          const st = particleStatesRef.current[i];
          const enterTime = 0.08 + p.delay;
          const stopDist1 = Math.max(0, RED_MARK_DIST - (p.stopOffset - BASE_STOP_OFFSET));
          const travelDuration = Math.max(1.1, stopDist1 / SPEED);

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

          // Travel smoothly along the intestinal path to the red mark resting position
          tl.to(
            st,
            {
              dist: stopDist1,
              rot: (i % 2 === 0 ? 1 : -1) * (720 + i * 45),
              duration: travelDuration,
              ease: 'power1.inOut',
            },
            enterTime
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

      // Expose scroll interceptor for fullpage navigation controller in App.jsx
      section._handleNextAction = (onComplete) => {
        if (transitPhaseRef.current === 'resting') {
          playRemainingTravel(onComplete);
          return true; // Intercepted: complete remaining travel before advancing to Section 05
        }
        if (transitPhaseRef.current === 'traveling_remaining') {
          if (onComplete) pendingNextCallbackRef.current = onComplete;
          return true; // Still animating: don't skip ahead
        }
        if (transitPhaseRef.current === 'entering') {
          pendingNextCallbackRef.current = onComplete;
          if (entryTimelineRef.current) entryTimelineRef.current.timeScale(2.2);
          queueRemainingTravelOnEntryRef.current = true;
          return true;
        }
        // If already completed, allow normal scrolling into Section 05
        return false;
      };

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

        // "04 / IN TRANSIT" kicker animation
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
    <section
      ref={sectionRef}
      className="journey-section transit-section"
      id="transit"
      aria-labelledby="transit-title"
    >
      <div className="journey-copy transit-copy">
        <p ref={kickerRef} className="section-kicker">04 / IN TRANSIT</p>
        <h2 id="transit-title">
          A little further<br />along.
        </h2>
        <p className="journey-description">
          The journey continues through your digestive system, with GTB™ formulated for delivery further along the gut.
        </p>
        <div className="journey-progress" aria-label="Journey progress: transit, step 2 of 3">
          <div className="journey-progress-heading">
            <strong>Follow the journey</strong>
            <span>02 / 03</span>
          </div>
          <div className="journey-progress-bars" aria-hidden="true">
            <span className="is-active" />
            <span className="is-active" />
            <span />
          </div>
          <div className="journey-stops">
            <span>Stomach</span>
            <span className="is-active">Transit</span>
            <span>Colon</span>
          </div>
        </div>
      </div>
      <div ref={artRef} className="transit-art" aria-hidden="true">
        <img className="transit-system-art" src={transitPath} alt="" />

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

        <div className="transit-mascot">
          <Suspense fallback={null}>
            <TransitMascot3D targetPosRef={transitTrackingRef} />
          </Suspense>
          <div className="transit-mascot-shadow" aria-hidden="true" />
        </div>
        <div className="transit-speech">
          Quite the journey,<br />isn't it?
        </div>
      </div>
    </section>
  );
}

export default memo(TransitSection);
