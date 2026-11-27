import React, { useEffect, useRef, useState, memo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadTransitMascotModel, notifyModelRendered } from '../utils/mascotModelLoader.js';
import { AnimationTimer } from '../utils/animationTimer.js';

// Action sequence states matching user specification:
// SITTING CROSS-LEGGED -> WATCH GREEN PARTICLES -> UNCROSS LEGS -> STAND UP -> POINT TOWARDS PARTICLES -> CURIOUS EXPLORATION -> HAPPY LITTLE JUMP -> FINAL STANDING POSE
const PHASES = {
  SIT_DOWN: 0,             // ACTION 01: Standing -> Tailor Sit (lowers body, bends knees, crosses legs, hands on knees)
  SIT_WATCH: 1,            // ACTION 01: Sits comfortably on floor, upright back, watches travelling green particles
  UNCROSS_LEGS: 2,         // ACTION 02: Hands support on floor, legs uncross forward
  STAND_UP: 3,             // ACTION 02: Lifts body, straightens legs, balances onto feet, returns to standing posture
  POINT_DISCOVER: 4,       // ACTION 03: Notices particles, raises RIGHT arm to point at balls, tracks them, excited smile
  CURIOUS_EXPLORATION: 5,  // ACTION 04: Leans forward, tilts head, wide eyes, raised brows, subtle hand gestures
  HAPPY_JUMP: 6,           // ACTION 05: Joyful jump! Both feet leave ground, hands raise, happy celebration
  LAND_RECOVER: 7,         // ACTION 05: Lands smoothly with cushioned bounce, returns to standing
  FINAL_IDLE: 8,           // FINAL STANDING POSE: Friendly standing idle, breathing, blinking, interactive cursor tracking
};

const PHASE_DURATIONS = {
  [PHASES.SIT_DOWN]: 1.35,
  [PHASES.SIT_WATCH]: 2.60,
  [PHASES.UNCROSS_LEGS]: 0.95,
  [PHASES.STAND_UP]: 1.30,
  [PHASES.POINT_DISCOVER]: 1.85,
  [PHASES.CURIOUS_EXPLORATION]: 2.10,
  [PHASES.HAPPY_JUMP]: 0.75,
  [PHASES.LAND_RECOVER]: 0.65,
};

// Exact resting quaternions from Hero_Idle for clean, normal standing posture
const REST_ARM_L_QUAT = new THREE.Quaternion(0.8693197, 0.2560808, 0.4054994, -0.1194494);
const REST_ARM_R_QUAT = new THREE.Quaternion(0.8693197, -0.2560808, -0.4054994, -0.1194494);
const REST_FOREARM_L_QUAT = new THREE.Quaternion(-0.021485, 0.0071108, 0.017792, 0.9995728);
const REST_FOREARM_R_QUAT = new THREE.Quaternion(-0.021485, -0.0071108, -0.017792, 0.9995728);

// Natural standing arm poses (matches Section 03 JourneyMascot3D exactly: clean, natural resting posture)
const STAND_ARM_R_BASE = REST_ARM_R_QUAT.clone();
const STAND_FOREARM_R_BASE = REST_FOREARM_R_QUAT.clone();
const STAND_ARM_L_BASE = REST_ARM_L_QUAT.clone();
const STAND_FOREARM_L_BASE = REST_FOREARM_L_QUAT.clone();

// Tailor sit poses (hands resting forward on knees)
const SIT_ARM_R_BASE = REST_ARM_R_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.55, 0.10, 0.35, 'XYZ'))
);
const SIT_FOREARM_R_BASE = REST_FOREARM_R_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.65, 0.0, 0.20, 'XYZ'))
);
const SIT_ARM_L_BASE = REST_ARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.55, -0.10, -0.35, 'XYZ'))
);
const SIT_FOREARM_L_BASE = REST_FOREARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.65, 0.0, -0.20, 'XYZ'))
);

function TransitMascot3D({ targetPosRef }) {
  const containerRef = useRef(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer = null;
    let scene = null;
    let camera = null;
    let mixer = null;
    let idleAction = null;
    let morphMeshes = [];
    let animationFrameId = null;
    let isDisposed = false;
    let mascotModel = null;
    let mascotPivot = null;

    // Bone References (All GLB Skeleton Bones)
    let pelvisBone = null;
    let chestBone = null;
    let headBone = null;
    let upperArmLBone = null;
    let forearmLBone = null;
    let upperArmRBone = null;
    let forearmRBone = null;
    let thighLBone = null;
    let shinLBone = null;
    let footLBone = null;
    let thighRBone = null;
    let shinRBone = null;
    let footRBone = null;

    // Base Rest Transforms
    const basePositions = {};
    const baseQuats = {};

    let modelRadius = 1;
    let modelCenter = new THREE.Vector3();
    let modelSize = new THREE.Vector3(1, 1.7, 1);

    const mouse = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
    };

    // Live Natural Blinking State
    const blinkState = {
      isBlinking: false,
      blinkProgress: 0,
      blinkDuration: 0.16,
      timer: 0,
      nextBlinkTime: 2.0 + Math.random() * 2.0,
      isDoubleBlink: false,
      doubleBlinkPending: false,
    };

    // Facial expressions and gaze targets
    const exprState = {
      currentEyeRight: 0.90,
      currentEyeUp: 0.75,
      currentEyesWide: 0.25,
      currentBrowsRaised: 0.28,
      currentSmile: 0.35,
      currentEarFollow: 0.0,
    };

    // Sequence state machine
    let currentPhase = PHASES.FINAL_IDLE;
    let phaseTimer = 0;
    let lastSectionPhase = 'unstarted';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Scene setup
    scene = new THREE.Scene();

    // 2. Camera setup matching ThreeJS studio specifications (FOV 32 deg)
    const width = container.clientWidth || 190;
    const height = container.clientHeight || 202;
    camera = new THREE.PerspectiveCamera(32, Math.max(width / Math.max(height, 1), 0.1), 0.01, 100);

    // 3. Renderer setup
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;
      renderer.domElement.setAttribute('aria-label', 'Transit Tabby 3D mascot');
      renderer.domElement.style.cursor = 'pointer';
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('[TransitMascot3D] WebGL not supported or failed:', err);
      setHasError(true);
      return;
    }

    // 4. Studio Environment & Lighting
    let envTexture = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const studio = new RoomEnvironment();
      envTexture = pmrem.fromScene(studio, 0.04).texture;
      scene.environment = envTexture;
      scene.environmentIntensity = 0.85;
      studio.dispose();
      pmrem.dispose();
    } catch (err) {
      console.warn('[TransitMascot3D] RoomEnvironment setup failed:', err);
    }

    const keyLight = new THREE.DirectionalLight(0xfff5fa, 1.8);
    keyLight.position.set(-3, 5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf0eaff, 0.8);
    fillLight.position.set(4, 2, 2);
    scene.add(fillLight);

    function updateCameraFraming() {
      if (!container || !camera || !renderer) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const aspect = Math.max(w / h, 0.1);
      camera.aspect = aspect;

      const vfov = THREE.MathUtils.degToRad(camera.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
      const viewDistance = (modelRadius / Math.sin(Math.min(vfov, hfov) / 2)) * 0.91;

      const H_half = viewDistance * Math.tan(vfov / 2);
      const yOffset = Math.max(0, H_half - modelSize.y * 0.5 - 0.15);
      const lookTarget = modelCenter.clone().add(new THREE.Vector3(0, yOffset, 0));

      camera.position.copy(lookTarget).add(
        new THREE.Vector3(0, 0.04, 1).normalize().multiplyScalar(viewDistance)
      );
      camera.near = Math.max(modelRadius / 100, 0.001);
      camera.far = viewDistance + modelRadius * 30;
      camera.lookAt(lookTarget);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    function tryLoad() {
      loadTransitMascotModel()
        .then((gltf) => {
          if (isDisposed) return;
          mascotModel = gltf.scene;

          morphMeshes = [];
          mascotModel.traverse((child) => {
            if (child.isBone) {
              const name = child.name;
              if (name === 'Pelvis') pelvisBone = child;
              else if (name === 'Chest') chestBone = child;
              else if (name === 'Head') headBone = child;
              else if (name === 'UpperArm.L' || name === 'UpperArmL') upperArmLBone = child;
              else if (name === 'Forearm.L' || name === 'ForearmL') forearmLBone = child;
              else if (name === 'UpperArm.R' || name === 'UpperArmR') upperArmRBone = child;
              else if (name === 'Forearm.R' || name === 'ForearmR') forearmRBone = child;
              else if (name === 'Thigh.L' || name === 'ThighL') thighLBone = child;
              else if (name === 'Shin.L' || name === 'ShinL') shinLBone = child;
              else if (name === 'Foot.L' || name === 'FootL') footLBone = child;
              else if (name === 'Thigh.R' || name === 'ThighR') thighRBone = child;
              else if (name === 'Shin.R' || name === 'ShinR') shinRBone = child;
              else if (name === 'Foot.R' || name === 'FootR') footRBone = child;
              return;
            }

            if (!child.isMesh) return;
            child.frustumCulled = false;

            if (child.material) {
              const materials = Array.isArray(child.material) ? child.material : [child.material];
              for (const mat of materials) {
                if (
                  mat.name.startsWith('Milky_Pink_Outer_Coating') ||
                  mat.name.includes('Outer_Coating') ||
                  child.name.includes('Pink_Resin') ||
                  child.name.includes('Outer_Shell')
                ) {
                  mat.depthWrite = false;
                  mat.side = THREE.FrontSide;
                  child.renderOrder = 1;
                }
                mat.needsUpdate = true;
              }
            }

            if (child.morphTargetDictionary && child.morphTargetInfluences) {
              morphMeshes.push(child);
            }
          });

          // Animation setup: Strip conflicting morphTarget / weights tracks so procedural facial expressions have 100% clean control
          mixer = new THREE.AnimationMixer(mascotModel);
          const rawIdleClip = gltf.animations.find((c) => c.name === 'Idle' || c.name === 'Hero_Idle') || gltf.animations[0];
          if (rawIdleClip) {
            const cleanTracks = rawIdleClip.tracks.filter(
              (t) => !t.name.includes('morphTarget') && !t.name.endsWith('.weights') && !t.name.includes('Arm') && !t.name.includes('Forearm')
            );
            const cleanIdleClip = new THREE.AnimationClip(rawIdleClip.name, rawIdleClip.duration, cleanTracks);
            idleAction = mixer.clipAction(cleanIdleClip);
            idleAction.setLoop(THREE.LoopRepeat, Infinity);
            idleAction.timeScale = 1.0;
            if (!prefersReducedMotion) idleAction.play();
          }

          const bounds = new THREE.Box3();
          const temporary = new THREE.Box3();

          if (idleAction && rawIdleClip) {
            const duration = rawIdleClip.duration || 1;
            for (let sample = 0; sample <= 6; sample++) {
              mixer.setTime((duration * sample) / 6);
              mascotModel.updateMatrixWorld(true);
              mascotModel.traverse((object) => {
                if (!object.isMesh) return;
                if (object.isSkinnedMesh) {
                  object.skeleton.update();
                  object.computeBoundingBox();
                  temporary.copy(object.boundingBox);
                } else {
                  object.geometry.computeBoundingBox();
                  temporary.copy(object.geometry.boundingBox);
                }
                temporary.applyMatrix4(object.matrixWorld);
                bounds.union(temporary);
              });
            }
            mixer.setTime(0);
          } else {
            bounds.setFromObject(mascotModel);
          }

          modelCenter = bounds.getCenter(new THREE.Vector3());
          modelSize = bounds.getSize(new THREE.Vector3());
          const size = modelSize;
          modelRadius = size.length() * 0.5;

          // Save baseline rest transforms for all bones
          const boneList = [
            pelvisBone, chestBone, headBone,
            upperArmLBone, forearmLBone, upperArmRBone, forearmRBone,
            thighLBone, shinLBone, footLBone,
            thighRBone, shinRBone, footRBone
          ];
          boneList.forEach((b) => {
            if (b) {
              basePositions[b.name] = b.position.clone();
              baseQuats[b.name] = b.quaternion.clone();
            }
          });

          mascotPivot = new THREE.Group();
          mascotPivot.position.copy(modelCenter);
          scene.add(mascotPivot);

          mascotModel.position.sub(modelCenter);
          mascotPivot.add(mascotModel);

          updateCameraFraming();

          // Pre-compile shaders and perform an initial render so GPU buffers and materials are fully warm
          renderer.compile(scene, camera);
          renderer.render(scene, camera);

          setModelLoaded(true);
          notifyModelRendered('transit');
        })
        .catch((err) => {
          console.error('[TransitMascot3D] Failed to load shared mascot model:', err);
          if (!isDisposed) setHasError(true);
          notifyModelRendered('transit');
        });
    }

    tryLoad();

    // 6. Interactive Mouse Parallax
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      mouse.targetX = (e.clientX / innerWidth - 0.5) * 0.30;
      mouse.targetY = (e.clientY / innerHeight - 0.5) * 0.15;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Click to perform joyful jump
    const handleClick = () => {
      if (!prefersReducedMotion && currentPhase === PHASES.FINAL_IDLE) {
        currentPhase = PHASES.HAPPY_JUMP;
        phaseTimer = 0;
      }
    };
    container.addEventListener('click', handleClick);

    // 7. Handle Resizing
    const handleResize = () => {
      updateCameraFraming();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // 8. Visibility Optimization: 0% CPU/GPU overhead when scrolled out of view
    let isVisible = false;
    let isRunning = false;
    const clock = new AnimationTimer();

    const startLoop = () => {
      if (isRunning || isDisposed) return;
      isRunning = true;
      clock.start();
      animate();
    };

    const stopLoop = () => {
      isRunning = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      clock.stop();
    };

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            // Mascot remains in clean, natural standing posture matching Section 03
            currentPhase = PHASES.FINAL_IDLE;
            startLoop();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    // Reusable quaternions and vectors for procedural blends
    const qTempA = new THREE.Quaternion();
    const eTemp = new THREE.Euler(0, 0, 0, 'YXZ');
    const vTemp = new THREE.Vector3();

    // Smooth cubic easing helper
    const smoothStep = (x) => {
      const t = Math.max(0, Math.min(1, x));
      return t * t * (3 - 2 * t);
    };

    // 9. Coordinated Render Loop:
    // SITTING CROSS-LEGGED -> WATCH GREEN PARTICLES -> UNCROSS LEGS -> STAND UP -> POINT TOWARDS PARTICLES -> CURIOUS EXPLORATION -> HAPPY LITTLE JUMP -> FINAL STANDING POSE
    const animate = () => {
      if (!isRunning || isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsedTime = clock.getElapsedTime();

      // Blend amounts [0, 1] for key poses
      let sitBlend = 0;
      let uncrossBlend = 0;
      let standBlend = 0;
      let pointBlend = 0;
      let exploreBlend = 0;
      let jumpBlend = 0;
      let landBlend = 0;

      // Facial and gaze targets - Looking Right and Up towards the intestinal tract
      let targetEyeRight = 0.90;
      let targetEyeUp = 0.75;
      let targetEyesWide = 0.22;
      let targetBrowsRaised = 0.25;
      let targetSmile = 0.35;
      let targetEarFollow = 0;

      // Real-time green ball tracking coordinates from TransitSection
      const particleInfo = targetPosRef ? targetPosRef.current : null;
      const sectionPhase = particleInfo ? particleInfo.phase : 'unstarted';

      const ballX = particleInfo ? particleInfo.x : 0.47;
      const ballY = particleInfo ? particleInfo.y : 0.68;

      // Real-time eye tracking: Follow the moving green ball as it travels down the intestine
      // When ball is at the top (ballY ~0.05), Look_Up = ~0.80 (eyes look up)
      // When ball travels down (ballY ~0.40 -> ~0.70 -> ~0.95), Look_Up smoothly decreases to ~0.02 (eyes look down!)
      const ballEyeUp = THREE.MathUtils.clamp(0.85 - ballY * 0.90, 0.02, 0.88);

      // Horizontal eye tracking: Follows left and right intestinal loops
      const ballEyeRight = THREE.MathUtils.clamp(0.68 + (ballX - 0.50) * 0.38, 0.50, 0.94);

      // Head pitch: Tilts up when ball is at top (-0.16) and tilts down when ball travels down (+0.18)
      const ballHeadPitch = THREE.MathUtils.clamp(-0.16 + ballY * 0.36, -0.18, 0.22);

      // Head yaw: Gently turns right/left with the ball
      const ballHeadYaw = THREE.MathUtils.clamp(0.10 + (ballX - 0.50) * 0.18, -0.05, 0.25);

      // Scroll and Section Phase Synchronization
      if (sectionPhase !== lastSectionPhase) {
        lastSectionPhase = sectionPhase;
        if (sectionPhase === 'traveling_remaining' && currentPhase < PHASES.HAPPY_JUMP) {
          // Particles resume traveling to colon: trigger celebratory happy jump!
          currentPhase = PHASES.HAPPY_JUMP;
          phaseTimer = 0;
        } else if (sectionPhase === 'completed' && currentPhase < PHASES.FINAL_IDLE) {
          currentPhase = PHASES.FINAL_IDLE;
          phaseTimer = 0;
        }
      }

      if (!prefersReducedMotion) {
        phaseTimer += delta;

        switch (currentPhase) {
          // ACTION 01 – SITTING CROSS-LEGGED (TAILOR SIT)
          // Character smoothly transitions from standing to sitting.
          // Slowly bends both knees. Lowers its body towards the floor.
          // Crosses both legs naturally into a tailor sitting position.
          // Places both hands comfortably on its knees. Keeps back naturally upright.
          case PHASES.SIT_DOWN: {
            const dur = PHASE_DURATIONS[PHASES.SIT_DOWN];
            const p = Math.min(phaseTimer / dur, 1.0);
            sitBlend = smoothStep(p);

            targetEyeRight = THREE.MathUtils.clamp(ballEyeRight, 0.50, 0.95);
            targetEyeUp = THREE.MathUtils.clamp(ballEyeUp, 0.02, 0.90);
            targetEyesWide = 0.35 * sitBlend;
            targetBrowsRaised = 0.30 * sitBlend;
            targetSmile = 0.30 + 0.12 * sitBlend;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.SIT_WATCH;
              phaseTimer = 0;
            }
            break;
          }

          // SITTING – WATCH GREEN PARTICLES
          // Sits cross-legged comfortably on visual floor level (no floating).
          // Upright back. Looks towards travelling green particles with subtle head movements & curious expressions.
          case PHASES.SIT_WATCH: {
            const dur = PHASE_DURATIONS[PHASES.SIT_WATCH];
            const p = Math.min(phaseTimer / dur, 1.0);
            sitBlend = 1.0;

            // Subtle rhythmic curiosity head movement watching particles travel
            const nod = Math.sin(p * Math.PI * 3.0) * 0.04;
            targetEyeRight = THREE.MathUtils.clamp(ballEyeRight + Math.sin(p * Math.PI * 2.0) * 0.03, 0.50, 0.95);
            targetEyeUp = THREE.MathUtils.clamp(ballEyeUp + nod, 0.02, 0.90);
            targetEyesWide = 0.42;
            targetBrowsRaised = 0.45;
            targetSmile = 0.45 + 0.08 * Math.sin(p * Math.PI * 2.5);

            // Once duration completes or particles reach resting cluster, begin uncrossing legs
            if (phaseTimer >= dur || (particleInfo && particleInfo.phase === 'resting' && phaseTimer >= 1.2)) {
              currentPhase = PHASES.UNCROSS_LEGS;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 02 – UNCROSS LEGS
          // Character uncrosses its legs, places hands on floor for support.
          case PHASES.UNCROSS_LEGS: {
            const dur = PHASE_DURATIONS[PHASES.UNCROSS_LEGS];
            const p = Math.min(phaseTimer / dur, 1.0);
            const easeP = smoothStep(p);
            sitBlend = 1.0 - easeP * 0.30;
            uncrossBlend = easeP;

            targetEyeRight = THREE.MathUtils.clamp(ballEyeRight, 0.50, 0.95);
            targetEyeUp = THREE.MathUtils.clamp(ballEyeUp, 0.02, 0.90);
            targetEyesWide = 0.32;
            targetBrowsRaised = 0.25;
            targetSmile = 0.32;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.STAND_UP;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 02 – STAND UP
          // Places hands for support, gradually lifts its body, moves into standing position,
          // adjusts feet for balance, returns to original body proportions.
          case PHASES.STAND_UP: {
            const dur = PHASE_DURATIONS[PHASES.STAND_UP];
            const p = Math.min(phaseTimer / dur, 1.0);
            const easeP = smoothStep(p);
            sitBlend = Math.max(0, 0.70 * (1.0 - easeP));
            uncrossBlend = 1.0;
            standBlend = easeP;

            targetEyeRight = THREE.MathUtils.clamp(ballEyeRight, 0.50, 0.95);
            targetEyeUp = THREE.MathUtils.clamp(ballEyeUp, 0.02, 0.90);
            targetEyesWide = 0.25;
            targetBrowsRaised = 0.25;
            targetSmile = 0.35 + 0.12 * easeP;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.POINT_DISCOVER;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 03 – POINT & DISCOVER
          // Character notices green particles, raises RIGHT hand to point towards moving green balls in intestine (+X),
          // turns head towards particles, eyes track their actual positions, excited & curious smile.
          case PHASES.POINT_DISCOVER: {
            const dur = PHASE_DURATIONS[PHASES.POINT_DISCOVER];
            const p = Math.min(phaseTimer / dur, 1.0);
            const easeP = smoothStep(Math.min(p * 1.5, 1.0));
            pointBlend = easeP;

            targetEyeRight = THREE.MathUtils.clamp(ballEyeRight + 0.04 * easeP, 0.50, 0.95);
            targetEyeUp = THREE.MathUtils.clamp(ballEyeUp, 0.02, 0.90);
            targetEyesWide = 0.65;
            targetBrowsRaised = 0.70;
            targetSmile = 0.74;
            targetEarFollow = 0.32 * easeP;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.CURIOUS_EXPLORATION;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 04 – CURIOUS EXPLORATION
          // Character leans forward slightly, tilts head, widens eyes, raises eyebrows,
          // observes green particles carefully, subtle hand gestures with right arm.
          case PHASES.CURIOUS_EXPLORATION: {
            const dur = PHASE_DURATIONS[PHASES.CURIOUS_EXPLORATION];
            const p = Math.min(phaseTimer / dur, 1.0);
            const easeP = smoothStep(Math.min(p * 1.6, 1.0));
            exploreBlend = easeP;
            pointBlend = 1.0 - easeP * 0.40; // Transition pointing into open curious hand gesture

            targetEyeRight = THREE.MathUtils.clamp(ballEyeRight + Math.sin(p * Math.PI * 2.0) * 0.03, 0.50, 0.95);
            targetEyeUp = THREE.MathUtils.clamp(ballEyeUp + Math.cos(p * Math.PI * 2.0) * 0.03, 0.02, 0.90);
            targetEyesWide = 0.78;
            targetBrowsRaised = 0.80;
            targetSmile = 0.70;
            targetEarFollow = 0.38;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.HAPPY_JUMP;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 05 – HAPPY LITTLE JUMP
          // Character bends its knees, performs small joyful jump, raises both hands slightly,
          // lands smoothly, returns to friendly standing pose.
          case PHASES.HAPPY_JUMP: {
            const dur = PHASE_DURATIONS[PHASES.HAPPY_JUMP];
            const p = Math.min(phaseTimer / dur, 1.0);
            pointBlend = Math.max(0, 1.0 - p * 3.0);
            exploreBlend = 0;

            // Parabolic airborne jump arc (both feet leave ground)
            jumpBlend = Math.sin(p * Math.PI);

            targetEyeRight = ballEyeRight;
            targetEyeUp = THREE.MathUtils.clamp(ballEyeUp + 0.08, 0.02, 0.88);
            targetEyesWide = 0.78;
            targetBrowsRaised = 0.82;
            targetSmile = 0.95;
            targetEarFollow = jumpBlend * 0.55;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.LAND_RECOVER;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 05 – LAND & RECOVER
          // Soft cushioned landing with knee flexion and subtle bounce
          case PHASES.LAND_RECOVER: {
            const dur = PHASE_DURATIONS[PHASES.LAND_RECOVER];
            const p = Math.min(phaseTimer / dur, 1.0);
            const bounce = -0.04 * Math.exp(-4.5 * p) * Math.sin(p * Math.PI * 1.5);
            landBlend = Math.max(0, -bounce * 14.0);

            targetEyeRight = ballEyeRight;
            targetEyeUp = ballEyeUp;
            targetEyesWide = 0.35 * (1.0 - p);
            targetBrowsRaised = 0.30 * (1.0 - p);
            targetSmile = 0.65 - 0.28 * p;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.FINAL_IDLE;
              phaseTimer = 0;
            }
            break;
          }

          // FINAL STANDING POSE – Friendly standing idle
          case PHASES.FINAL_IDLE:
          default: {
            sitBlend = 0;
            uncrossBlend = 0;
            standBlend = 1.0;
            pointBlend = 0;
            exploreBlend = 0;
            jumpBlend = 0;
            landBlend = 0;
            targetEyeRight = ballEyeRight;
            targetEyeUp = ballEyeUp;
            targetEyesWide = 0.20;
            targetBrowsRaised = 0.22;
            targetSmile = 0.35;
            targetEarFollow = 0;
            break;
          }
        }
      }

      // Update base mixer for subtle breathing idle micro-motions
      if (mixer && !prefersReducedMotion) {
        mixer.update(delta);
      }

      // Smooth interactive mouse parallax
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      // Pivot position and orientation
      if (mascotPivot) {
        // Base ground level
        let pivotY = modelCenter.y;

        // Jump lift: both feet leave visual floor
        if (jumpBlend > 0) {
          pivotY += jumpBlend * 0.24;
        } else if (landBlend > 0) {
          const p = Math.min(phaseTimer / PHASE_DURATIONS[PHASES.LAND_RECOVER], 1.0);
          const bounce = -0.04 * Math.exp(-4.5 * p) * Math.sin(p * Math.PI * 1.5);
          pivotY += bounce;
        }

        mascotPivot.position.y = pivotY;

        // Group interactive rotation: Tabby Rig has native +43° (0.75 rad) turn towards the right.
        // A baseYaw of ~0.02 keeps the mascot in a clear 3/4 front view facing right towards the intestine,
        // with face, eyes, smile, vest logo, and right arm clearly visible to the camera (not turned backwards).
        const standingTurn = (1.0 - sitBlend) * 0.04;
        const baseYaw = 0.02 + standingTurn;
        const leanYaw = exploreBlend * 0.08;
        mascotPivot.rotation.y = baseYaw + leanYaw + mouse.x * 0.18;
        mascotPivot.rotation.x = mouse.y * 0.10;

        // Dynamic ground contact shadow response during sitting, jumping, and landing
        const shadowEl = container.parentElement?.querySelector('.transit-mascot-shadow');
        if (shadowEl) {
          if (jumpBlend > 0) {
            const s = 1.0 + jumpBlend * 0.16;
            const op = Math.max(0.25, 1.0 - jumpBlend * 0.50);
            shadowEl.style.transform = `translateX(-50%) scale(${s}, 0.75)`;
            shadowEl.style.opacity = `${op}`;
          } else if (sitBlend > 0) {
            const s = 1.0 + sitBlend * 0.12;
            shadowEl.style.transform = `translateX(-50%) scale(${s}, 1.1)`;
            shadowEl.style.opacity = '0.9';
          } else {
            shadowEl.style.transform = 'translateX(-50%) scale(1, 1)';
            shadowEl.style.opacity = '1';
          }
        }
      }

      // PROCEDURAL BONE ANIMATION:
      // Animate exact skeleton bones anatomically for Tailor Sit, Stand Up, Pointing, and Exploration

      // 1. Pelvis Bone: Lowers down towards floor in tailor sit (scale-compatible based on baseP.y)
      if (pelvisBone && basePositions[pelvisBone.name]) {
        const baseP = basePositions[pelvisBone.name];
        // Pelvis sitting height is dynamically proportional to model scale (38% of base standing height)
        const sitPelvisY = baseP.y * 0.38;
        const currentPelvisY = THREE.MathUtils.lerp(
          baseP.y,
          sitPelvisY,
          sitBlend * (1.0 - standBlend * 0.85)
        );
        pelvisBone.position.y = currentPelvisY;

        // Slight forward pelvis tilt when exploring curiously
        if (exploreBlend > 0) {
          pelvisBone.position.z = baseP.z + exploreBlend * 0.04;
        } else {
          pelvisBone.position.z = baseP.z;
        }
      }

      // 2. Thighs & Shins: Deep hip flexion, abduction, cross-shin flexion, uncrossing and standing
      if (thighLBone && baseQuats[thighLBone.name]) {
        if (sitBlend > 0) {
          const hipAbduction = -0.55 * (1.0 - uncrossBlend * 0.40);
          const hipFlex = 2.35 - uncrossBlend * 0.45;
          eTemp.set(hipFlex, hipAbduction, 0.65 - uncrossBlend * 0.30);
          qTempA.setFromEuler(eTemp);
          thighLBone.quaternion.copy(baseQuats[thighLBone.name]).slerp(qTempA, sitBlend * (1.0 - standBlend));
        } else if (landBlend > 0) {
          thighLBone.quaternion.copy(baseQuats[thighLBone.name]);
          thighLBone.rotation.x += landBlend * 0.12;
        } else {
          thighLBone.quaternion.copy(baseQuats[thighLBone.name]);
        }
      }

      if (thighRBone && baseQuats[thighRBone.name]) {
        if (sitBlend > 0) {
          const hipAbduction = 0.55 * (1.0 - uncrossBlend * 0.40);
          const hipFlex = 2.35 - uncrossBlend * 0.45;
          eTemp.set(hipFlex, hipAbduction, -0.65 + uncrossBlend * 0.30);
          qTempA.setFromEuler(eTemp);
          thighRBone.quaternion.copy(baseQuats[thighRBone.name]).slerp(qTempA, sitBlend * (1.0 - standBlend));
        } else if (landBlend > 0) {
          thighRBone.quaternion.copy(baseQuats[thighRBone.name]);
          thighRBone.rotation.x += landBlend * 0.12;
        } else {
          thighRBone.quaternion.copy(baseQuats[thighRBone.name]);
        }
      }

      if (shinLBone && baseQuats[shinLBone.name]) {
        if (sitBlend > 0) {
          const kneeBend = 1.35 - uncrossBlend * 0.75;
          const kneeInward = 0.20 * (1.0 - uncrossBlend);
          eTemp.set(kneeBend, kneeInward, -0.25 * (1.0 - uncrossBlend));
          qTempA.setFromEuler(eTemp);
          shinLBone.quaternion.copy(baseQuats[shinLBone.name]).slerp(qTempA, sitBlend * (1.0 - standBlend));
        } else if (landBlend > 0) {
          shinLBone.quaternion.copy(baseQuats[shinLBone.name]);
          shinLBone.rotation.x -= landBlend * 0.14;
        } else {
          shinLBone.quaternion.copy(baseQuats[shinLBone.name]);
        }
      }

      if (shinRBone && baseQuats[shinRBone.name]) {
        if (sitBlend > 0) {
          const kneeBend = 1.35 - uncrossBlend * 0.75;
          const kneeInward = -0.20 * (1.0 - uncrossBlend);
          eTemp.set(kneeBend, kneeInward, 0.25 * (1.0 - uncrossBlend));
          qTempA.setFromEuler(eTemp);
          shinRBone.quaternion.copy(baseQuats[shinRBone.name]).slerp(qTempA, sitBlend * (1.0 - standBlend));
        } else if (landBlend > 0) {
          shinRBone.quaternion.copy(baseQuats[shinRBone.name]);
          shinRBone.rotation.x -= landBlend * 0.14;
        } else {
          shinRBone.quaternion.copy(baseQuats[shinRBone.name]);
        }
      }

      // 3. Feet: Cross naturally in tailor sitting pose, uncross forward, contact floor firmly when standing
      if (footLBone && basePositions[footLBone.name] && baseQuats[footLBone.name]) {
        if (sitBlend > 0) {
          const sitPos = new THREE.Vector3(-0.065, 0.082, 0.185);
          const uncrossPos = new THREE.Vector3(-0.11, 0.04, 0.28);
          vTemp.lerpVectors(sitPos, uncrossPos, uncrossBlend);
          footLBone.position.lerpVectors(basePositions[footLBone.name], vTemp, sitBlend * (1.0 - standBlend));

          eTemp.set(-1.15 + uncrossBlend * 0.60, 0.35 * (1.0 - uncrossBlend), 2.75 * (1.0 - uncrossBlend * 0.50));
          qTempA.setFromEuler(eTemp);
          footLBone.quaternion.copy(baseQuats[footLBone.name]).slerp(qTempA, sitBlend * (1.0 - standBlend));
        } else {
          footLBone.position.copy(basePositions[footLBone.name]);
          footLBone.quaternion.copy(baseQuats[footLBone.name]);
        }
      }

      if (footRBone && basePositions[footRBone.name] && baseQuats[footRBone.name]) {
        if (sitBlend > 0) {
          const sitPos = new THREE.Vector3(0.065, 0.095, 0.205);
          const uncrossPos = new THREE.Vector3(0.11, 0.04, 0.28);
          vTemp.lerpVectors(sitPos, uncrossPos, uncrossBlend);
          footRBone.position.lerpVectors(basePositions[footRBone.name], vTemp, sitBlend * (1.0 - standBlend));

          eTemp.set(-1.15 + uncrossBlend * 0.60, -0.35 * (1.0 - uncrossBlend), -2.75 * (1.0 - uncrossBlend * 0.50));
          qTempA.setFromEuler(eTemp);
          footRBone.quaternion.copy(baseQuats[footRBone.name]).slerp(qTempA, sitBlend * (1.0 - standBlend));
        } else {
          footRBone.position.copy(basePositions[footRBone.name]);
          footRBone.quaternion.copy(baseQuats[footRBone.name]);
        }
      }

      // 4. Arms & Hands: Exact match to Section 03 (JourneyMascot3D.jsx)
      // Both arms and hands always remain cleanly and naturally visible along the sides across all states,
      // including idle, standing, and jumping (never rotates backward or clips into the vest).
      if (upperArmLBone) upperArmLBone.quaternion.copy(REST_ARM_L_QUAT);
      if (upperArmRBone) upperArmRBone.quaternion.copy(REST_ARM_R_QUAT);
      if (forearmLBone) forearmLBone.quaternion.copy(REST_FOREARM_L_QUAT);
      if (forearmRBone) forearmRBone.quaternion.copy(REST_FOREARM_R_QUAT);

      // 5. Chest & Spine: Upright in tailor sit, leans forward in curious exploration
      if (chestBone && baseQuats[chestBone.name]) {
        if (exploreBlend > 0) {
          eTemp.set(0.12 * exploreBlend, 0.06 * exploreBlend + mouse.x * 0.10, 0);
          qTempA.setFromEuler(eTemp);
          chestBone.quaternion.copy(baseQuats[chestBone.name]).slerp(qTempA, exploreBlend);
        } else if (sitBlend > 0) {
          eTemp.set(0.06, 0.04, 0);
          qTempA.setFromEuler(eTemp);
          chestBone.quaternion.copy(baseQuats[chestBone.name]).slerp(qTempA, sitBlend * (1.0 - standBlend));
        } else if (jumpBlend > 0) {
          eTemp.set(-0.08 * jumpBlend, 0, 0);
          qTempA.setFromEuler(eTemp);
          chestBone.quaternion.copy(baseQuats[chestBone.name]).slerp(qTempA, jumpBlend);
        } else {
          chestBone.quaternion.copy(baseQuats[chestBone.name]);
        }
      }

      // 6. Head Bone: Turns and tilts in real-time tracking green balls as they travel down
      if (headBone && baseQuats[headBone.name]) {
        const headYaw = ballHeadYaw + (exploreBlend > 0 ? 0.08 : 0) + mouse.x * 0.12;
        const headPitch = ballHeadPitch + (exploreBlend > 0 ? -0.06 : 0) + mouse.y * 0.08;
        const headRoll = (exploreBlend > 0 ? -0.04 * exploreBlend : 0);

        eTemp.set(headPitch, headYaw, headRoll);
        qTempA.setFromEuler(eTemp);
        headBone.quaternion.copy(baseQuats[headBone.name]).slerp(qTempA, 0.85);
      }

      // Natural Live Blinking
      blinkState.timer += delta;
      let currentBlinkWeight = 0;

      if (!blinkState.isBlinking) {
        if (blinkState.timer >= blinkState.nextBlinkTime) {
          blinkState.isBlinking = true;
          blinkState.blinkProgress = 0;
          blinkState.blinkDuration = 0.14 + Math.random() * 0.04;
          blinkState.isDoubleBlink = Math.random() < 0.20;
        }
      } else {
        blinkState.blinkProgress += delta / blinkState.blinkDuration;

        if (blinkState.blinkProgress <= 0.45) {
          currentBlinkWeight = Math.sin((blinkState.blinkProgress / 0.45) * (Math.PI / 2));
        } else if (blinkState.blinkProgress <= 1.0) {
          currentBlinkWeight = Math.cos(((blinkState.blinkProgress - 0.45) / 0.55) * (Math.PI / 2));
        } else {
          currentBlinkWeight = 0;
          if (blinkState.isDoubleBlink && !blinkState.doubleBlinkPending) {
            blinkState.doubleBlinkPending = true;
            blinkState.blinkProgress = 0;
            blinkState.blinkDuration = 0.12;
          } else {
            blinkState.isBlinking = false;
            blinkState.isDoubleBlink = false;
            blinkState.doubleBlinkPending = false;
            blinkState.timer = 0;
            blinkState.nextBlinkTime = 2.4 + Math.random() * 2.8;
          }
        }
      }
      currentBlinkWeight = Math.max(0, Math.min(1.0, currentBlinkWeight));

      // Smooth facial expression morph interpolation (eyes lead motion)
      exprState.currentEyeRight += (targetEyeRight - exprState.currentEyeRight) * 0.16;
      exprState.currentEyeUp += (targetEyeUp - exprState.currentEyeUp) * 0.16;
      exprState.currentEyesWide += (targetEyesWide - exprState.currentEyesWide) * 0.12;
      exprState.currentBrowsRaised += (targetBrowsRaised - exprState.currentBrowsRaised) * 0.12;
      exprState.currentSmile += (targetSmile - exprState.currentSmile) * 0.12;
      exprState.currentEarFollow += (targetEarFollow - exprState.currentEarFollow) * 0.12;

      // Apply morph targets across all meshes (eyes, eyebrows, smile, ears)
      for (const mesh of morphMeshes) {
        if (!mesh.morphTargetDictionary || !mesh.morphTargetInfluences) continue;
        const dict = mesh.morphTargetDictionary;
        const infl = mesh.morphTargetInfluences;

        if (dict['Blink'] !== undefined) infl[dict['Blink']] = currentBlinkWeight;
        if (dict['Look_Right'] !== undefined) infl[dict['Look_Right']] = THREE.MathUtils.clamp(exprState.currentEyeRight, 0, 1);
        if (dict['Look_Up'] !== undefined) infl[dict['Look_Up']] = THREE.MathUtils.clamp(exprState.currentEyeUp, 0, 1);
        if (dict['Eyes_Wide'] !== undefined) infl[dict['Eyes_Wide']] = THREE.MathUtils.clamp(exprState.currentEyesWide, 0, 1);
        if (dict['Brows_Raised'] !== undefined) infl[dict['Brows_Raised']] = THREE.MathUtils.clamp(exprState.currentBrowsRaised, 0, 1);
        if (dict['Smile_Open'] !== undefined) infl[dict['Smile_Open']] = THREE.MathUtils.clamp(exprState.currentSmile, 0, 1);
        if (dict['Ear_Follow'] !== undefined) infl[dict['Ear_Follow']] = THREE.MathUtils.clamp(exprState.currentEarFollow, 0, 1);
      }

      renderer.render(scene, camera);
    };

    return () => {
      isDisposed = true;
      stopLoop();
      window.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('click', handleClick);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();

      if (mixer) {
        mixer.stopAllAction();
        mixer.uncacheRoot(mascotModel);
      }

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }

      if (envTexture) envTexture.dispose();
    };
  }, [targetPosRef]);

  return (
    <div
      ref={containerRef}
      className="transit-mascot-3d-inner"
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        pointerEvents: 'auto',
      }}
      aria-label="Interactive 3D mascot in Transit Section"
    />
  );
}

export default memo(TransitMascot3D);
