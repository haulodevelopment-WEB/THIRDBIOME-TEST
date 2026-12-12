import { useEffect, useRef, memo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadColonMascotModel, notifyModelRendered } from '../utils/mascotModelLoader.js';
import { createMascotTextureLoader } from '../utils/applyHeroMascotColors.js';
import { AnimationTimer } from '../utils/animationTimer.js';
import { bindWebGLContextRecovery, bindZoomAwareDpr, getEffectiveDpr, isMobileViewport } from '../utils/perfConfig.js';

// Action sequence states for Section 05:
// CONFIDENT WALK → ENERGETIC WALKING JUMP → CUSHIONED LANDING → CELL DISCOVERY → POINT AT CELLS → MICROSCOPIC INSPECTION → ENERGY DISCOVERY → PROUD THUMBS-UP → FINAL RELAXED IDLE
const PHASES = {
  WALK_IN: 0,               // ACTION 01: Confident forward walking strides with natural arm swing
  WALKING_JUMP: 1,          // ACTION 02: Dynamic walking jump leap! Both feet leave ground in mid-stride
  LAND_SETTLE: 2,           // ACTION 03: Cushioned springy landing into position
  CELL_DISCOVERY: 3,        // ACTION 04: Notices magnified cells, points towards cells
  MICROSCOPIC_INSPECT: 4,   // ACTION 05: Leans in, loupe inspection gesture near eyes
  ENERGY_DISCOVERY: 5,      // ACTION 06: Follows particles, eureka smile & excited gesture
  PROUD_THUMBS_UP: 6,       // ACTION 07: Thumbs-up celebration & joyful bounce
  FINAL_RELAXED_IDLE: 7,    // Standing idle breathing, blinking, interactive eye tracking
};

const PHASE_DURATIONS = {
  [PHASES.WALK_IN]: 1.15,
  [PHASES.WALKING_JUMP]: 0.85,
  [PHASES.LAND_SETTLE]: 0.45,
  [PHASES.CELL_DISCOVERY]: 1.60,
  [PHASES.MICROSCOPIC_INSPECT]: 1.80,
  [PHASES.ENERGY_DISCOVERY]: 1.70,
  [PHASES.PROUD_THUMBS_UP]: 1.60,
};

// Exact resting quaternions for clean, forward-facing natural posture (matches Hero & Journey mascot)
const REST_ARM_L_QUAT = new THREE.Quaternion(0.8693197, 0.2560808, 0.4054994, -0.1194494);
const REST_ARM_R_QUAT = new THREE.Quaternion(0.8693197, -0.2560808, -0.4054994, -0.1194494);
const REST_FOREARM_L_QUAT = new THREE.Quaternion(-0.021485, 0.0071108, 0.017792, 0.9995728);
const REST_FOREARM_R_QUAT = new THREE.Quaternion(-0.021485, -0.0071108, -0.017792, 0.9995728);

// Front-facing natural arm poses (both arms and hands always clearly in FRONT of torso)
const FRONT_ARM_L_BASE = REST_ARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35, -0.10, -0.20, 'XYZ'))
);
const FRONT_FOREARM_L_BASE = REST_FOREARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.45, 0.0, -0.15, 'XYZ'))
);
const FRONT_ARM_R_BASE = REST_ARM_R_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35, 0.10, 0.20, 'XYZ'))
);
const FRONT_FOREARM_R_BASE = REST_FOREARM_R_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.45, 0.0, 0.15, 'XYZ'))
);

// Action poses - all oriented cleanly to the FRONT SIDE
const POINT_ARM_L = REST_ARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.85, -0.30, -0.50, 'XYZ'))
);
const POINT_FOREARM_L = REST_FOREARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.50, -0.10, -0.20, 'XYZ'))
);

const INSPECT_ARM_L = REST_ARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.10, -0.25, -0.45, 'XYZ'))
);
const INSPECT_FOREARM_L = REST_FOREARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.15, -0.10, -0.25, 'XYZ'))
);

const ENERGY_ARM_L = REST_ARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.90, -0.20, -0.40, 'XYZ'))
);
const ENERGY_FOREARM_L = REST_FOREARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.65, -0.10, -0.20, 'XYZ'))
);

const THUMBS_ARM_L = REST_ARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.70, -0.15, -0.25, 'XYZ'))
);
const THUMBS_FOREARM_L = REST_FOREARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.35, -0.10, -0.20, 'XYZ'))
);

const JUMP_ARM_L = REST_ARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.80, -0.20, -0.50, 'XYZ'))
);
const JUMP_FOREARM_L = REST_FOREARM_L_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.45, -0.10, -0.20, 'XYZ'))
);

const JUMP_ARM_R = REST_ARM_R_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.80, 0.20, 0.50, 'XYZ'))
);
const JUMP_FOREARM_R = REST_FOREARM_R_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.45, 0.10, 0.20, 'XYZ'))
);

const HIP_ARM_R = REST_ARM_R_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.40, 0.15, 0.25, 'XYZ'))
);
const HIP_FOREARM_R = REST_FOREARM_R_QUAT.clone().multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.55, 0.05, 0.15, 'XYZ'))
);

/**
 * Creates clean mirrored walk clip from Hero_Intro:
 * - Alternating leg steps with natural arm swing
 * - Clamped at t <= 1.3s so the character takes two confident steps forward
 * - Settles into comfortable standing pose facing the colon system
 */
function createMirroredWalkClip(introClip) {
  if (!introClip) return null;

  const mirroredTracks = [];
  const WALK_END_TIME = 1.30;

  for (const track of introClip.tracks) {
    const dotIdx = track.name.lastIndexOf('.');
    if (dotIdx === -1) continue;

    const nodeName = track.name.slice(0, dotIdx);
    const prop = track.name.slice(dotIdx + 1);

    if (prop === 'morphTargetInfluences') continue;

    let partnerNodeName = nodeName;
    if (nodeName.endsWith('.L')) {
      partnerNodeName = nodeName.slice(0, -2) + '.R';
    } else if (nodeName.endsWith('.R')) {
      partnerNodeName = nodeName.slice(0, -2) + '.L';
    } else if (nodeName.endsWith('L') && !nodeName.endsWith('Shell')) {
      partnerNodeName = nodeName.slice(0, -1) + 'R';
    } else if (nodeName.endsWith('R')) {
      partnerNodeName = nodeName.slice(0, -1) + 'L';
    }

    const partnerTrackName = `${partnerNodeName}.${prop}`;
    const origTimes = track.times;
    const origValues = track.values;
    const stride = Math.round(origValues.length / origTimes.length);

    const filteredTimes = [];
    const filteredValues = [];

    for (let i = 0; i < origTimes.length; i++) {
      const t = origTimes[i];
      if (t <= WALK_END_TIME) {
        filteredTimes.push(t);
        const idx = i * stride;
        if (prop === 'position') {
          filteredValues.push(-origValues[idx]);
          filteredValues.push(origValues[idx + 1]);
          filteredValues.push(origValues[idx + 2]);
        } else if (prop === 'quaternion') {
          filteredValues.push(origValues[idx]);
          filteredValues.push(-origValues[idx + 1]);
          filteredValues.push(-origValues[idx + 2]);
          filteredValues.push(origValues[idx + 3]);
        } else {
          for (let s = 0; s < stride; s++) {
            filteredValues.push(origValues[idx + s]);
          }
        }
      }
    }

    if (filteredTimes.length > 0) {
      const clonedTrack = new track.constructor(
        partnerTrackName,
        filteredTimes,
        filteredValues
      );
      mirroredTracks.push(clonedTrack);
    }
  }

  return new THREE.AnimationClip('Colon_Scientist_Walk', WALK_END_TIME, mirroredTracks);
}

function ColonMascot3D({ targetPosRef, staticFacingLeft = false }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer = null;
    let scene = null;
    let camera = null;
    let mixer = null;
    let walkAction = null;
    let idleAction = null;
    let morphMeshes = [];
    let animationFrameId = null;
    let isDisposed = false;
    let mascotModel = null;
    let mascotPivot = null;

    // Bone References (All 13 GLB Skeleton Bones)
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
      currentEyeRight: 0.94,
      currentEyeUp: 0.80,
      currentEyesWide: 0.25,
      currentBrowsRaised: 0.28,
      currentSmile: 0.35,
      currentEarFollow: 0.0,
    };

    // Sequence state machine
    let currentPhase = staticFacingLeft ? PHASES.FINAL_RELAXED_IDLE : PHASES.WALK_IN;
    let phaseTimer = 0;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Scene setup
    scene = new THREE.Scene();

    // 2. Camera setup matching ThreeJS studio specifications (FOV 32 deg)
    const width = container.clientWidth || 190;
    const height = container.clientHeight || 202;
    camera = new THREE.PerspectiveCamera(32, Math.max(width / Math.max(height, 1), 0.1), 0.01, 100);

    // 3. Renderer setup
    try {
      const isMobile = isMobileViewport();
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(getEffectiveDpr(isMobile));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
      renderer.domElement.setAttribute('aria-label', 'Colon Scientist Tabby 3D mascot');
      renderer.domElement.style.cursor = 'pointer';
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('[ColonMascot3D] WebGL not supported or failed:', err);
      return;
    }

    // 4. Studio Environment & Lighting
    let envTexture = null;
    const buildEnvironment = () => {
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const studio = new RoomEnvironment();
        const nextEnv = pmrem.fromScene(studio, 0.04).texture;
        studio.dispose();
        pmrem.dispose();
        if (envTexture) envTexture.dispose();
        envTexture = nextEnv;
        scene.environment = envTexture;
        scene.environmentIntensity = 0.85;
      } catch (err) {
        console.warn('[ColonMascot3D] RoomEnvironment setup failed:', err);
      }
    };
    buildEnvironment();
    const unbindContextRecovery = bindWebGLContextRecovery(renderer, scene, buildEnvironment, () => {
      if (mascotModel && camera) renderer.render(scene, camera);
    });

    const keyLight = new THREE.DirectionalLight(0xfff5fa, 1.8);
    keyLight.position.set(-3, 5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf0eaff, 0.75);
    fillLight.position.set(4, 2, 2);
    scene.add(fillLight);

    // 5. Load GLB Model & Texture Maps
    const mascotColors = createMascotTextureLoader();

    function updateCameraFraming() {
      if (!container || !camera || !renderer) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const aspect = Math.max(w / h, 0.1);
      camera.aspect = aspect;

      const vfov = THREE.MathUtils.degToRad(camera.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
      // Framing ensures the entire character, full sneakers, soles, and ground clearance are 100% visible with zero clipping
      const isMobile = w <= 620;
      const framingFactor = isMobile ? 0.80 : 0.68;
      const viewDistance = (modelRadius / Math.sin(Math.min(vfov, hfov) / 2)) * framingFactor;

      const H_half = viewDistance * Math.tan(vfov / 2);
      const yOffset = Math.max(0, H_half - modelSize.y * 0.5 - 0.20);
      const lookTarget = modelCenter.clone().add(new THREE.Vector3(0, yOffset, 0));

      camera.position.copy(lookTarget).add(
        new THREE.Vector3(0, 0.02, 1).normalize().multiplyScalar(viewDistance)
      );
      camera.near = Math.max(modelRadius / 100, 0.001);
      camera.far = viewDistance + modelRadius * 30;
      camera.lookAt(lookTarget);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    function tryLoad() {
      loadColonMascotModel()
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

            if (child.morphTargetDictionary && child.morphTargetInfluences) {
              morphMeshes.push(child);
            }
          });

          mascotColors.applyToModel(mascotModel);

          // Animation setup: Hero_Intro / In Transit walk clip + Idle breathing clip
          mixer = new THREE.AnimationMixer(mascotModel);
          const rawIntroClip = gltf.animations.find((c) => c.name === 'In Transit' || c.name === 'Hero_Intro') || gltf.animations[0];
          const rawIdleClip = gltf.animations.find((c) => c.name === 'Idle' || c.name === 'Hero_Idle') || gltf.animations[1];
          const walkClip = createMirroredWalkClip(rawIntroClip);

          walkAction = walkClip ? mixer.clipAction(walkClip) : null;
          if (walkAction && !staticFacingLeft) {
            walkAction.setLoop(THREE.LoopOnce, 1);
            walkAction.clampWhenFinished = true;
            if (!prefersReducedMotion) walkAction.play();
          }

          if (rawIdleClip) {
            const cleanIdleTracks = rawIdleClip.tracks.filter(
              (t) => !t.name.includes('morphTarget') && !t.name.endsWith('.weights')
            );
            const cleanIdleClip = new THREE.AnimationClip('Colon_Idle', rawIdleClip.duration, cleanIdleTracks);
            idleAction = mixer.clipAction(cleanIdleClip);
            idleAction.setLoop(THREE.LoopRepeat, Infinity);
            idleAction.timeScale = 1.0;
          }

          const bounds = new THREE.Box3();
          const temporary = new THREE.Box3();

          if (walkAction && !staticFacingLeft) {
            const duration = walkClip.duration || 1.4;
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
            if (staticFacingLeft && idleAction) {
              if (walkAction) walkAction.stop();
              idleAction.reset();
              idleAction.play();
              mixer.setTime(0);
              mascotModel.updateMatrixWorld(true);
            }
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

          renderer.compile(scene, camera);
          if (!document.hidden) renderer.render(scene, camera);

          notifyModelRendered('colon');

          // If container is already in viewport upon model load, immediately start walking jump entrance (unless static)
          const rect = container.getBoundingClientRect();
          if (staticFacingLeft) {
            currentPhase = PHASES.FINAL_RELAXED_IDLE;
            phaseTimer = 0;
            if (idleAction) {
              idleAction.reset();
              idleAction.play();
            }
          } else if (rect.bottom > 0 && rect.top < window.innerHeight) {
            currentPhase = PHASES.WALK_IN;
            phaseTimer = 0;
            if (walkAction && !staticFacingLeft) {
              walkAction.reset();
              walkAction.play();
            }
            startLoop();
          }
        })
        .catch((err) => {
          console.error('[ColonMascot3D] Failed to load shared mascot model:', err);
          notifyModelRendered('colon');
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

    // Click or event to replay the complete walking jump & scientist sequence
    const replayMascot = () => {
      if (staticFacingLeft) {
        currentPhase = PHASES.FINAL_RELAXED_IDLE;
        phaseTimer = 0;
        startLoop();
        return;
      }
      if (!prefersReducedMotion) {
        currentPhase = PHASES.WALK_IN;
        phaseTimer = 0;
        if (idleAction) idleAction.stop();
        if (walkAction) {
          walkAction.reset();
          walkAction.play();
        }
        startLoop();
      }
    };
    window.addEventListener('replay-colon-mascot', replayMascot);

    // 7. Handle Resizing
    const handleResize = () => {
      updateCameraFraming();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    const unbindZoomDpr = bindZoomAwareDpr(renderer, container, isMobileViewport(), updateCameraFraming);

    // 8. Visibility Optimization: 0% CPU/GPU overhead when scrolled out of view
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
          if (entry.isIntersecting) {
            // Restart sequence when scrolled into view
            currentPhase = PHASES.WALK_IN;
            phaseTimer = 0;
            if (idleAction) idleAction.stop();
            if (walkAction && !staticFacingLeft) {
              walkAction.reset();
              walkAction.play();
            }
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

    const smoothStep = (x) => {
      const t = Math.max(0, Math.min(1, x));
      return t * t * (3 - 2 * t);
    };

    // 9. Coordinated Scientist Animation Render Loop:
    // CONFIDENT WALK → CELL DISCOVERY → POINT AT CELLS → MICROSCOPIC INSPECTION → ENERGY DISCOVERY → HAPPY THUMBS-UP → FINAL POSE
    let visitorLookBlend = 0;
    const animate = () => {
      if (!isRunning || isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);

      // Action blend amounts [0, 1]
      let walkStepBlend = 0;
      let jumpAirLift = 0;
      let jumpLand = 0;
      let forwardProgress = 1.0;
      let verticalOffset = 0;
      let pointCellsBlend = 0;
      let inspectBlend = 0;
      let energyBlend = 0;
      let thumbsUpBlend = 0;
      let bounceBlend = 0;

      // Facial and gaze targets - Looking Right and Up towards the colon & magnified cells
      let targetEyeRight = 0.94;
      let targetEyeUp = 0.80;
      let targetEyesWide = 0.25;
      let targetBrowsRaised = 0.28;
      let targetSmile = 0.35;
      let targetEarFollow = 0;

      if (!prefersReducedMotion) {
        phaseTimer += delta;

        switch (currentPhase) {
          // ACTION 01 – CONFIDENT WALK IN
          // Takes energetic, grounded walking steps forward with arm swing, advancing into the scene.
          case PHASES.WALK_IN: {
            const dur = PHASE_DURATIONS[PHASES.WALK_IN];
            const p = Math.min(phaseTimer / dur, 1.0);
            walkStepBlend = p;

            if (mixer) {
              mixer.update(delta * (1.30 / dur));
            }

            // Looking right and up towards the colon system
            targetEyeRight = 0.90 + 0.04 * p;
            targetEyeUp = 0.76 + 0.04 * p;
            targetEyesWide = 0.25;
            targetBrowsRaised = 0.28;
            targetSmile = 0.35 + 0.15 * p;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.WALKING_JUMP;
              phaseTimer = 0;
              if (walkAction) walkAction.stop();
            }
            break;
          }

          // ACTION 02 – ENERGETIC WALKING JUMP
          // Character launches mid-stride into a joyful, airborne walking jump leap!
          // Both feet clearly lift high off the floor into a parabolic arc, arms swing up, knees tuck.
          case PHASES.WALKING_JUMP: {
            const dur = PHASE_DURATIONS[PHASES.WALKING_JUMP];
            const p = Math.min(phaseTimer / dur, 1.0);

            // Parabolic airborne jump arc
            jumpAirLift = Math.sin(p * Math.PI);
            verticalOffset = jumpAirLift * 0.32; // Generous leap height
            jumpLand = 0;

            const leapForward = smoothStep(p);
            forwardProgress = 0.55 + leapForward * 0.40;

            // Excited, joyful facial expression during jump
            targetEyeRight = 0.94;
            targetEyeUp = 0.82;
            targetEyesWide = 0.88;
            targetBrowsRaised = 0.85;
            targetSmile = 0.98;
            targetEarFollow = jumpAirLift * 0.65;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.LAND_SETTLE;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 03 – CUSHIONED LANDING & SPRINGY SETTLE
          case PHASES.LAND_SETTLE: {
            const dur = PHASE_DURATIONS[PHASES.LAND_SETTLE];
            const p = Math.min(phaseTimer / dur, 1.0);

            const bounce = -0.045 * Math.exp(-4.5 * p) * Math.sin(p * Math.PI * 1.5);
            verticalOffset = bounce;
            jumpAirLift = 0;
            jumpLand = Math.max(0, -bounce * 16.0);
            forwardProgress = 0.95 + p * 0.05;

            targetEyeRight = staticFacingLeft ? 0.14 : 0.94;
            targetEyeUp = staticFacingLeft ? 0.52 : 0.80;
            targetEyesWide = 0.50 * (1.0 - p);
            targetBrowsRaised = 0.50 * (1.0 - p * 0.5);
            targetSmile = 0.75 - 0.25 * p;
            targetEarFollow = jumpLand * 0.40;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.CELL_DISCOVERY;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 02 – CELL DISCOVERY
          // Notices circular magnified cell illustration. Turns head and eyes towards the cells (+X, +Y).
          // Raises one hand and points towards the cells. Shows a curious expression.
          case PHASES.CELL_DISCOVERY: {
            const dur = PHASE_DURATIONS[PHASES.CELL_DISCOVERY];
            const p = Math.min(phaseTimer / dur, 1.0);
            const easeP = smoothStep(Math.min(p * 1.5, 1.0));
            pointCellsBlend = easeP;

            targetEyeRight = 0.96;
            targetEyeUp = 0.84;
            targetEyesWide = 0.60;
            targetBrowsRaised = 0.68;
            targetSmile = 0.48;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.MICROSCOPIC_INSPECT;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 03 – MICROSCOPIC INSPECTION
          // Leans upper body forward slightly. Brings hand near its eyes as if carefully examining something tiny with a loupe.
          // Tilts head, widens eyes, raises eyebrows. Maintains focus on magnified cell illustration.
          case PHASES.MICROSCOPIC_INSPECT: {
            const dur = PHASE_DURATIONS[PHASES.MICROSCOPIC_INSPECT];
            const p = Math.min(phaseTimer / dur, 1.0);
            const easeP = smoothStep(Math.min(p * 1.5, 1.0));
            inspectBlend = easeP;
            pointCellsBlend = 1.0 - easeP; // Smooth transition from pointing into microscopic inspection loupe gesture

            targetEyeRight = 0.96;
            targetEyeUp = 0.86;
            targetEyesWide = 0.86;
            targetBrowsRaised = 0.88;
            targetSmile = 0.40;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.ENERGY_DISCOVERY;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 04 – ENERGY DISCOVERY
          // Green particles become brighter as they approach cell illustration. Character follows particle movement with eyes.
          // Turns head smoothly towards the particles. Shows impressed & surprised expression ("Eureka!"). Makes small excited hand gesture.
          case PHASES.ENERGY_DISCOVERY: {
            const dur = PHASE_DURATIONS[PHASES.ENERGY_DISCOVERY];
            const p = Math.min(phaseTimer / dur, 1.0);
            const easeP = smoothStep(Math.min(p * 1.6, 1.0));
            energyBlend = easeP;
            inspectBlend = Math.max(0, 1.0 - p * 2.0);

            // Dynamically sweep gaze following particle energy entering the cells
            const energySweep = Math.sin(p * Math.PI) * 0.05;
            targetEyeRight = 0.94 + energySweep;
            targetEyeUp = 0.84 - p * 0.06;
            targetEyesWide = 0.92;
            targetBrowsRaised = 0.94;
            targetSmile = 0.88; // Amazed scientist "Eureka!" open smile
            targetEarFollow = 0.45;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.PROUD_THUMBS_UP;
              phaseTimer = 0;
            }
            break;
          }

          // ACTION 05 – PROUD REACTION
          // Character straightens body, gives a natural thumbs-up gesture with hand,
          // smiles happily, performs small joyful celebratory bounce, returns to relaxed standing pose.
          case PHASES.PROUD_THUMBS_UP: {
            const dur = PHASE_DURATIONS[PHASES.PROUD_THUMBS_UP];
            const p = Math.min(phaseTimer / dur, 1.0);
            energyBlend = 0;
            inspectBlend = 0;

            // Thumbs-up raises in first half and transitions smoothly to relaxed
            if (p <= 0.65) {
              thumbsUpBlend = smoothStep(p / 0.35);
            } else {
              thumbsUpBlend = Math.max(0, 1.0 - (p - 0.65) / 0.35);
            }

            // Small joyful celebratory bounce during peak proud moment (p between 0.3 and 0.7)
            if (p >= 0.25 && p <= 0.75) {
              const bounceP = (p - 0.25) / 0.50;
              bounceBlend = Math.sin(bounceP * Math.PI);
            }

            targetEyeRight = 0.90;
            targetEyeUp = 0.76;
            targetEyesWide = 0.50 * (1.0 - p);
            targetBrowsRaised = 0.65 * (1.0 - p * 0.5);
            targetSmile = 0.92;
            targetEarFollow = bounceBlend * 0.50;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.FINAL_RELAXED_IDLE;
              phaseTimer = 0;
            }
            break;
          }

          // FINAL RELAXED STANDING POSE
          case PHASES.FINAL_RELAXED_IDLE:
          default: {
            jumpAirLift = 0;
            jumpLand = 0;
            forwardProgress = 1.0;
            verticalOffset = 0;
            pointCellsBlend = 0;
            inspectBlend = 0;
            energyBlend = 0;
            thumbsUpBlend = 0;
            bounceBlend = 0;

            targetEyeRight = staticFacingLeft ? 0.14 : 0.94;
            targetEyeUp = staticFacingLeft ? 0.52 : 0.80;
            targetEyesWide = 0.22;
            targetBrowsRaised = 0.25;
            targetSmile = 0.40;
            targetEarFollow = 0;

            if (idleAction && !idleAction.isRunning()) {
              if (walkAction) walkAction.crossFadeTo(idleAction, 0.4, true);
              idleAction.play();
            }

            if (mixer) {
              mixer.update(delta * 1.0);
            }
            break;
          }
        }
      }

      // Smooth interactive mouse parallax
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      const targetVisitorLook = !staticFacingLeft && targetPosRef?.current?.lookAtVisitor ? 1 : 0;
      visitorLookBlend += (targetVisitorLook - visitorLookBlend) * Math.min(1, delta * 4.5);
      if (visitorLookBlend > 0.001) {
        targetEyeRight = THREE.MathUtils.lerp(targetEyeRight, 0.50 + mouse.x * 0.08, visitorLookBlend);
        targetEyeUp = THREE.MathUtils.lerp(targetEyeUp, 0.34 - mouse.y * 0.10, visitorLookBlend);
        targetEyesWide = THREE.MathUtils.lerp(targetEyesWide, 0.50, visitorLookBlend);
        targetBrowsRaised = THREE.MathUtils.lerp(targetBrowsRaised, 0.46, visitorLookBlend);
        targetSmile = THREE.MathUtils.lerp(targetSmile, 0.78, visitorLookBlend);
      }

      // Pivot position and orientation: walking in followed by energetic walking jump & joyful bounce in Action 07
      if (mascotPivot) {
        let pivotZ = modelCenter.z;
        let pivotX = modelCenter.x;
        let pivotY = modelCenter.y;

        if (currentPhase === PHASES.WALK_IN) {
          // Walk forward in from left: moves from 0 to 55% of entrance distance
          const walkProg = smoothStep(walkStepBlend) * 0.55;
          pivotZ += -0.15 * (1.0 - walkProg);
          pivotX += -0.12 * (1.0 - walkProg);
          pivotY = modelCenter.y;
        } else if (currentPhase === PHASES.WALKING_JUMP || currentPhase === PHASES.LAND_SETTLE) {
          // Dynamic walking leap traveling forward while in mid-air
          pivotZ += -0.15 * (1.0 - forwardProgress);
          pivotX += -0.12 * (1.0 - forwardProgress);
          pivotY += verticalOffset;
        } else {
          // Action 07 joyful small bounce
          if (bounceBlend > 0) {
            pivotY += bounceBlend * 0.12;
          }
        }

        mascotPivot.position.set(pivotX, pivotY, pivotZ);

        // Group orientation facing naturally towards the colon on the right (or 10 o'clock left in Section 07)
        let bodyTurnYaw = staticFacingLeft ? -1.95 : 0.50;
        if (currentPhase === PHASES.WALK_IN) {
          bodyTurnYaw = 0.15 + walkStepBlend * 0.10;
        } else if (currentPhase === PHASES.WALKING_JUMP || currentPhase === PHASES.LAND_SETTLE) {
          bodyTurnYaw = 0.25 + forwardProgress * 0.25;
        }
        const inspectYaw = inspectBlend * 0.08;
        const watchBodyYaw = bodyTurnYaw + inspectYaw;
        const finalBodyYaw = staticFacingLeft
          ? watchBodyYaw
          : THREE.MathUtils.lerp(watchBodyYaw, -0.72, visitorLookBlend);
        mascotPivot.rotation.y = finalBodyYaw + mouse.x * 0.22;
        mascotPivot.rotation.x = mouse.y * 0.10;
      }

      // PROCEDURAL SKELETON KINEMATICS FOR THE 5 ACTIONS:

      // 1. Pelvis Bone: Natural weight transfer and grounded posture
      if (pelvisBone && basePositions[pelvisBone.name]) {
        const baseP = basePositions[pelvisBone.name];
        if (inspectBlend > 0) {
          // Subtle forward weight transfer when leaning in to inspect cells
          pelvisBone.position.z = baseP.z + inspectBlend * 0.035;
        } else {
          pelvisBone.position.z = baseP.z;
        }
      }

      // 2. Chest & Spine: Leaning in for microscopic inspection, straightening proudly
      if (chestBone && baseQuats[chestBone.name]) {
        if (inspectBlend > 0) {
          // Action 03: Leans upper body forward towards the cell illustration
          eTemp.set(0.16 * inspectBlend, 0.08 * inspectBlend, 0);
          qTempA.setFromEuler(eTemp);
          chestBone.quaternion.copy(baseQuats[chestBone.name]).slerp(qTempA, inspectBlend);
        } else if (thumbsUpBlend > 0) {
          // Action 05: Straightens body with proud chest posture
          eTemp.set(-0.06 * thumbsUpBlend, 0.04 * thumbsUpBlend, 0);
          qTempA.setFromEuler(eTemp);
          chestBone.quaternion.copy(baseQuats[chestBone.name]).slerp(qTempA, thumbsUpBlend);
        } else if (pointCellsBlend > 0) {
          eTemp.set(0.04 * pointCellsBlend, 0.08 * pointCellsBlend, 0);
          qTempA.setFromEuler(eTemp);
          chestBone.quaternion.copy(baseQuats[chestBone.name]).slerp(qTempA, pointCellsBlend);
        }
      }

      // 3. Head Bone: Head turns towards cells & tilts UP towards magnified cells & particles in harmony with body
      if (headBone && baseQuats[headBone.name]) {
        let headYaw = 0.10 + mouse.x * 0.16;
        let headPitch = -0.16 + mouse.y * 0.12;
        let headRoll = 0;

        if (pointCellsBlend > 0) {
          // Action 02: Head turns and looks up at magnified cells
          headYaw += pointCellsBlend * 0.14;
          headPitch -= pointCellsBlend * 0.08;
        }

        if (inspectBlend > 0) {
          // Action 03: Inquisitive scientist head tilt examining microscopic details
          headYaw += inspectBlend * 0.16;
          headPitch -= inspectBlend * 0.06;
          headRoll -= inspectBlend * 0.15; // Inquisitive tilt
        }

        if (energyBlend > 0) {
          // Action 04: Head follows green particle energy flow
          headYaw += energyBlend * 0.12;
          headPitch -= energyBlend * 0.06;
        }

        if (thumbsUpBlend > 0) {
          headPitch -= thumbsUpBlend * 0.06; // Proud chin up
        }

        if (visitorLookBlend > 0.001) {
          headYaw = THREE.MathUtils.lerp(headYaw, -0.06 + mouse.x * 0.16, visitorLookBlend);
          headPitch = THREE.MathUtils.lerp(headPitch, -0.04 + mouse.y * 0.10, visitorLookBlend);
          headRoll = THREE.MathUtils.lerp(headRoll, 0, visitorLookBlend);
        }

        eTemp.set(headPitch, headYaw, headRoll);
        qTempA.setFromEuler(eTemp);
        headBone.quaternion.copy(baseQuats[headBone.name]).slerp(qTempA, 0.88);
      }

      // 4. Arms & Hands Kinematics (Both arms and hands always held and gesturing clearly on the FRONT SIDE)
      const idleBreath = Math.sin(clock.getElapsedTime() * 2.2) * 0.035;

      if (upperArmLBone) {
        if (currentPhase === PHASES.WALK_IN) {
          // Walking step arm swing (natural front-back pendulum)
          const walkSwing = Math.sin(clock.getElapsedTime() * 8.0) * 0.35;
          qTempA.copy(FRONT_ARM_L_BASE);
          qTempA.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(walkSwing, 0, 0, 'XYZ')));
          upperArmLBone.quaternion.copy(qTempA);
        } else if (jumpAirLift > 0) {
          upperArmLBone.quaternion.copy(FRONT_ARM_L_BASE).slerp(JUMP_ARM_L, jumpAirLift);
        } else if (inspectBlend > 0) {
          upperArmLBone.quaternion.copy(FRONT_ARM_L_BASE).slerp(INSPECT_ARM_L, inspectBlend);
        } else if (pointCellsBlend > 0) {
          upperArmLBone.quaternion.copy(FRONT_ARM_L_BASE).slerp(POINT_ARM_L, pointCellsBlend);
        } else if (energyBlend > 0) {
          const energyPulse = Math.sin(clock.getElapsedTime() * 6.0) * 0.06;
          qTempA.copy(ENERGY_ARM_L);
          qTempA.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(energyPulse, 0, 0, 'XYZ')));
          upperArmLBone.quaternion.copy(FRONT_ARM_L_BASE).slerp(qTempA, energyBlend);
        } else if (thumbsUpBlend > 0) {
          upperArmLBone.quaternion.copy(FRONT_ARM_L_BASE).slerp(THUMBS_ARM_L, thumbsUpBlend);
        } else {
          // Standing & Idle: Natural forward-facing rest pose (never falls backward)
          qTempA.copy(FRONT_ARM_L_BASE);
          qTempA.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(idleBreath, 0, 0, 'XYZ')));
          upperArmLBone.quaternion.slerp(qTempA, 0.18);
        }
      }

      if (forearmLBone) {
        if (currentPhase === PHASES.WALK_IN) {
          upperArmLBone && forearmLBone.quaternion.copy(FRONT_FOREARM_L_BASE);
        } else if (jumpAirLift > 0) {
          forearmLBone.quaternion.copy(FRONT_FOREARM_L_BASE).slerp(JUMP_FOREARM_L, jumpAirLift);
        } else if (inspectBlend > 0) {
          forearmLBone.quaternion.copy(FRONT_FOREARM_L_BASE).slerp(INSPECT_FOREARM_L, inspectBlend);
        } else if (pointCellsBlend > 0) {
          forearmLBone.quaternion.copy(FRONT_FOREARM_L_BASE).slerp(POINT_FOREARM_L, pointCellsBlend);
        } else if (energyBlend > 0) {
          const gesturePulse = Math.sin(clock.getElapsedTime() * 7.5) * 0.10;
          qTempA.copy(ENERGY_FOREARM_L);
          qTempA.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(gesturePulse, 0, 0, 'XYZ')));
          forearmLBone.quaternion.copy(FRONT_FOREARM_L_BASE).slerp(qTempA, energyBlend);
        } else if (thumbsUpBlend > 0) {
          forearmLBone.quaternion.copy(FRONT_FOREARM_L_BASE).slerp(THUMBS_FOREARM_L, thumbsUpBlend);
        } else {
          qTempA.copy(FRONT_FOREARM_L_BASE);
          qTempA.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(idleBreath * 0.8, 0, 0, 'XYZ')));
          forearmLBone.quaternion.slerp(qTempA, 0.18);
        }
      }

      // Opposite arm (UpperArm.R & Forearm.R) natural counter-balance on the FRONT SIDE
      if (upperArmRBone) {
        if (currentPhase === PHASES.WALK_IN) {
          const walkSwingR = -Math.sin(clock.getElapsedTime() * 8.0) * 0.35;
          qTempA.copy(FRONT_ARM_R_BASE);
          qTempA.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(walkSwingR, 0, 0, 'XYZ')));
          upperArmRBone.quaternion.copy(qTempA);
        } else if (jumpAirLift > 0) {
          upperArmRBone.quaternion.copy(FRONT_ARM_R_BASE).slerp(JUMP_ARM_R, jumpAirLift);
        } else if (bounceBlend > 0 || thumbsUpBlend > 0) {
          const blend = Math.max(bounceBlend, thumbsUpBlend);
          upperArmRBone.quaternion.copy(FRONT_ARM_R_BASE).slerp(HIP_ARM_R, blend);
        } else {
          // Standing & Idle: Natural forward-facing rest pose (never falls backward)
          qTempA.copy(FRONT_ARM_R_BASE);
          qTempA.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(idleBreath, 0, 0, 'XYZ')));
          upperArmRBone.quaternion.slerp(qTempA, 0.18);
        }
      }

      if (forearmRBone) {
        if (currentPhase === PHASES.WALK_IN) {
          upperArmRBone && forearmRBone.quaternion.copy(FRONT_FOREARM_R_BASE);
        } else if (jumpAirLift > 0) {
          forearmRBone.quaternion.copy(FRONT_FOREARM_R_BASE).slerp(JUMP_FOREARM_R, jumpAirLift);
        } else if (bounceBlend > 0 || thumbsUpBlend > 0) {
          const blend = Math.max(bounceBlend, thumbsUpBlend);
          forearmRBone.quaternion.copy(FRONT_FOREARM_R_BASE).slerp(HIP_FOREARM_R, blend);
        } else {
          qTempA.copy(FRONT_FOREARM_R_BASE);
          qTempA.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(idleBreath * 0.8, 0, 0, 'XYZ')));
          forearmRBone.quaternion.slerp(qTempA, 0.18);
        }
      }

      // 5. Leg Kinematics during Two Jumps Entrance (tucking knees in air & cushioning landing)
      if (thighLBone && baseQuats[thighLBone.name]) {
        if (jumpAirLift > 0) {
          thighLBone.quaternion.copy(baseQuats[thighLBone.name]);
          thighLBone.rotation.x += jumpAirLift * 0.24;
        } else if (jumpLand > 0) {
          thighLBone.quaternion.copy(baseQuats[thighLBone.name]);
          thighLBone.rotation.x += jumpLand * 0.12;
        } else {
          thighLBone.quaternion.copy(baseQuats[thighLBone.name]);
        }
      }
      if (thighRBone && baseQuats[thighRBone.name]) {
        if (jumpAirLift > 0) {
          thighRBone.quaternion.copy(baseQuats[thighRBone.name]);
          thighRBone.rotation.x += jumpAirLift * 0.24;
        } else if (jumpLand > 0) {
          thighRBone.quaternion.copy(baseQuats[thighRBone.name]);
          thighRBone.rotation.x += jumpLand * 0.12;
        } else {
          thighRBone.quaternion.copy(baseQuats[thighRBone.name]);
        }
      }
      if (shinLBone && baseQuats[shinLBone.name]) {
        if (jumpAirLift > 0) {
          shinLBone.quaternion.copy(baseQuats[shinLBone.name]);
          shinLBone.rotation.x -= jumpAirLift * 0.32;
        } else if (jumpLand > 0) {
          shinLBone.quaternion.copy(baseQuats[shinLBone.name]);
          shinLBone.rotation.x -= jumpLand * 0.14;
        } else {
          shinLBone.quaternion.copy(baseQuats[shinLBone.name]);
        }
      }
      if (shinRBone && baseQuats[shinRBone.name]) {
        if (jumpAirLift > 0) {
          shinRBone.quaternion.copy(baseQuats[shinRBone.name]);
          shinRBone.rotation.x -= jumpAirLift * 0.32;
        } else if (jumpLand > 0) {
          shinRBone.quaternion.copy(baseQuats[shinRBone.name]);
          shinRBone.rotation.x -= jumpLand * 0.14;
        } else {
          shinRBone.quaternion.copy(baseQuats[shinRBone.name]);
        }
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

      // Smooth facial expression morph interpolation
      exprState.currentEyeRight += (targetEyeRight - exprState.currentEyeRight) * 0.12;
      exprState.currentEyeUp += (targetEyeUp - exprState.currentEyeUp) * 0.12;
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

      if (!document.hidden) renderer.render(scene, camera);
    };

    return () => {
      isDisposed = true;
      stopLoop();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('replay-colon-mascot', replayMascot);
      resizeObserver.disconnect();
      unbindZoomDpr();
      unbindContextRecovery();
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
      mascotColors.dispose();
    };
  }, [targetPosRef, staticFacingLeft]);

  return (
    <div
      ref={containerRef}
      className="colon-mascot-3d-inner"
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        pointerEvents: 'auto',
      }}
      aria-label="Interactive 3D mascot in Colon Section"
    />
  );
}

export default memo(ColonMascot3D);
