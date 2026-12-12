import { useState, useEffect, useRef, Suspense, lazy, useCallback, memo } from 'react';
import digestiveJourney from '../assets/images/digestive-journey.webp';
import capsule from '../assets/images/green-capsule-remove-shadow.webp';
import beadCapsule from '../assets/images/capsule-green-ball.webp';
import MascotSpeechBubble from './MascotSpeechBubble.jsx';
import { ArrowRightIcon } from './ArrowIcon.jsx';
import { useNearViewport } from '../utils/useNearViewport.js';

const JourneyMascot3D = lazy(() => import('./JourneyMascot3D.jsx'));

const stops = [
  { name: 'Stomach', message: 'First stop: the stomach!' },
  { name: 'Transit', message: 'Next, through the digestive system!' },
  { name: 'Colon', message: 'The journey ends in the colon!' },
];

/*
 * Section 03 – Digestive Pathway Coordinates (in digestive-journey.webp space 1122 × 1402).
 * Point 0: Top entrance of the transparent esophagus tube.
 * Point 30: Natural resting position inside the stomach's green fluid pool.
 * Points 30 to 59: Centerline path through lower stomach outlet (pylorus)
 * and down the lower connecting duodenum tube to the exit.
 */
const SPLINE_POINTS = [
  { x: 342.8, y: 125.0, r: 87.8 }, // Point 0: Esophagus entrance
  { x: 342.6, y: 156.9, r: 85.9 },
  { x: 342.9, y: 188.8, r: 83.5 },
  { x: 345.9, y: 220.5, r: 78.8 },
  { x: 352.8, y: 251.5, r: 73.2 },
  { x: 363.9, y: 281.4, r: 67.1 },
  { x: 378.4, y: 309.8, r: 61.4 },
  { x: 396.3, y: 336.2, r: 56.6 },
  { x: 416.1, y: 361.2, r: 53.1 },
  { x: 436.6, y: 385.6, r: 50.8 },
  { x: 457.5, y: 409.7, r: 49.5 },
  { x: 478.6, y: 433.7, r: 49.0 },
  { x: 499.8, y: 457.5, r: 49.1 },
  { x: 521.1, y: 481.3, r: 49.8 },
  { x: 542.0, y: 505.4, r: 51.1 },
  { x: 562.1, y: 530.2, r: 53.0 },
  { x: 581.1, y: 555.7, r: 55.7 },
  { x: 598.9, y: 582.2, r: 59.5 },
  { x: 615.3, y: 609.6, r: 64.8 },
  { x: 629.3, y: 638.2, r: 71.8 },
  { x: 639.1, y: 668.6, r: 80.7 },
  { x: 642.8, y: 700.0, r: 91.1 },
  { x: 639.7, y: 731.5, r: 102.4 },
  { x: 629.5, y: 761.4, r: 113.7 },
  { x: 612.6, y: 788.3, r: 124.1 },
  { x: 590.9, y: 811.8, r: 132.9 },
  { x: 566.5, y: 832.3, r: 141.0 },
  { x: 540.3, y: 850.4, r: 148.9 },
  { x: 512.8, y: 866.4, r: 156.3 },
  { x: 484.6, y: 881.5, r: 163.5 },
  { x: 453.6, y: 883.7, r: 169.6 }, // Point 30: Capsule resting position in stomach fluid
  { x: 421.8, y: 882.1, r: 173.1 },
  { x: 389.9, y: 883.5, r: 173.5 },
  { x: 358.1, y: 885.3, r: 171.0 },
  { x: 326.6, y: 890.6, r: 165.5 },
  { x: 295.6, y: 897.2, r: 157.7 },
  { x: 267.1, y: 911.5, r: 148.3 },
  { x: 240.9, y: 929.1, r: 137.3 },
  { x: 218.4, y: 951.6, r: 125.1 },
  { x: 217.5, y: 966.4, r: 109.5 }, // Point 39
  { x: 206.5, y: 997.5, r: 109.5 }, // Point 40: Lower stomach outlet (pylorus)
  { x: 195.5, y: 1028.5, r: 100.5 }, // Point 41
  { x: 194.7, y: 1060.8, r: 74.8 }, // Point 42: Pylorus sphincter curve
  { x: 211.8, y: 1088.5, r: 54.9 }, // Point 43
  { x: 232.3, y: 1114.3, r: 45.6 }, // Point 44: Connecting duodenum curve along user's exact red line
  { x: 257.6, y: 1135.3, r: 30.1 }, // Point 45
  { x: 288.5, y: 1146.9, r: 18.3 }, // Point 46
  { x: 320.2, y: 1156.0, r: 10.2 }, // Point 47
  { x: 353.0, y: 1158.5, r: 3.0 },  // Point 48: Lower horizontal curve
  { x: 385.9, y: 1159.4, r: 7.8 },  // Point 49
  { x: 417.9, y: 1167.4, r: 21.5 }, // Point 50
  { x: 446.4, y: 1183.3, r: 36.1 }, // Point 51
  { x: 470.2, y: 1205.6, r: 54.9 }, // Point 52
  { x: 483.3, y: 1235.9, r: 66.9 }, // Point 53: Lower descending curve
  { x: 496.0, y: 1266.3, r: 66.7 }, // Point 54
  { x: 508.9, y: 1295.2, r: 54.8 }, // Point 55
  { x: 532.6, y: 1318.1, r: 47.1 }, // Point 56
  { x: 553.7, y: 1343.5, r: 56.4 }, // Point 57
  { x: 568.9, y: 1372.7, r: 70.9 }, // Point 58
  { x: 575.0, y: 1405.0, r: 79.2 }, // Point 59: Bottom outlet exit
];

const DJ_W = 1122;
const DJ_H = 1402;
const DJ_RATIO = DJ_W / DJ_H;

// Progress where capsule arrives in center of stomach fluid pool: point 28 out of 59
const STOP_PROG = 28 / (SPLINE_POINTS.length - 1);

function getSplinePoint(prog) {
  const clamped = Math.min(Math.max(prog, 0), 1);
  const idx = clamped * (SPLINE_POINTS.length - 1);
  const i0 = Math.floor(idx);
  const i1 = Math.min(i0 + 1, SPLINE_POINTS.length - 1);
  const frac = idx - i0;

  const p0 = SPLINE_POINTS[i0];
  const p1 = SPLINE_POINTS[i1];

  return {
    x: p0.x + (p1.x - p0.x) * frac,
    y: p0.y + (p1.y - p0.y) * frac,
    r: p0.r + (p1.r - p0.r) * frac,
  };
}

// Path for particles from stomach fluid (pt 28) down through lower outlet to exit (pt 59)
const S03_PATH = SPLINE_POINTS.slice(28);
const S03_LENS = [];
let S03_TOTAL_DIST = 0;
for (let i = 0; i < S03_PATH.length - 1; i++) {
  const d = Math.hypot(S03_PATH[i + 1].x - S03_PATH[i].x, S03_PATH[i + 1].y - S03_PATH[i].y);
  S03_LENS.push(d);
  S03_TOTAL_DIST += d;
}

function getS03PointAtDist(dist, lat = 0) {
  const cd = Math.max(0, Math.min(dist, S03_TOTAL_DIST));
  let acc = 0;
  let sIdx = 0;
  let sFrac = 0;

  for (let i = 0; i < S03_LENS.length; i++) {
    const l = S03_LENS[i];
    if (acc + l >= cd || i === S03_LENS.length - 1) {
      sIdx = i;
      sFrac = l > 0 ? (cd - acc) / l : 0;
      break;
    }
    acc += l;
  }

  const p0 = S03_PATH[sIdx];
  const p1 = S03_PATH[sIdx + 1] || p0;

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

// 10 Varied Green Particles emerging from capsule with soft, luminous faded appearance (matching Section 04 transit beads)
const PARTICLES_S03 = [
  { id: 0, scale: 0.96, delay: 0.05, lat: 0.0, speedFactor: 1.00, opacity: 0.82, tier: 'large' }, // Large
  { id: 1, scale: 0.74, delay: 0.16, lat: -3.8, speedFactor: 1.04, opacity: 0.78, tier: 'medium' }, // Medium-large
  { id: 2, scale: 0.52, delay: 0.28, lat: 3.5, speedFactor: 0.98, opacity: 0.75, tier: 'medium' }, // Medium
  { id: 3, scale: 0.84, delay: 0.40, lat: -2.0, speedFactor: 1.02, opacity: 0.80, tier: 'large' }, // Large
  { id: 4, scale: 0.38, delay: 0.52, lat: 4.5, speedFactor: 1.06, opacity: 0.72, tier: 'small' }, // Small
  { id: 5, scale: 0.64, delay: 0.65, lat: -3.0, speedFactor: 0.97, opacity: 0.76, tier: 'medium' }, // Medium
  { id: 6, scale: 0.30, delay: 0.78, lat: 3.8, speedFactor: 1.08, opacity: 0.70, tier: 'small' }, // Tiny
  { id: 7, scale: 0.46, delay: 0.90, lat: -4.2, speedFactor: 1.03, opacity: 0.74, tier: 'small' }, // Small
  { id: 8, scale: 0.60, delay: 1.04, lat: 2.0, speedFactor: 0.99, opacity: 0.76, tier: 'medium' }, // Medium
  { id: 9, scale: 0.26, delay: 1.18, lat: -2.2, speedFactor: 1.10, opacity: 0.68, tier: 'small' }, // Tiny
];

function getCapsuleDimensions() {
  if (typeof window === 'undefined') return { w: 108, h: 54 };
  const w = window.innerWidth;
  if (w <= 380) return { w: 60, h: 30 };
  if (w <= 620) return { w: 72, h: 36 };
  if (w <= 900) return { w: 86, h: 43 };
  return { w: 108, h: 54 };
}

function getParticleBaseSize() {
  if (typeof window === 'undefined') return 48;
  const w = window.innerWidth;
  if (w <= 380) return 38;
  if (w <= 620) return 44;
  if (w <= 900) return 46;
  return 48;
}

function JourneySection() {
  const [activeStop, setActiveStop] = useState(0);
  const [speechVisible, setSpeechVisible] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const speechTimerRef = useRef(null);
  const jumpTimerRef = useRef(null);
  const sectionRef = useRef(null);
  const isNearViewport = useNearViewport(sectionRef);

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

  const handleStopClick = useCallback((index) => {
    setActiveStop(index);
    if (index === 0) {
      if (playEntryAnimationRef.current) {
        playEntryAnimationRef.current();
      }
    } else if (index >= 1 && journeyPhaseRef.current === 'resting' && playRemainingTravelRef.current) {
      playRemainingTravelRef.current();
    }
  }, []);

  const handleReplayClick = useCallback(() => {
    setActiveStop(0);
    if (playEntryAnimationRef.current) {
      playEntryAnimationRef.current();
    }
  }, []);

  const handleContinueClick = useCallback(() => {
    const section = sectionRef.current;
    const goToNext = () => {
      const nextSection = document.querySelector('#transit');
      if (nextSection) {
        nextSection.scrollIntoView({ behavior: 'smooth' });
      }
    };
    if (section && typeof section._handleNextAction === 'function') {
      const handled = section._handleNextAction(goToNext);
      if (handled) {
        setActiveStop((prev) => Math.min(prev + 1, stops.length - 1));
        return;
      }
    }
    goToNext();
  }, []);
  const capsuleWrapRef = useRef(null);
  const capLeftRef = useRef(null);
  const capRightRef = useRef(null);
  const auraRef = useRef(null);
  const particleRefs = useRef([]);
  const kickerRef = useRef(null);
  const gsapCtxRef = useRef(null);

  // Animation lifecycle & state machine refs
  const journeyPhaseRef = useRef('unstarted'); // 'unstarted' | 'entering' | 'resting' | 'traveling_remaining' | 'completed'
  const entryTimelineRef = useRef(null);
  const remainingTimelineRef = useRef(null);
  const floatingTweenRef = useRef(null);
  const playRemainingTravelRef = useRef(null);
  const playEntryAnimationRef = useRef(null);
  const pendingNextCallbackRef = useRef(null);
  const queueRemainingTravelOnEntryRef = useRef(false);

  // States
  const capsuleProgRef = useRef({ prog: STOP_PROG });
  const capWobbleRef = useRef({ x: 0, y: 0, r: 0, opacity: 1 });
  const capLeftStateRef = useRef({ x: 0, y: 0, rot: 0, opacity: 1 });
  const capRightStateRef = useRef({ x: 0, y: 0, rot: 0, opacity: 1 });
  const auraStateRef = useRef({ scale: 0.6, opacity: 0 });
  const particleStatesRef = useRef(
    PARTICLES_S03.map(() => ({ dist: 0, opacity: 0, scale: 0, rot: 0, spreadX: 0, spreadY: 0 }))
  );
  const capsuleScreenPosRef = useRef({ x: 0, y: 0, active: true, phase: 'entering', progress: 0 });
  const lastLeadPtRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let ctx;
    let resizeTimer;
    let rafId;

    async function initAnim() {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger.js');
      gsap.registerPlugin(ScrollTrigger);

      const section = sectionRef.current;
      const wrap = capsuleWrapRef.current;
      if (!section || !wrap) return;

      let cachedLayout = null;
      const updateLayout = () => {
        const stomachImg = document.querySelector('.shared-digestive-image');
        const art = wrap ? wrap.parentElement : null;
        if (!stomachImg || !art || !wrap) return;

        const imgRect = stomachImg.getBoundingClientRect();
        const artRect = art.getBoundingClientRect();
        if (imgRect.width === 0 || imgRect.height === 0) return;

        const layoutW = stomachImg.clientWidth || imgRect.width;
        const layoutH = stomachImg.clientHeight || imgRect.height;
        const scaleFactorX = imgRect.width / layoutW;
        const scaleFactorY = imgRect.height / layoutH;
        const containerRatio = layoutW / layoutH;
        let renderedW, renderedH, imgLeft, imgTop;
        if (containerRatio > DJ_RATIO) {
          renderedH = layoutH * scaleFactorY;
          renderedW = layoutH * DJ_RATIO * scaleFactorX;
          imgLeft = imgRect.right - renderedW;
          imgTop = imgRect.top;
        } else {
          renderedW = layoutW * scaleFactorX;
          const naturalH = layoutW / DJ_RATIO;
          renderedH = naturalH * scaleFactorY;
          imgLeft = imgRect.left;
          imgTop = imgRect.top + Math.max(0, (layoutH - naturalH) / 2) * scaleFactorY;
        }

        cachedLayout = {
          imgLeft,
          imgTop,
          artLeft: artRect.left,
          artTop: artRect.top,
          scaleX: renderedW / DJ_W,
          scaleY: renderedH / DJ_H,
        };
      };

      const render = () => {
        if (!cachedLayout) updateLayout();
        if (!cachedLayout || !wrap) return;

        const { imgLeft, imgTop, artLeft, artTop, scaleX, scaleY } = cachedLayout;

        // Position of capsule along esophagus entry path
        const pt = getSplinePoint(capsuleProgRef.current.prog);
        const { w: capW, h: capH } = getCapsuleDimensions();
        const basePartSize = getParticleBaseSize();
        const wobble = capWobbleRef.current;

        if (wrap.style.width !== `${capW}px`) wrap.style.width = `${capW}px`;
        if (wrap.style.height !== `${capH}px`) wrap.style.height = `${capH}px`;

        const cx = (imgLeft + pt.x * scaleX) - artLeft - capW / 2 + wobble.x;
        const cy = (imgTop + pt.y * scaleY) - artTop - capH / 2 + wobble.y;
        const cr = pt.r + wobble.r;

        wrap.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${cr}deg)`;
        wrap.style.opacity = `${wobble.opacity}`;
        wrap.style.visibility = wobble.opacity > 0.005 ? 'visible' : 'hidden';

        // Aura
        if (auraRef.current) {
          const a = auraStateRef.current;
          auraRef.current.style.transform = `scale(${a.scale})`;
          auraRef.current.style.opacity = `${a.opacity}`;
        }

        // Capsule Left Half
        if (capLeftRef.current) {
          const l = capLeftStateRef.current;
          capLeftRef.current.style.transform = `translate3d(${l.x}px, ${l.y}px, 0) rotate(${l.rot}deg)`;
          capLeftRef.current.style.opacity = `${l.opacity}`;
        }

        // Capsule Right Half
        if (capRightRef.current) {
          const r = capRightStateRef.current;
          capRightRef.current.style.transform = `translate3d(${r.x}px, ${r.y}px, 0) rotate(${r.rot}deg)`;
          capRightRef.current.style.opacity = `${r.opacity}`;
        }

        // Render Green Particles
        particleRefs.current.forEach((el, i) => {
          if (!el || !PARTICLES_S03[i]) return;
          const st = particleStatesRef.current[i];
          const p = PARTICLES_S03[i];

          if (st.opacity > 0.005) {
            const partPt = getS03PointAtDist(st.dist, p.lat);
            const partW = Math.round(basePartSize * p.scale);
            const partH = partW;

            if (el.style.width !== `${partW}px`) {
              el.style.width = `${partW}px`;
              el.style.height = `${partH}px`;
            }

            const px = (imgLeft + partPt.x * scaleX) - artLeft - partW / 2 + st.spreadX * scaleX;
            const py = (imgTop + partPt.y * scaleY) - artTop - partH / 2 + st.spreadY * scaleY;

            el.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${st.rot}deg) scale(${st.scale})`;
            el.style.opacity = `${st.opacity}`;
            el.style.visibility = 'visible';
          } else {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          }
        });

        // Update 3D mascot eye tracking target towards the green balls travel animation
        let targetX = 0;
        let targetY = 0;
        let hasActiveTarget = false;
        let activePartCount = 0;
        let maxDist = -1;
        let leadX = 0;
        let leadY = 0;

        // 1. Calculate tracking from visible traveling green balls
        for (let i = 0; i < PARTICLES_S03.length; i++) {
          const st = particleStatesRef.current[i];
          if (st && st.opacity > 0.08) {
            const partPt = getS03PointAtDist(st.dist, PARTICLES_S03[i].lat);
            const px = imgLeft + partPt.x * scaleX + st.spreadX * scaleX;
            const py = imgTop + partPt.y * scaleY + st.spreadY * scaleY;
            activePartCount++;
            if (st.dist > maxDist) {
              maxDist = st.dist;
              leadX = px;
              leadY = py;
            }
          }
        }

        if (activePartCount > 0) {
          // Accurate real-time tracking of the leading visible green ball as it travels down
          targetX = leadX;
          targetY = leadY;
          lastLeadPtRef.current = { x: leadX, y: leadY };
          hasActiveTarget = true;
        } else if (journeyPhaseRef.current === 'balls_traveling' || journeyPhaseRef.current === 'completed' || activeStop >= 1) {
          // Once balls have traveled down or user is viewing Transit stop, keep tracking the lower outlet exit direction
          if (lastLeadPtRef.current.x !== 0 && lastLeadPtRef.current.y !== 0) {
            targetX = lastLeadPtRef.current.x;
            targetY = lastLeadPtRef.current.y;
          } else {
            const exitPt = SPLINE_POINTS[48]; // lower outlet tube
            targetX = imgLeft + exitPt.x * scaleX;
            targetY = imgTop + exitPt.y * scaleY;
          }
          hasActiveTarget = true;
        } else if (wobble.opacity > 0.05 && journeyPhaseRef.current !== 'completed') {
          // Resting or floating capsule in stomach
          targetX = imgLeft + pt.x * scaleX + wobble.x;
          targetY = imgTop + pt.y * scaleY + wobble.y;
          hasActiveTarget = true;
        } else {
          // When balls disappear and not in transit mode, return to resting center
          targetX = 0;
          targetY = 0;
          hasActiveTarget = false;
        }

        capsuleScreenPosRef.current.x = targetX;
        capsuleScreenPosRef.current.y = targetY;
        capsuleScreenPosRef.current.leadX = leadX;
        capsuleScreenPosRef.current.leadY = leadY;
        capsuleScreenPosRef.current.isTraveling = activePartCount > 0;
        capsuleScreenPosRef.current.hasBalls = activePartCount > 0;
        capsuleScreenPosRef.current.activePartCount = activePartCount;
        capsuleScreenPosRef.current.active = hasActiveTarget;
        capsuleScreenPosRef.current.phase = journeyPhaseRef.current;
        capsuleScreenPosRef.current.progress = S03_TOTAL_DIST > 0 ? Math.min(1, maxDist / (S03_TOTAL_DIST + 45)) : 0;
      };

      const resetInitialState = () => {
        capsuleProgRef.current.prog = 0;
        capWobbleRef.current.x = 0;
        capWobbleRef.current.y = 0;
        capWobbleRef.current.r = 0;
        capWobbleRef.current.opacity = 1;

        capLeftStateRef.current.x = 0;
        capLeftStateRef.current.y = 0;
        capLeftStateRef.current.rot = 0;
        capLeftStateRef.current.opacity = 1;

        capRightStateRef.current.x = 0;
        capRightStateRef.current.y = 0;
        capRightStateRef.current.rot = 0;
        capRightStateRef.current.opacity = 1;

        auraStateRef.current.scale = 0.6;
        auraStateRef.current.opacity = 0;

        particleStatesRef.current.forEach((st) => {
          st.dist = 0;
          st.opacity = 0;
          st.scale = 0;
          st.rot = 0;
          st.spreadX = 0;
          st.spreadY = 0;
        });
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

      const stomachImg = section.querySelector('.shared-digestive-image');
      if (stomachImg && !stomachImg.complete) {
        stomachImg.addEventListener('load', () => {
          updateLayout();
          render();
        }, { once: true });
      }

      // Rich, organic live liquid floating animation while capsule is resting in the stomach fluid pool
      const startStomachFloating = () => {
        if (floatingTweenRef.current) {
          floatingTweenRef.current.kill();
          floatingTweenRef.current = null;
        }

        // Multi-frequency organic liquid buoyancy float:
        // Bobbing up and down (-12px to +8px), rocking tilt (-7° to +6.5°), and gentle horizontal drift (-5px to +4.5px)
        const floatTl = gsap.timeline({
          repeat: -1,
          onUpdate: render,
        });

        floatTl
          // 1. Float upwards on liquid swell, tilt right
          .to(capWobbleRef.current, {
            y: -12,
            x: 4.5,
            r: 6.5,
            duration: 1.7,
            ease: 'sine.inOut',
          })
          // 2. Crest on fluid surface, roll gently left
          .to(capWobbleRef.current, {
            y: -15,
            x: -2.5,
            r: -3.5,
            duration: 1.4,
            ease: 'sine.inOut',
          })
          // 3. Dip into fluid pool with water resistance
          .to(capWobbleRef.current, {
            y: 8,
            x: -5.0,
            r: -6.5,
            duration: 1.9,
            ease: 'sine.inOut',
          })
          // 4. Smooth buoyancy rebound back towards resting center
          .to(capWobbleRef.current, {
            y: -2,
            x: 1.5,
            r: 2.0,
            duration: 1.5,
            ease: 'sine.inOut',
          });

        floatingTweenRef.current = floatTl;

        // Soft fluid aura reflection breathing underneath the capsule
        if (auraRef.current) {
          gsap.killTweensOf(auraStateRef.current);
          gsap.to(auraStateRef.current, {
            opacity: 0.40,
            scale: 1.25,
            duration: 1.8,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            onUpdate: () => {
              if (auraRef.current) {
                const a = auraStateRef.current;
                auraRef.current.style.transform = `scale(${a.scale})`;
                auraRef.current.style.opacity = `${a.opacity}`;
              }
            },
          });
        }
      };

      // Phase 2: Remaining Travel sequence (capsule splits, beads emerge and travel down pylorus outlet to exit)
      // Triggered when user scrolls to move to next section (or clicks Transit)
      const playRemainingTravel = (onComplete) => {
        if (floatingTweenRef.current) {
          floatingTweenRef.current.kill();
          floatingTweenRef.current = null;
        }
        if (entryTimelineRef.current) {
          entryTimelineRef.current.kill();
        }
        if (remainingTimelineRef.current) {
          remainingTimelineRef.current.kill();
        }

        journeyPhaseRef.current = 'traveling_remaining';
        if (onComplete) {
          pendingNextCallbackRef.current = onComplete;
        }

        const tl = gsap.timeline({
          paused: true,
          onUpdate: render,
          onComplete: () => {
            journeyPhaseRef.current = 'completed';
            capsuleScreenPosRef.current.phase = 'completed';
            capsuleScreenPosRef.current.lookAtVisitor = true;
            if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
            speechTimerRef.current = window.setTimeout(() => {
              setSpeechVisible(true);
            }, 420);
            if (pendingNextCallbackRef.current) {
              const cb = pendingNextCallbackRef.current;
              pendingNextCallbackRef.current = null;
              cb();
            }
          },
        });

        // 1. Settle wobble cleanly to 0
        tl.to(
          capWobbleRef.current,
          {
            x: 0,
            y: 0,
            r: 0,
            duration: 0.18,
            ease: 'power1.out',
          },
          0
        );

        // 2. Subtle soft green glow when capsule opens
        tl.to(
          auraStateRef.current,
          {
            scale: 1.15,
            opacity: 0.38,
            duration: 0.25,
            ease: 'power2.out',
          },
          0.05
        );
        tl.to(
          auraStateRef.current,
          {
            scale: 1.35,
            opacity: 0,
            duration: 0.30,
            ease: 'power2.in',
          },
          0.30
        );

        // Transition: Capsule splits apart & green balls burst forth!
        // At t = 0.15s: Signal mascot to execute happy jump & joyful open smile
        tl.add(() => {
          journeyPhaseRef.current = 'opening';
          capsuleScreenPosRef.current.phase = 'opening';
        }, 0.15);

        // At t = 0.70s: Green balls swirl and travel along pylorus outlet tube
        tl.add(() => {
          journeyPhaseRef.current = 'balls_traveling';
          capsuleScreenPosRef.current.phase = 'balls_traveling';
        }, 0.70);

        // 3. Capsule splits apart into two halves smoothly and snappily
        tl.to(
          capLeftStateRef.current,
          {
            x: -30,
            y: -7,
            rot: -16,
            duration: 0.35,
            ease: 'power2.out',
          },
          0.15
        );
        tl.to(
          capLeftStateRef.current,
          {
            opacity: 0,
            duration: 0.28,
            ease: 'power2.in',
          },
          0.45
        );

        tl.to(
          capRightStateRef.current,
          {
            x: 30,
            y: 7,
            rot: 16,
            duration: 0.35,
            ease: 'power2.out',
          },
          0.15
        );
        tl.to(
          capRightStateRef.current,
          {
            opacity: 0,
            duration: 0.28,
            ease: 'power2.in',
          },
          0.45
        );

        // 4. Keep Stomach active (line 1 partial 3/4) while beads travel in Section 4
        // Transit dot only fills once the user advances to Section 5.

        // 5. Multiple green spherical particles (10 particles) emerge from capsule center, spread, gather and travel with increased speed
        PARTICLES_S03.forEach((p, i) => {
          const st = particleStatesRef.current[i];
          const emergeTime = 0.20 + p.delay * 0.20;
          const spreadX = (i % 2 === 0 ? 1 : -1) * (14 + i * 3.2);
          const spreadY = ((i % 3) - 1) * (10 + i * 2.0);

          // Emerge and spread in digestive fluid with faded, luminous appearance
          tl.to(
            st,
            {
              scale: 1.0,
              opacity: p.opacity,
              spreadX,
              spreadY,
              duration: 0.30,
              ease: 'back.out(1.8)',
            },
            emergeTime
          );

          // Swirl and gather toward lower stomach outlet (pylorus)
          tl.to(
            st,
            {
              spreadX: 0,
              spreadY: 0,
              duration: 0.45,
              ease: 'power1.inOut',
            },
            0.65 + p.delay * 0.12
          );

          // Swift, smooth travel through curved lower outlet tube
          const travelStartTime = 0.80 + p.delay * 0.18;
          const travelDuration = 1.6 / p.speedFactor;

          tl.to(
            st,
            {
              dist: S03_TOTAL_DIST + 45,
              rot: (i % 2 === 0 ? 1 : -1) * (540 + i * 50),
              duration: travelDuration,
              ease: 'power1.inOut',
            },
            travelStartTime
          );

          // Smoothly fade out as particle reaches exit
          const fadeStartTime = travelStartTime + travelDuration - 0.30;
          tl.to(
            st,
            {
              opacity: 0,
              duration: 0.30,
              ease: 'power2.in',
            },
            fadeStartTime
          );
        });

        remainingTimelineRef.current = tl;
        tl.restart();
      };
      playRemainingTravelRef.current = playRemainingTravel;

      // Phase 1: Entry animation - capsule enters from esophagus down into stomach fluid pool
      // Once it arrives at the red mark place, it STOPS and floats live
      const playEntryAnimation = () => {
        updateLayout();
        document.querySelectorAll('.transit-capsule').forEach((el) => {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
        });
        document.querySelectorAll('.colon-capsule').forEach((el) => {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
        });

        if (entryTimelineRef.current) entryTimelineRef.current.kill();
        if (remainingTimelineRef.current) remainingTimelineRef.current.kill();
        if (floatingTweenRef.current) {
          floatingTweenRef.current.kill();
          floatingTweenRef.current = null;
        }

        if (speechTimerRef.current) {
          window.clearTimeout(speechTimerRef.current);
          speechTimerRef.current = null;
        }
        setSpeechVisible(false);
        setIsJumping(false);
        capsuleScreenPosRef.current.lookAtVisitor = false;
        resetInitialState();
        setActiveStop(0);

        particleRefs.current.forEach((el) => {
          if (el) {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          }
        });
        if (auraRef.current) {
          auraRef.current.style.opacity = '0';
        }

        render();

        journeyPhaseRef.current = 'entering';
        capsuleScreenPosRef.current.phase = 'entering';
        capsuleScreenPosRef.current.runId = (capsuleScreenPosRef.current.runId || 0) + 1;
        queueRemainingTravelOnEntryRef.current = false;
        pendingNextCallbackRef.current = null;

        const tl = gsap.timeline({
          paused: true,
          onUpdate: render,
          onComplete: () => {
            journeyPhaseRef.current = 'resting';
            capsuleScreenPosRef.current.phase = 'resting';
            playRemainingTravel();
          },
        });

        // Initial pristine state explicitly locked at time 0
        tl.set(capsuleProgRef.current, { prog: 0.0 }, 0);
        tl.set(capWobbleRef.current, { x: 0, y: 0, r: 0, opacity: 1 }, 0);
        tl.set(capLeftStateRef.current, { x: 0, y: 0, rot: 0, opacity: 1 }, 0);
        tl.set(capRightStateRef.current, { x: 0, y: 0, rot: 0, opacity: 1 }, 0);
        tl.set(auraStateRef.current, { scale: 0.6, opacity: 0 }, 0);
        particleStatesRef.current.forEach((st) => {
          tl.set(st, { dist: 0, opacity: 0, scale: 0, rot: 0, spreadX: 0, spreadY: 0 }, 0);
        });

        // 1. Green capsule glides smoothly down esophagus tube into stomach fluid pool
        tl.to(
          capsuleProgRef.current,
          {
            prog: STOP_PROG,
            duration: 1.30,
            ease: 'power1.out',
          },
          0.05
        );

        // 2. Gentle organic settle wobble on arrival into stomach fluid
        tl.to(
          capWobbleRef.current,
          {
            r: 4.5,
            y: -4,
            x: -2,
            duration: 0.25,
            ease: 'sine.inOut',
          },
          1.15
        );

        entryTimelineRef.current = tl;
        tl.restart();
      };
      playEntryAnimationRef.current = playEntryAnimation;

      // Allow direct scroll/navigation to next section without intercepting
      section._handleNextAction = null;

      ctx = gsap.context(() => {
        // "04 / THE JOURNEY BEGINS" text animation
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
        }

        // Initialize elements
        render();

        // Section 03 Main Trigger:
        // When entering Section 03, capsule arrives in stomach fluid pool and floats live
        ScrollTrigger.create({
          trigger: section,
          start: () => (window.matchMedia('(max-width: 1024px), (max-width: 1366px) and (pointer: coarse)').matches ? 'top 25%' : 'top 65%'),
          end: 'bottom 20%',
          onEnter: () => {
            if (journeyPhaseRef.current === 'resting' && floatingTweenRef.current) {
              floatingTweenRef.current.resume();
            } else {
              playEntryAnimation();
            }
          },
          onEnterBack: () => {
            if (journeyPhaseRef.current === 'resting' && floatingTweenRef.current) {
              floatingTweenRef.current.resume();
            } else {
              playEntryAnimation();
            }
          },
          onLeave: () => {
            if (entryTimelineRef.current) entryTimelineRef.current.pause();
            if (remainingTimelineRef.current) remainingTimelineRef.current.pause();
            if (floatingTweenRef.current) floatingTweenRef.current.pause();
          },
          onLeaveBack: () => {
            if (entryTimelineRef.current) entryTimelineRef.current.pause();
            if (remainingTimelineRef.current) remainingTimelineRef.current.pause();
            if (floatingTweenRef.current) floatingTweenRef.current.pause();
          },
        });

        // Auto-play entry if section is already in view on load, or start live floating
        if (ScrollTrigger.isInViewport(section)) {
          playEntryAnimation();
        } else {
          startStomachFloating();
        }

        window.addEventListener('resize', handleResize);
      }, section);

      gsapCtxRef.current = {
        revert: () => {
          if (entryTimelineRef.current) entryTimelineRef.current.kill();
          if (remainingTimelineRef.current) remainingTimelineRef.current.kill();
          if (floatingTweenRef.current) floatingTweenRef.current.kill();
          playRemainingTravelRef.current = null;
          playEntryAnimationRef.current = null;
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
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
      if (gsapCtxRef.current) gsapCtxRef.current.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="journey-section" id="how-it-works" aria-labelledby="journey-title">
      <div className="shared-digestive-art" aria-hidden="true">
        <img className="shared-digestive-image" src={digestiveJourney} alt="" />
      </div>
      <div className="journey-copy">
        <p ref={kickerRef} className="section-kicker">04 / THE JOURNEY BEGINS</p>
        <h2 id="journey-title">And so, the<br />journey begins.</h2>
        <p className="journey-description">Follow Biome Balance as it travels through your <br />digestive system.</p>
        <div className={`journey-progress journey-stepper-card${speechVisible ? ' is-popup-visible' : ''}`} aria-label="Follow the journey">
          <div className="journey-stepper-track" role="tablist" aria-label="Digestive journey stages">
            {stops.map((stop, index) => {
              const isCompleted = index < activeStop;
              const isCurrent = index === activeStop;
              return (
                <button
                  key={stop.name}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  className={`journey-stepper-step${isCurrent ? ' is-active' : ''}${isCompleted ? ' is-complete' : ''}`}
                  onClick={() => handleStopClick(index)}
                >
                  <span className="journey-stepper-node" aria-hidden="true" />
                  <span className="journey-stepper-label">{stop.name}</span>
                </button>
              );
            })}
            <span
              className={`journey-stepper-line journey-stepper-line-1${activeStop === 0 ? ' is-partial' : activeStop >= 1 ? ' is-filled' : ''}`}
              aria-hidden="true"
            />
            <span
              className={`journey-stepper-line journey-stepper-line-2${activeStop === 1 ? ' is-partial' : activeStop >= 2 ? ' is-filled' : ''}`}
              aria-hidden="true"
            />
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
              <span>Follow Transit</span>
              <span className="journey-continue-arrow" aria-hidden="true"><ArrowRightIcon /></span>
            </button>
          </div>
        </div>
      </div>
      <div className={`journey-art journey-stop-${activeStop}`} aria-hidden="true">
        {/* Capsule Container with split halves and radiant aura */}
        <div
          ref={capsuleWrapRef}
          className="journey-capsule journey-capsule-anim"
          style={{
            position: 'absolute',
            width: typeof window !== 'undefined' && window.innerWidth <= 620 ? (window.innerWidth <= 380 ? '60px' : '72px') : (typeof window !== 'undefined' && window.innerWidth <= 900 ? '86px' : '108px'),
            height: typeof window !== 'undefined' && window.innerWidth <= 620 ? (window.innerWidth <= 380 ? '30px' : '36px') : (typeof window !== 'undefined' && window.innerWidth <= 900 ? '43px' : '54px'),
            willChange: 'transform, opacity',
            visibility: 'visible',
          }}
        >
          <div
            ref={auraRef}
            className="capsule-split-aura"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '70px',
              height: '70px',
              marginLeft: '-35px',
              marginTop: '-35px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(125,255,100,0.40) 0%, rgba(70,225,50,0.18) 50%, rgba(40,180,30,0) 75%)',
              filter: 'blur(10px)',
              opacity: 0,
              pointerEvents: 'none',
            }}
          />
          <div
            ref={capLeftRef}
            className="capsule-half-left"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
              clipPath: 'inset(0 50% 0 0)',
              willChange: 'transform, opacity',
            }}
          >
            <img src={capsule} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          </div>
          <div
            ref={capRightRef}
            className="capsule-half-right"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
              clipPath: 'inset(0 0 0 50%)',
              willChange: 'transform, opacity',
            }}
          >
            <img src={capsule} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          </div>
        </div>

        {/* 10 Glowing Green Particles */}
        {PARTICLES_S03.map((p, i) => {
          const baseSize = getParticleBaseSize();
          const partSize = Math.round(baseSize * p.scale);
          return (
            <div
              key={p.id}
              ref={(el) => (particleRefs.current[i] = el)}
              className="stomach-particle"
              style={{
                position: 'absolute',
                width: `${partSize}px`,
                height: `${partSize}px`,
                opacity: 0,
                visibility: 'hidden',
                pointerEvents: 'none',
                willChange: 'transform, opacity',
                boxShadow: 'none',
                filter: 'saturate(0.72) brightness(1.08) contrast(0.90)',
              }}
            >
              <img src={beadCapsule} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
            </div>
          );
        })}

        <div
          className={`journey-mascot${isJumping ? ' is-jumping' : ''}`}
          onClick={handleMascotClick}
          style={{ cursor: speechVisible ? 'pointer' : 'default' }}
        >
          <Suspense fallback={null}>
            {isNearViewport && <JourneyMascot3D targetPosRef={capsuleScreenPosRef} />}
          </Suspense>
          <div className="journey-mascot-shadow" aria-hidden="true" />
        </div>
        <MascotSpeechBubble visible={speechVisible} text={stops[activeStop].message} className="journey-speech" jumping={isJumping} />
      </div>
    </section>
  );
}

export default memo(JourneySection);
