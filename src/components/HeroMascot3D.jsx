import { useEffect, useRef, memo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadSharedMascotModel, notifyModelRendered } from '../utils/mascotModelLoader.js';
import { AnimationTimer } from '../utils/animationTimer.js';
import { bindWebGLContextRecovery, bindZoomAwareDpr, getEffectiveDpr, isMobileViewport } from '../utils/perfConfig.js';
import { applyCleanEyeShader } from '../utils/applyHeroMascotColors.js';

// High-contrast silicone toy textures
const VEST_TEXTURE_PATH = '/mascot-model/vest_recolored_v3.jpg';
const SHOE_TEXTURE_PATH = '/mascot-model/shoe_recolored_v3.jpg';

// Rest pose quaternions from Hero_Idle (both arms resting naturally by the sides)
const REST_ARM_L_QUAT = new THREE.Quaternion(0.8693197, 0.2560808, 0.4054994, -0.1194494);
const REST_ARM_R_QUAT = new THREE.Quaternion(0.8693197, -0.2560808, -0.4054994, -0.1194494);
const REST_FOREARM_L_QUAT = new THREE.Quaternion(-0.021485, 0.0071108, 0.017792, 0.9995728);
const REST_FOREARM_R_QUAT = new THREE.Quaternion(-0.021485, -0.0071108, -0.017792, 0.9995728);


/**
 * Creates a mirrored walk-in clip:
 * 1. Walks 2 steps from LEFT to RIGHT into position (t = 0.85s -> 1.70s)
 * 2. Swaps paired bones (.L <-> .R)
 * 3. Trims off the head rotation, hand wave, and jump (all actions at t >= 1.70s are removed)
 * 4. Leaves mascot standing in clean, natural resting pose facing the green capsule
 */
function createMirroredWalkClip(originalClip) {
  if (!originalClip) return null;

  const mirroredTracks = [];
  const WALK_START_TIME = 0.85; // Start at midpoint so Tabby takes 2 steps instead of 4
  const WALK_END_TIME = 1.7; // Walking finishes at t = 1.70s before head rotate, hand wave & jump
  const WALK_DURATION = WALK_END_TIME - WALK_START_TIME;

  for (const track of originalClip.tracks) {
    const dotIdx = track.name.lastIndexOf('.');
    if (dotIdx === -1) continue;

    const nodeName = track.name.slice(0, dotIdx);
    const prop = track.name.slice(dotIdx + 1);

    // Skip morphTargetInfluences so real-time dynamic gaze has full control over eye direction
    if (prop === 'morphTargetInfluences') continue;

    // Swap Left and Right bone names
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

    // Filter to WALK_START_TIME <= t <= WALK_END_TIME (2 steps, no head rotation, hand wave, or jump)
    const filteredTimes = [];
    const filteredValues = [];

    for (let i = 0; i < origTimes.length; i++) {
      const t = origTimes[i];
      if (t < WALK_START_TIME) continue;
      if (t <= WALK_END_TIME) {
        filteredTimes.push(t - WALK_START_TIME);
        const idx = i * stride;
        if (prop === 'position') {
          filteredValues.push(-origValues[idx]); // Invert X: walk left-to-right (-1.25 -> -0.80)
          filteredValues.push(origValues[idx + 1]); // Keep Y
          filteredValues.push(origValues[idx + 2]); // Keep Z
        } else if (prop === 'quaternion') {
          filteredValues.push(origValues[idx]); // qx
          filteredValues.push(-origValues[idx + 1]); // -qy (face rightwards towards stomach)
          filteredValues.push(-origValues[idx + 2]); // -qz
          filteredValues.push(origValues[idx + 3]); // qw
        } else {
          for (let s = 0; s < stride; s++) {
            filteredValues.push(origValues[idx + s]);
          }
        }
      } else {
        // Ensure final frame is clamped at exactly WALK_DURATION
        if (filteredTimes.length > 0 && filteredTimes[filteredTimes.length - 1] < WALK_DURATION) {
          filteredTimes.push(WALK_DURATION);
          const prevIdx = (filteredTimes.length - 2) * stride;
          for (let s = 0; s < stride; s++) {
            filteredValues.push(filteredValues[prevIdx + s]);
          }
        }
        break;
      }
    }

    if (filteredTimes.length > 0) {
      const clonedTrack = new track.constructor(
        partnerTrackName,
        new Float32Array(filteredTimes),
        new Float32Array(filteredValues)
      );
      mirroredTracks.push(clonedTrack);
    }
  }

  return new THREE.AnimationClip('WalkLeftToRight_Entrance', WALK_DURATION, mirroredTracks);
}

/**
 * Creates a mirrored idle clip for continuous natural breathing facing the green capsule.
 * Symmetrically places both arms hanging naturally down along the mascot's sides.
 */
function createMirroredIdleClip(idleClip) {
  if (!idleClip) return null;

  const mirroredTracks = [];

  for (const track of idleClip.tracks) {
    const dotIdx = track.name.lastIndexOf('.');
    if (dotIdx === -1) continue;

    const nodeName = track.name.slice(0, dotIdx);
    const prop = track.name.slice(dotIdx + 1);

    // Skip morphTargetInfluences so real-time dynamic gaze has full control over eye direction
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
    const newValues = new Float32Array(origValues.length);

    for (let i = 0; i < origTimes.length; i++) {
      const idx = i * stride;
      if (prop === 'position') {
        newValues[idx] = -origValues[idx];
        newValues[idx + 1] = origValues[idx + 1];
        newValues[idx + 2] = origValues[idx + 2];
      } else if (prop === 'quaternion') {
        newValues[idx] = origValues[idx];
        newValues[idx + 1] = -origValues[idx + 1];
        newValues[idx + 2] = -origValues[idx + 2];
        newValues[idx + 3] = origValues[idx + 3];
      } else {
        for (let s = 0; s < stride; s++) {
          newValues[idx + s] = origValues[idx + s];
        }
      }
    }

    const clonedTrack = new track.constructor(
      partnerTrackName,
      origTimes,
      newValues
    );
    mirroredTracks.push(clonedTrack);
  }

  return new THREE.AnimationClip('IdleMirrored_Resting', idleClip.duration, mirroredTracks);
}

// Complete Timeline: INITIAL_IDLE → WALK → STOP → LOOK → REACTION → REACH → TOUCH → CAPSULE_GLOW → CROUCH → JUMP → LAND → IDLE
const PHASES = {
  INITIAL_IDLE: 0,
  WALK: 1,
  STOP: 2,
  LOOK: 3,
  REACTION: 4,
  REACH: 5,
  TOUCH: 6,
  CAPSULE_GLOW: 7,
  CROUCH: 8,
  JUMP: 9,
  LAND: 10,
  IDLE: 11,
};

// Durations for each phase in seconds (tuned for a brisk, lively, engaging action speed)
const DURATIONS = {
  [PHASES.INITIAL_IDLE]: 0.25,
  [PHASES.WALK]: 0.95,
  [PHASES.STOP]: 0.35,
  [PHASES.LOOK]: 0.50,
  [PHASES.REACTION]: 0.65,
  [PHASES.REACH]: 0.72,
  [PHASES.TOUCH]: 0.08,
  [PHASES.CAPSULE_GLOW]: 0,
  [PHASES.CROUCH]: 0.16,
  [PHASES.JUMP]: 0.60,
  [PHASES.LAND]: 0.35,
};

function HeroMascot3D({ onCapsuleTouch, onWalkComplete, onReplayStart }) {
  const containerRef = useRef(null);
  const onCapsuleTouchRef = useRef(onCapsuleTouch);
  onCapsuleTouchRef.current = onCapsuleTouch;
  const onWalkCompleteRef = useRef(onWalkComplete);
  onWalkCompleteRef.current = onWalkComplete;
  const onReplayStartRef = useRef(onReplayStart);
  onReplayStartRef.current = onReplayStart;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer = null;
    let scene = null;
    let camera = null;
    let mixer = null;
    let walkAction = null;
    let idleAction = null;
    let mascotPivot = null;
    let mascotModel = null;
    let headBone = null;
    let chestBone = null;
    let upperArmLBone = null;
    let forearmLBone = null;
    let upperArmRBone = null;
    let forearmRBone = null;
    let morphMeshes = [];
    let envTexture = null;
    let vestTexture = null;
    let shoeTexture = null;
    let animationFrameId = null;
    let isDisposed = false;

    // Animation Sequence State
    let currentPhase = PHASES.INITIAL_IDLE;
    let phaseTimer = 0;
    let hasTriggeredContactTouch = false;
    let isWaitingForLoader = typeof window !== 'undefined' && !window.__THIRD_BIOME_LOADED__;
    let hasStartedSequence = false;

    let baseHeadRotX = 0;
    let baseHeadRotY = 0;
    let baseHeadRotZ = 0;
    let baseChestRotX = 0;
    let baseChestRotY = 0;

    // Harmonized body orientation towards capsule
    let bodyTurnAngle = 0.45;
    let targetBodyTurn = 0.45;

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

    // Live Facial Expression State (mapped strictly to GLB morph targets - pupils focused down on green capsule)
    const exprState = {
      currentEyeRight: 0.92, // Focused rightwards towards green capsule
      currentEyeUp: 0.01, // Focused downwards (down side) towards green capsule
      currentBrows: 0.05,
      currentSmile: 0.22,
      currentEyesWide: 0.0,
      currentEarFollow: 0.0,
    };

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Scene setup
    scene = new THREE.Scene();

    // 2. Camera setup matching tabby-viewer.js specifications (FOV 32 deg)
    const width = container.clientWidth || 285;
    const height = container.clientHeight || 300;
    camera = new THREE.PerspectiveCamera(32, Math.max(width / Math.max(height, 1), 0.1), 0.01, 100);

    // 3. Renderer setup matching Tabby Three.js viewer specifications
    try {
      const isMobile = isMobileViewport();
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(getEffectiveDpr(isMobile));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
      renderer.setSize(width, height);
      renderer.domElement.setAttribute('aria-label', 'Tabby animated 3D model');
      renderer.domElement.style.cursor = 'pointer';
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('[HeroMascot3D] WebGL not supported or failed:', err);
      return;
    }

    // 4. Studio Environment & Lighting (Balanced to prevent white wash-out)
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
        console.warn('[HeroMascot3D] RoomEnvironment failed, using fallback lighting:', err);
      }
    };
    buildEnvironment();
    const unbindContextRecovery = bindWebGLContextRecovery(renderer, scene, buildEnvironment, () => {
      if (mascotModel && camera) renderer.render(scene, camera);
    });

    // Key Light (warm soft white from top-front-left)
    const keyLight = new THREE.DirectionalLight(0xfff5fa, 1.8);
    keyLight.position.set(-3, 5, 4);
    scene.add(keyLight);

    // Fill Light (soft lavender-tinted bounce from right)
    const fillLight = new THREE.DirectionalLight(0xf0eaff, 0.75);
    fillLight.position.set(4, 2, 2);
    scene.add(fillLight);

    // 5. Load GLB Model & Texture Maps
    const textureLoader = new THREE.TextureLoader();
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy() || 1;
    let vestLoaded = false;
    let shoeLoaded = false;
    const pendingVestMaterials = new Set();
    const pendingShoeMaterials = new Set();

    vestTexture = textureLoader.load(VEST_TEXTURE_PATH, () => {
      vestLoaded = true;
      vestTexture.needsUpdate = true;
      for (const mat of pendingVestMaterials) {
        mat.map = vestTexture;
        mat.needsUpdate = true;
      }
      pendingVestMaterials.clear();
    });
    vestTexture.colorSpace = THREE.SRGBColorSpace;
    vestTexture.flipY = false;
    vestTexture.anisotropy = maxAnisotropy;

    shoeTexture = textureLoader.load(SHOE_TEXTURE_PATH, () => {
      shoeLoaded = true;
      shoeTexture.needsUpdate = true;
      for (const mat of pendingShoeMaterials) {
        mat.map = shoeTexture;
        mat.needsUpdate = true;
      }
      pendingShoeMaterials.clear();
    });
    shoeTexture.colorSpace = THREE.SRGBColorSpace;
    shoeTexture.flipY = false;
    shoeTexture.anisotropy = maxAnisotropy;

    let modelRadius = 1;
    let modelCenter = new THREE.Vector3(0, 0.85, 0);

    function updateCameraFraming() {
      if (!container || !camera || !renderer) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const aspect = Math.max(w / h, 0.1);
      camera.aspect = aspect;

      const vfov = THREE.MathUtils.degToRad(camera.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
      // Balanced viewDistance keeps full character grounded and visible without clipping head or shoes
      const isMobile = w <= 480;
      const framingFactor = isMobile ? 0.88 : 0.92;
      const viewDistance = (modelRadius / Math.sin(Math.min(vfov, hfov) / 2)) * framingFactor;

      const lookTarget = modelCenter.clone().add(new THREE.Vector3(0, 0.04, 0));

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
      loadSharedMascotModel()
        .then((gltf) => {
          if (isDisposed) return;
          mascotModel = gltf.scene;

          // Configure meshes, bones, and outer shell coating
          morphMeshes = [];
          headBone = null;
          chestBone = null;
          upperArmLBone = null;
          forearmLBone = null;
          upperArmRBone = null;
          forearmRBone = null;

          mascotModel.traverse((object) => {
            if (object.isBone) {
              const name = object.name;
              if (name === 'Head') headBone = object;
              else if (name === 'Chest') chestBone = object;
              else if (name === 'UpperArm.L' || name === 'UpperArmL') upperArmLBone = object;
              else if (name === 'Forearm.L' || name === 'ForearmL') forearmLBone = object;
              else if (name === 'UpperArm.R' || name === 'UpperArmR') upperArmRBone = object;
              else if (name === 'Forearm.R' || name === 'ForearmR') forearmRBone = object;
              return;
            }

            if (!object.isMesh) return;
            object.frustumCulled = false;
            const materials = Array.isArray(object.material) ? object.material : [object.material];

            for (const material of materials) {
              for (const mapKey of ['map', 'normalMap', 'roughnessMap', 'clearcoatNormalMap']) {
                if (material[mapKey]) {
                  material[mapKey].anisotropy = maxAnisotropy;
                }
              }
              if (
                material.name.startsWith('Milky_Pink_Outer_Coating') ||
                material.name.includes('Outer_Coating') ||
                object.name.includes('Outer_Shell') ||
                object.name.includes('Pink_Resin')
              ) {
                material.depthWrite = false;
                material.transparent = true;
                material.opacity = Math.min(material.opacity ?? 1, 0.25);
                material.side = THREE.FrontSide;
                object.renderOrder = 1;
                material.needsUpdate = true;
              } else if (material.name === 'Original_Character_Colours') {
                applyCleanEyeShader(material, object);
              } else if (
                material.name === 'tripo_mat_932834f6' ||
                object.name === 'Vest' ||
                object.name.includes('932834f6')
              ) {
                if (vestLoaded) {
                  material.map = vestTexture;
                } else {
                  pendingVestMaterials.add(material);
                }
                material.roughness = 0.18;
                material.metalness = 0.0;
                material.needsUpdate = true;
              } else if (
                material.name === 'tripo_mat_b4fdfe0f' ||
                object.name === 'Shorts' ||
                object.name.includes('b4fdfe0f')
              ) {
                material.color.set('#FDCB02');
                material.roughness = 0.20;
                material.metalness = 0.0;
                material.needsUpdate = true;
              } else if (
                material.name === 'tripo_mat_3fc78d8b' ||
                object.name.includes('Shoe') ||
                object.name.includes('3fc78d8b')
              ) {
                if (shoeLoaded) {
                  material.map = shoeTexture;
                } else {
                  pendingShoeMaterials.add(material);
                }
                material.roughness = 0.12;
                material.metalness = 0.0;
                material.needsUpdate = true;
              }
            }

            if (object.morphTargetDictionary && object.morphTargetInfluences) {
              morphMeshes.push(object);
            }
          });

          if (headBone) {
            baseHeadRotX = headBone.rotation.x;
            baseHeadRotY = headBone.rotation.y;
            baseHeadRotZ = headBone.rotation.z;
          }
          if (chestBone) {
            baseChestRotX = chestBone.rotation.x;
            baseChestRotY = chestBone.rotation.y;
          }

          // Animation setup: Mirrored Walk + Mirrored Idle (Hero_Idle)
          mixer = new THREE.AnimationMixer(mascotModel);
          const rawIntroClip =
            gltf.animations.find((c) => c.name === 'Hero_Intro') || gltf.animations[0];
          const rawIdleClip =
            gltf.animations.find((c) => c.name === 'Hero_Idle');

          const walkClip = createMirroredWalkClip(rawIntroClip);
          const idleClip = createMirroredIdleClip(rawIdleClip);

          walkAction = walkClip ? mixer.clipAction(walkClip) : null;
          idleAction = idleClip ? mixer.clipAction(idleClip) : null;

          if (walkAction) {
            walkAction.setLoop(THREE.LoopOnce, 1);
            walkAction.clampWhenFinished = true;
          }
          if (idleAction) {
            idleAction.setLoop(THREE.LoopRepeat, Infinity);
          }

          const duration = walkClip?.duration || 1.70;
          const bounds = new THREE.Box3();
          const temporary = new THREE.Box3();

          if (walkAction) {
            walkAction.play();
            for (let sample = 0; sample <= 12; sample++) {
              mixer.setTime((duration * sample) / 12);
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

            modelCenter = bounds.getCenter(new THREE.Vector3());
            const size = bounds.getSize(new THREE.Vector3());
            modelRadius = size.length() * 0.5;

            walkAction.reset();
            walkAction.stop();

            if (!prefersReducedMotion) {
              currentPhase = PHASES.INITIAL_IDLE;
              phaseTimer = 0;
              if (walkAction) {
                walkAction.reset();
                walkAction.time = 0;
                walkAction.paused = true;
                walkAction.play();
              }
              mixer.setTime(0);
              if (typeof window !== 'undefined' && window.__THIRD_BIOME_LOADED__) {
                setTimeout(startEntranceSequence, 120);
              }
            } else {
              currentPhase = PHASES.IDLE;
              phaseTimer = 999;
              if (idleAction) {
                idleAction.play();
              }
            }
          } else {
            modelCenter = bounds.getCenter(new THREE.Vector3());
            const size = bounds.getSize(new THREE.Vector3());
            modelRadius = size.length() * 0.5;
          }

          // Pivot group to enable smooth interactive mouse rotation around character center
          mascotPivot = new THREE.Group();
          mascotPivot.position.copy(modelCenter);
          scene.add(mascotPivot);

          mascotModel.position.sub(modelCenter);
          mascotPivot.add(mascotModel);

          updateCameraFraming();

          renderer.compile(scene, camera);
          if (!document.hidden) renderer.render(scene, camera);

          notifyModelRendered('hero');
        })
        .catch((err) => {
          console.error('[HeroMascot3D] Failed to load shared mascot model:', err);
          notifyModelRendered('hero');
        });
    }

    const getWalkForwardPx = () => {
      const heroW = container.parentElement?.clientWidth || window.innerWidth;
      return heroW <= 480 ? Math.min(heroW * 0.05, 24) : Math.min(heroW * 0.065, 96);
    };

    const setSpeechJumpOffset = (worldDeltaY) => {
      const parent = container.parentElement;
      if (!parent) return;
      if (!worldDeltaY) {
        parent.style.setProperty('--hero-speech-jump-y', '0px');
        return;
      }
      const pxPerUnit = modelRadius > 0 ? (container.clientHeight * 0.5) / (modelRadius * 0.95) : 130;
      parent.style.setProperty('--hero-speech-jump-y', `${(worldDeltaY * pxPerUnit).toFixed(2)}px`);
    };

    // Sequence trigger: Walk → Stop → Look → Reaction → Reach → Touch → Capsule Blink → Jump → Land → Idle
    const startEntranceSequence = () => {
      if (hasStartedSequence || isDisposed) return;
      hasStartedSequence = true;
      isWaitingForLoader = false;
      currentPhase = PHASES.INITIAL_IDLE;
      phaseTimer = 0;
      bodyTurnAngle = 0.45;
      targetBodyTurn = 0.45;
      hasTriggeredContactTouch = false;
      container.style.transform = 'translateX(0px)';
      if (mascotPivot && modelCenter) {
        mascotPivot.position.copy(modelCenter);
      }
      if (idleAction) {
        idleAction.stop();
      }
      if (walkAction) {
        walkAction.reset();
        walkAction.time = 0;
        walkAction.paused = true;
        walkAction.play();
      }
      if (mixer) {
        mixer.setTime(0);
      }
    };

    window.addEventListener('thirdbiome-loading-fading', startEntranceSequence);
    window.addEventListener('thirdbiome-loading-done', startEntranceSequence);
    const loaderFallbackTimer = setTimeout(startEntranceSequence, 1500);

    tryLoad();

    // 6. Interactive Mouse Tracking
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      mouse.targetX = (e.clientX / innerWidth - 0.5) * 0.4;
      mouse.targetY = (e.clientY / innerHeight - 0.5) * 0.22;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 7. Click to Replay Complete Interaction Sequence from scratch
    const handleClick = () => {
      if (!prefersReducedMotion && mixer && mascotPivot && modelCenter) {
        hasStartedSequence = true;
        isWaitingForLoader = false;
        currentPhase = PHASES.INITIAL_IDLE;
        phaseTimer = 0;
        bodyTurnAngle = 0.45;
        targetBodyTurn = 0.45;
        hasTriggeredContactTouch = false;
        onReplayStartRef.current?.();
        setSpeechJumpOffset(0);
        container.style.transform = 'translateX(0px)';
        mascotPivot.position.copy(modelCenter);
        if (idleAction) {
          idleAction.stop();
        }
        if (walkAction) {
          walkAction.reset();
          walkAction.time = 0;
          walkAction.paused = true;
          walkAction.play();
        }
        mixer.setTime(0);
      }
    };
    container.addEventListener('click', handleClick);

    // 8. Handle Resizing
    const handleResize = () => {
      updateCameraFraming();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    const unbindZoomDpr = bindZoomAwareDpr(renderer, container, isMobileViewport(), updateCameraFraming);

    // 9. Visibility Optimization: 0% CPU/GPU overhead when scrolled out of view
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
            startLoop();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    // 10. Render Loop & Coordinated Sequence State Machine:
    // INITIAL_IDLE → WALK → STOP → LOOK → REACTION → REACH → TOUCH → CAPSULE_GLOW → CROUCH → JUMP → LAND → IDLE
    const animate = () => {
      if (!isRunning || isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsedTime = clock.getElapsedTime();

      // Track target values for procedural animation & morph targets
      let targetLookCapsuleBlend = 0;
      let targetReachBlend = 0;
      let targetJumpBlend = 0;
      let targetCrouchBlend = 0;
      let targetEyesWide = 0;
      let targetBrows = 0.05;
      let targetSmile = 0.22;
      let targetEarFollow = 0;
      let targetEyeRight = 0.92;
      let targetEyeUp = 0.01;

      if (isWaitingForLoader) {
        if (mascotPivot && modelCenter) {
          mascotPivot.position.copy(modelCenter);
        }
        targetEyeRight = 0.90;
        targetEyeUp = 0.01;
        targetSmile = 0.25;
      } else if (!prefersReducedMotion && mixer) {
        phaseTimer += delta;

        switch (currentPhase) {
          // PHASE 00: Initial Idle stance before walking
          case PHASES.INITIAL_IDLE: {
            const dur = DURATIONS[PHASES.INITIAL_IDLE];
            if (mascotPivot && modelCenter) {
              mascotPivot.position.copy(modelCenter);
            }
            targetBodyTurn = 0.45;
            targetEyeRight = 0.90;
            targetEyeUp = 0.01;
            targetSmile = 0.25;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.WALK;
              phaseTimer = 0;
              if (walkAction) walkAction.paused = false;
            }
            break;
          }

          // PHASE 01: Walk towards green capsule (2 natural alternating steps)
          case PHASES.WALK: {
            const dur = DURATIONS[PHASES.WALK];
            const walkClipDur = walkAction?.getClip()?.duration || 0.85;
            const p = Math.min(phaseTimer / dur, 1.0);
            const walkSpeed = walkClipDur / dur;
            mixer.update(delta * walkSpeed);

            if (mascotPivot && modelCenter) {
              mascotPivot.position.copy(modelCenter);
            }
            const easedWalk = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            container.style.transform = `translateX(${(getWalkForwardPx() * easedWalk).toFixed(2)}px)`;

            // Walk angled at 4 o'clock toward the capsule, transitioning smoothly to 3 o'clock at arrival
            targetBodyTurn = 0.45 + 0.15 * Math.max(0, (p - 0.65) / 0.35);
            // Eyes notice the capsule on the right down on the ground
            targetEyeRight = 0.75 + 0.17 * p;
            targetEyeUp = 0.01;
            targetSmile = 0.28 + 0.12 * p;
            targetBrows = 0.15;
            targetEyesWide = 0.15;

            if (phaseTimer >= dur || (walkAction && walkAction.time >= walkClipDur)) {
              currentPhase = PHASES.STOP;
              phaseTimer = 0;
              container.style.transform = `translateX(${getWalkForwardPx().toFixed(2)}px)`;
              if (walkAction) {
                walkAction.time = walkClipDur;
                walkAction.paused = true;
              }
            }
            break;
          }

          // PHASE 02: Stop beside capsule & settle feet naturally on the floor
          case PHASES.STOP: {
            const dur = DURATIONS[PHASES.STOP];
            const p = Math.min(phaseTimer / dur, 1.0);
            if (mascotPivot && modelCenter) {
              mascotPivot.position.copy(modelCenter);
            }

            targetBodyTurn = 0.60 + 0.25 * p;
            targetEyeRight = 0.92;
            targetEyeUp = 0.01;
            targetSmile = 0.38;
            targetBrows = 0.25;
            targetEyesWide = 0.25;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.LOOK;
              phaseTimer = 0;
            }
            break;
          }

          // PHASE 03: Look at capsule (turn head and upper body directly towards capsule)
          case PHASES.LOOK: {
            const dur = DURATIONS[PHASES.LOOK];
            const p = Math.min(phaseTimer / dur, 1.0);
            if (mascotPivot && modelCenter) {
              mascotPivot.position.copy(modelCenter);
            }

            targetBodyTurn = 0.85;
            targetLookCapsuleBlend = p;
            targetEyeRight = 0.96 + 0.04 * p;
            targetEyeUp = 0.0;
            targetSmile = 0.48;
            targetBrows = 0.50 * p;
            targetEyesWide = 0.50 * p;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.REACTION;
              phaseTimer = 0;
            }
            break;
          }

          // PHASE 04: Curious and Impressed Reaction ("Wow, this looks beautiful!")
          case PHASES.REACTION: {
            const dur = DURATIONS[PHASES.REACTION];
            const p = Math.min(phaseTimer / dur, 1.0);
            if (mascotPivot && modelCenter) {
              mascotPivot.position.copy(modelCenter);
            }

            targetBodyTurn = 0.85;
            targetLookCapsuleBlend = 1.0;
            targetEyesWide = 0.88 * p;
            targetBrows = 0.88 * p;
            targetEarFollow = 0.52 * p;
            targetSmile = 0.48 + 0.42 * p; // Impressed open smile / wonder
            targetEyeRight = 1.0;
            targetEyeUp = 0.0;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.REACH;
              phaseTimer = 0;
            }
            break;
          }

          // PHASE 05: Slowly reach out closest hand towards the green capsule
          case PHASES.REACH: {
            const dur = DURATIONS[PHASES.REACH];
            const p = Math.min(phaseTimer / dur, 1.0);
            if (mascotPivot && modelCenter) {
              mascotPivot.position.copy(modelCenter);
            }

            targetBodyTurn = 0.85;
            targetLookCapsuleBlend = 1.0;
            targetReachBlend = p;
            targetEyesWide = 0.85;
            targetBrows = 0.85;
            targetEarFollow = 0.50;
            targetSmile = 0.88;
            targetEyeRight = 0.94;
            targetEyeUp = 0.01;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.TOUCH;
              phaseTimer = 0;
            }
            break;
          }

          // PHASE 06: Hand touches capsule & triggers the synchronized capsule glow
          case PHASES.TOUCH: {
            const dur = DURATIONS[PHASES.TOUCH];
            if (mascotPivot && modelCenter) {
              mascotPivot.position.copy(modelCenter);
            }

            targetBodyTurn = 0.85;
            targetLookCapsuleBlend = 1.0;
            targetReachBlend = 1.0;
            targetEyesWide = 0.92;
            targetBrows = 0.90;
            targetEarFollow = 0.65;
            targetSmile = 0.95;
            targetEyeRight = 0.94;
            targetEyeUp = 0.01;

            if (!hasTriggeredContactTouch) {
              hasTriggeredContactTouch = true;
              if (typeof onCapsuleTouchRef.current === 'function') {
                onCapsuleTouchRef.current();
              }
            }

            if (phaseTimer >= dur) {
              currentPhase = PHASES.CROUCH;
              phaseTimer = 0;
            }
            break;
          }

          // PHASE 07: Capsule glow pulse occurs, mascot holds contact and admires
          case PHASES.CAPSULE_GLOW: {
            const dur = DURATIONS[PHASES.CAPSULE_GLOW];
            if (mascotPivot && modelCenter) {
              mascotPivot.position.copy(modelCenter);
            }

            targetBodyTurn = 0.85;
            targetLookCapsuleBlend = 1.0;
            targetReachBlend = 1.0;
            targetEyesWide = 0.92;
            targetBrows = 0.90;
            targetEarFollow = 0.65;
            targetSmile = 0.95;
            targetEyeRight = 0.94;
            targetEyeUp = 0.01;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.CROUCH;
              phaseTimer = 0;
            }
            break;
          }

          // PHASE 08: Excited reaction & anticipation knee bend crouch
          case PHASES.CROUCH: {
            const dur = DURATIONS[PHASES.CROUCH];
            const p = Math.min(phaseTimer / dur, 1.0);

            targetBodyTurn = THREE.MathUtils.lerp(0.85, 0.25, p);
            targetReachBlend = 1.0 - p;
            targetLookCapsuleBlend = 1.0 - p;
            targetCrouchBlend = Math.sin(p * Math.PI);

            if (mascotPivot && modelCenter) {
              const crouchOffset = -targetCrouchBlend * 0.055;
              mascotPivot.position.x = modelCenter.x;
              mascotPivot.position.y = modelCenter.y + crouchOffset;
              mascotPivot.position.z = modelCenter.z;
              setSpeechJumpOffset(crouchOffset);
            }

            targetEyesWide = 0.85;
            targetBrows = 0.85;
            targetSmile = 0.92;
            targetEyeRight = 0.90;
            targetEyeUp = 0.01;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.JUMP;
              phaseTimer = 0;
            }
            break;
          }

          // PHASE 09: Joyful Jump (both feet leave the ground, upward vertical leap arc)
          case PHASES.JUMP: {
            const dur = DURATIONS[PHASES.JUMP];
            const p = Math.min(phaseTimer / dur, 1.0);

            targetBodyTurn = THREE.MathUtils.lerp(0.25, 0.0, Math.min(p * 1.4, 1.0));
            targetReachBlend = 0;
            targetLookCapsuleBlend = 0;
            targetJumpBlend = Math.sin(p * Math.PI);

            if (mascotPivot && modelCenter) {
              const jumpOffset = targetJumpBlend * 0.18;
              mascotPivot.position.x = modelCenter.x;
              mascotPivot.position.y = modelCenter.y + jumpOffset;
              mascotPivot.position.z = modelCenter.z;
              setSpeechJumpOffset(jumpOffset);
            }

            targetEyesWide = 0.88;
            targetBrows = 0.88;
            targetSmile = 0.98;
            targetEarFollow = targetJumpBlend * 0.60;
            targetEyeRight = 0.50;
            targetEyeUp = 0.48;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.LAND;
              phaseTimer = 0;
            }
            break;
          }

          // PHASE 10: Land with small natural cushioned bounce
          case PHASES.LAND: {
            const dur = DURATIONS[PHASES.LAND];
            const p = Math.min(phaseTimer / dur, 1.0);

            targetBodyTurn = THREE.MathUtils.lerp(0.25, 0.0, Math.min(p * 1.4, 1.0));
            targetReachBlend = 0;
            targetLookCapsuleBlend = 0;
            const bounce = -0.05 * Math.exp(-4.5 * p) * Math.sin(p * Math.PI * 1.5);

            if (mascotPivot && modelCenter) {
              mascotPivot.position.x = modelCenter.x;
              mascotPivot.position.y = modelCenter.y + bounce;
              mascotPivot.position.z = modelCenter.z;
              setSpeechJumpOffset(bounce);
            }

            targetEyesWide = 0.35 * (1.0 - p);
            targetSmile = 0.75 - 0.45 * p;

            if (phaseTimer >= dur) {
              currentPhase = PHASES.IDLE;
              phaseTimer = 0;
              onWalkCompleteRef.current?.();
            }
            break;
          }

          // PHASE 11: Continuous Normal Standing Idle
          case PHASES.IDLE:
          default: {
            targetBodyTurn = 0.0;
            targetReachBlend = 0;
            targetLookCapsuleBlend = 0;
            targetJumpBlend = 0;
            targetCrouchBlend = 0;
            targetEyeRight = 0.50 + mouse.x * 0.08;
            targetEyeUp = 0.48 - mouse.y * 0.10;
            targetSmile = 0.58;
            targetEyesWide = 0.36;
            targetBrows = 0.34;

            if (mascotPivot && modelCenter) {
              mascotPivot.position.x = modelCenter.x;
              mascotPivot.position.z = modelCenter.z;
            }
            setSpeechJumpOffset(0);

            if (idleAction && !idleAction.isRunning()) {
              idleAction.reset();
              idleAction.play();
              if (walkAction) {
                walkAction.crossFadeTo(idleAction, 0.4, true);
              }
            }
            if (idleAction && idleAction.isRunning()) {
              mixer.update(delta * 1.20);
            }
            break;
          }
        }
      } else if (prefersReducedMotion && mixer && idleAction) {
        container.style.transform = `translateX(${getWalkForwardPx().toFixed(2)}px)`;
        onWalkCompleteRef.current?.();
        if (!idleAction.isRunning()) {
          idleAction.reset();
          idleAction.play();
        }
        mixer.update(delta * 1.20);
      }

      // Smooth interactive mouse tracking
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      // Smooth body orientation turn towards capsule
      bodyTurnAngle += (targetBodyTurn - bodyTurnAngle) * 0.10;

      // Pivot movements & idle breathing
      if (mascotPivot && modelCenter) {
        if (currentPhase === PHASES.IDLE || prefersReducedMotion) {
          mascotPivot.position.x = modelCenter.x;
          mascotPivot.position.z = modelCenter.z;

          // Natural stance facing capsule & gentle interactive rotation towards cursor
          mascotPivot.rotation.y = bodyTurnAngle + mouse.x * 0.35;
          mascotPivot.rotation.x = mouse.y * 0.16;

          // Subtle vertical breathing movement when standing in idle state
          const breath = Math.sin(elapsedTime * 2.2);
          mascotPivot.position.y = modelCenter.y + breath * 0.006;
          if (chestBone) {
            chestBone.rotation.x = baseChestRotX + breath * 0.012;
          }
        } else {
          // Body orientation: turns smoothly in unified alignment with the face towards the capsule
          mascotPivot.rotation.y = bodyTurnAngle + mouse.x * 0.12;
          mascotPivot.rotation.x = mouse.y * 0.06;
        }
      }

      // Procedural Head & Upper Body Look Direction
      if (headBone) {
        if (targetLookCapsuleBlend > 0) {
          headBone.rotation.y = THREE.MathUtils.lerp(
            baseHeadRotY,
            baseHeadRotY + 0.08,
            targetLookCapsuleBlend
          );
          headBone.rotation.x = THREE.MathUtils.lerp(
            baseHeadRotX,
            baseHeadRotX + 0.26,
            targetLookCapsuleBlend
          );
          headBone.rotation.z = baseHeadRotZ - 0.10 * targetLookCapsuleBlend;
        } else if (currentPhase === PHASES.IDLE || prefersReducedMotion) {
          headBone.rotation.y = baseHeadRotY + mouse.x * 0.16;
          headBone.rotation.x = baseHeadRotX + mouse.y * 0.10;
          headBone.rotation.z = baseHeadRotZ;
        }
      }

      if (chestBone) {
        if (targetLookCapsuleBlend > 0) {
          chestBone.rotation.y = THREE.MathUtils.lerp(
            baseChestRotY,
            baseChestRotY + 0.14,
            targetLookCapsuleBlend
          );
          chestBone.rotation.x = THREE.MathUtils.lerp(
            baseChestRotX,
            baseChestRotX + 0.10,
            targetLookCapsuleBlend
          );
        } else if (targetCrouchBlend > 0) {
          chestBone.rotation.x = baseChestRotX + targetCrouchBlend * 0.12;
        } else if (targetJumpBlend > 0) {
          chestBone.rotation.x = baseChestRotX - targetJumpBlend * 0.08;
        } else if (currentPhase === PHASES.IDLE || prefersReducedMotion) {
          chestBone.rotation.y = baseChestRotY + mouse.x * 0.12;
        }
      }

      // Reset arms to exact rest pose before applying any procedural pose,
      // guaranteeing rotations NEVER accumulate over multiple frames!
      if (currentPhase >= PHASES.STOP && !prefersReducedMotion) {
        if (upperArmLBone) upperArmLBone.quaternion.copy(REST_ARM_L_QUAT);
        if (upperArmRBone) upperArmRBone.quaternion.copy(REST_ARM_R_QUAT);
        if (forearmLBone) forearmLBone.quaternion.copy(REST_FOREARM_L_QUAT);
        if (forearmRBone) forearmRBone.quaternion.copy(REST_FOREARM_R_QUAT);

        // Procedural Reaching Arm & Hand toward Green Capsule (UpperArmL / ForearmL)
        if (targetReachBlend > 0) {
          if (upperArmLBone) {
            upperArmLBone.rotateZ(-0.68 * targetReachBlend);
            upperArmLBone.rotateX(-0.55 * targetReachBlend);
            upperArmLBone.rotateY(0.20 * targetReachBlend);
          }
          if (forearmLBone) forearmLBone.rotateX(-0.48 * targetReachBlend);
        }

        // Procedural Joyful Arm Movement during Jump & Crouch
        if (targetJumpBlend > 0) {
          if (upperArmLBone) {
            upperArmLBone.rotateZ(-0.72 * targetJumpBlend);
            upperArmLBone.rotateX(-0.35 * targetJumpBlend);
          }
          if (upperArmRBone) {
            upperArmRBone.rotateZ(0.72 * targetJumpBlend);
            upperArmRBone.rotateX(-0.35 * targetJumpBlend);
          }
          if (forearmLBone) forearmLBone.rotateX(-0.30 * targetJumpBlend);
          if (forearmRBone) forearmRBone.rotateX(-0.30 * targetJumpBlend);
        } else if (targetCrouchBlend > 0) {
          if (upperArmLBone) upperArmLBone.rotateX(0.22 * targetCrouchBlend);
          if (upperArmRBone) upperArmRBone.rotateX(0.22 * targetCrouchBlend);
        }
      }

      // Natural Blinking
      let currentBlinkWeight = 0;
      blinkState.timer += delta;

      if (!blinkState.isBlinking) {
        if (blinkState.timer >= blinkState.nextBlinkTime) {
          blinkState.isBlinking = true;
          blinkState.blinkProgress = 0;
          blinkState.blinkDuration = 0.14 + Math.random() * 0.04;
          blinkState.isDoubleBlink = Math.random() < 0.22;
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
            blinkState.nextBlinkTime = 2.4 + Math.random() * 2.6;
          }
        }
      }
      currentBlinkWeight = THREE.MathUtils.clamp(currentBlinkWeight, 0, 1.0);

      // Eye & Expression Calculations during Idle (keep pupils symmetrically centered)
      if (currentPhase === PHASES.IDLE || prefersReducedMotion) {
        targetEyeRight = THREE.MathUtils.clamp(0.50 + mouse.x * 0.08, 0.40, 0.62);
        targetEyeUp = THREE.MathUtils.clamp(0.48 - mouse.y * 0.08, 0.36, 0.60);
        targetBrows = THREE.MathUtils.clamp(Math.max(0, -mouse.y * 0.5), 0.0, 0.4);
        targetSmile = 0.22 + 0.08 * Math.sin(elapsedTime * 2.0); // Natural resting smile
        targetEyesWide = THREE.MathUtils.clamp(Math.abs(mouse.x) * 0.4, 0.0, 0.25);
        targetEarFollow = THREE.MathUtils.clamp(
          mouse.x * 0.4 + Math.sin(elapsedTime * 1.5) * 0.1,
          -0.35,
          0.35
        );
      }

      // Smooth interpolation for facial morph targets
      exprState.currentEyeRight += (targetEyeRight - exprState.currentEyeRight) * 0.14;
      exprState.currentEyeUp += (targetEyeUp - exprState.currentEyeUp) * 0.14;
      exprState.currentBrows += (targetBrows - exprState.currentBrows) * 0.12;
      exprState.currentSmile += (targetSmile - exprState.currentSmile) * 0.1;
      exprState.currentEyesWide += (targetEyesWide - exprState.currentEyesWide) * 0.12;
      exprState.currentEarFollow += (targetEarFollow - exprState.currentEarFollow) * 0.12;

      // Apply morph targets across all meshes (eyes, head, outer translucent coating)
      for (let i = 0; i < morphMeshes.length; i++) {
        const mesh = morphMeshes[i];
        if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
          const dict = mesh.morphTargetDictionary;
          const infl = mesh.morphTargetInfluences;

          if (dict.Look_Right !== undefined) infl[dict.Look_Right] = exprState.currentEyeRight;
          if (dict.Look_Up !== undefined) infl[dict.Look_Up] = exprState.currentEyeUp;
          if (dict.Brows_Raised !== undefined) infl[dict.Brows_Raised] = exprState.currentBrows;
          if (dict.Smile_Open !== undefined) infl[dict.Smile_Open] = exprState.currentSmile;
          if (dict.Eyes_Wide !== undefined) infl[dict.Eyes_Wide] = exprState.currentEyesWide;
          if (dict.Ear_Follow !== undefined) infl[dict.Ear_Follow] = exprState.currentEarFollow;

          if (dict.Blink !== undefined) infl[dict.Blink] = currentBlinkWeight;
        }
      }

      if (!document.hidden) renderer.render(scene, camera);
    };

    // Cleanup
    return () => {
      isDisposed = true;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('thirdbiome-loading-fading', startEntranceSequence);
      window.removeEventListener('thirdbiome-loading-done', startEntranceSequence);
      clearTimeout(loaderFallbackTimer);
      container.removeEventListener('click', handleClick);
      resizeObserver.disconnect();
      unbindZoomDpr();
      unbindContextRecovery();
      visibilityObserver.disconnect();
      pendingVestMaterials.clear();
      pendingShoeMaterials.clear();

      if (mixer) {
        mixer.stopAllAction();
        if (mascotModel) mixer.uncacheRoot(mascotModel);
      }

      if (envTexture) {
        envTexture.dispose();
      }
      if (vestTexture) {
        vestTexture.dispose();
      }
      if (shoeTexture) {
        shoeTexture.dispose();
      }

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }

      if (scene) {
        scene.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (m.name.includes('tripo') || m.name.includes('Outer_Coating')) {
                m.dispose();
              }
            });
          }
        });
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="mascot-art mascot-art-3d"
      aria-label="3D Gut Mascot Tabby"
      role="img"
      title="Click Tabby to replay animation"
    />
  );
}

export default memo(HeroMascot3D);
