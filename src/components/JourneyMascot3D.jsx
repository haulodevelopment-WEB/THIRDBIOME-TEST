import { useEffect, useRef, useState, memo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadSharedMascotModel, notifyModelRendered } from '../utils/mascotModelLoader.js';
import { createMascotTextureLoader } from '../utils/applyHeroMascotColors.js';
import { AnimationTimer } from '../utils/animationTimer.js';
import { bindWebGLContextRecovery, bindZoomAwareDpr, getEffectiveDpr, isMobileViewport } from '../utils/perfConfig.js';

// Exact resting quaternions from Hero_Idle for clean, normal standing posture
const REST_ARM_L_QUAT = new THREE.Quaternion(0.8693197, 0.2560808, 0.4054994, -0.1194494);
const REST_ARM_R_QUAT = new THREE.Quaternion(0.8693197, -0.2560808, -0.4054994, -0.1194494);
const REST_FOREARM_L_QUAT = new THREE.Quaternion(-0.021485, 0.0071108, 0.017792, 0.9995728);
const REST_FOREARM_R_QUAT = new THREE.Quaternion(-0.021485, -0.0071108, -0.017792, 0.9995728);

/**
 * Creates a mirrored walk-in clip:
 * 1. Walks from LEFT to RIGHT into position (-1.25 -> -0.80)
 * 2. Swaps paired bones (.L <-> .R)
 * 3. Trims off the head rotation, hand wave, and jump (all actions at t >= 1.70s are removed)
 * 4. Leaves mascot standing in clean, natural resting pose facing the stomach/green capsule
 */
function createMirroredWalkClip(originalClip) {
  if (!originalClip) return null;

  const mirroredTracks = [];
  const WALK_END_TIME = 1.7; // Walking finishes at t = 1.70s before head rotate, hand wave & jump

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

    // Filter to times <= WALK_END_TIME (removes head rotation, hand wave, and jump)
    const filteredTimes = [];
    const filteredValues = [];

    for (let i = 0; i < origTimes.length; i++) {
      const t = origTimes[i];
      if (t <= WALK_END_TIME) {
        filteredTimes.push(t);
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
        // Ensure final frame is clamped at exactly WALK_END_TIME
        if (filteredTimes.length > 0 && filteredTimes[filteredTimes.length - 1] < WALK_END_TIME) {
          filteredTimes.push(WALK_END_TIME);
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

  return new THREE.AnimationClip('WalkLeftToRight_Watch', WALK_END_TIME, mirroredTracks);
}

/**
 * Creates a mirrored idle clip for continuous natural breathing facing the stomach/green capsule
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
        newValues[idx] = -origValues[idx]; // -0.80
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

    const clonedTrack = new track.constructor(partnerTrackName, origTimes, newValues);
    mirroredTracks.push(clonedTrack);
  }

  return new THREE.AnimationClip('Idle_Mirrored', idleClip.duration, mirroredTracks);
}

function JourneyMascot3D({ targetPosRef }) {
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
    let walkAction = null;
    let idleAction = null;
    let currentAction = null;
    let morphMeshes = [];
    let headBone = null;
    let chestBone = null;
    let upperArmLBone = null;
    let forearmLBone = null;
    let upperArmRBone = null;
    let forearmRBone = null;
    let animationFrameId = null;
    let isDisposed = false;
    let mascotModel = null;
    let mascotPivot = null;

    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Curious Explorer Companion Storyline State Machine:
    // ARRIVAL (t: 0 -> 1.7s) -> DISCOVERY (t: 1.7s -> 3.2s) -> CURIOSITY (t: 3.2s -> 4.5s) -> REACTION (t: 4.5s -> 5.8s) -> IDLE_COMPANION (t >= 5.8s)
    const explorerState = {
      phase: prefersReducedMotion ? 'idle' : 'arriving',
      timer: prefersReducedMotion ? 6.0 : 0,
      hasArrived: prefersReducedMotion,
      leanBlend: 0,
      visitorBlend: 0,
      idleGazeTimer: 0,
      bounceTimer: 0,
      isBouncing: false,
    };

    let baseHeadRotX = 0;
    let baseHeadRotY = 0;
    let baseHeadRotZ = 0;
    let baseChestRotX = 0;
    let baseChestRotY = 0;
    let baseChestRotZ = 0;

    let modelRadius = 1;
    let modelCenter = new THREE.Vector3(0, 0.85, 0);
    let modelSize = new THREE.Vector3(1, 1.7, 1);

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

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

    // Smooth real-time gaze, head tracking, and facial expressions state
    const gazeState = {
      currentEyeRight: 0.56,
      currentEyeUp: 0.20,
      currentEyesWide: 0.28,
      currentBrowsRaised: 0.28,
      currentSmile: 0.40,
      currentEarFollow: 0.15,
      currentHeadYaw: 0.0,
      currentHeadPitch: 0.0,
      currentHeadRoll: 0.0,
      currentChestYaw: 0.0,
      currentChestPitch: 0.0,
      currentGroupYaw: 0.02,
    };

    // 1. Scene setup
    scene = new THREE.Scene();

    // 2. Camera setup matching tabby-viewer.js specifications (FOV 32 deg)
    const width = container.clientWidth || 330;
    const height = container.clientHeight || 350;
    camera = new THREE.PerspectiveCamera(32, Math.max(width / Math.max(height, 1), 0.1), 0.01, 100);

    // 3. Renderer setup matching Three.js studio specifications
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
      renderer.domElement.setAttribute('aria-label', 'Tabby Hero Left Arm 3D mascot');
      renderer.domElement.style.cursor = 'pointer';
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('[JourneyMascot3D] WebGL not supported or failed:', err);
      setHasError(true);
      return;
    }

    // 4. Studio Environment & Lighting (Balanced to prevent white light wash-out)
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
        console.warn('[JourneyMascot3D] RoomEnvironment setup failed:', err);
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

    // Fill Light (soft bounce from right)
    const fillLight = new THREE.DirectionalLight(0xf0eaff, 0.75);
    fillLight.position.set(4, 2, 2);
    scene.add(fillLight);

    const mascotColors = createMascotTextureLoader();

    function updateCameraFraming() {
      if (!container || !camera || !renderer) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const aspect = Math.max(w / h, 0.1);
      camera.aspect = aspect;

      const vfov = THREE.MathUtils.degToRad(camera.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
      const viewDistance = (modelRadius / Math.sin(Math.min(vfov, hfov) / 2)) * 0.78;

      const H_half = viewDistance * Math.tan(vfov / 2);
      const yOffset = Math.max(0, H_half - modelSize.y * 0.5 - 0.15);
      const lookTarget = modelCenter.clone().add(new THREE.Vector3(0, yOffset, 0));

      camera.position
        .copy(lookTarget)
        .add(new THREE.Vector3(0, 0.04, 1).normalize().multiplyScalar(viewDistance));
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

          // Configure materials preserving approved Sport Coach outfit textures
          morphMeshes = [];
          headBone = null;
          chestBone = null;
          upperArmLBone = null;
          forearmLBone = null;
          upperArmRBone = null;
          forearmRBone = null;
          mascotModel.traverse((child) => {
            if (child.isBone) {
              const name = child.name;
              if (name === 'Head') headBone = child;
              else if (name === 'Chest') chestBone = child;
              else if (name === 'UpperArm.L' || name === 'UpperArmL') upperArmLBone = child;
              else if (name === 'Forearm.L' || name === 'ForearmL') forearmLBone = child;
              else if (name === 'UpperArm.R' || name === 'UpperArmR') upperArmRBone = child;
              else if (name === 'Forearm.R' || name === 'ForearmR') forearmRBone = child;
              return;
            }
            if (!child.isMesh) return;
            child.frustumCulled = false;

            // Collect all meshes that have morph targets (Look_Right, Look_Up, Blink, Smile, Eyes_Wide, Brows_Raised, Ear_Follow)
            if (child.morphTargetDictionary && child.morphTargetInfluences) {
              morphMeshes.push(child);
            }
          });

          mascotColors.applyToModel(mascotModel);

          if (headBone) {
            baseHeadRotX = headBone.rotation.x;
            baseHeadRotY = headBone.rotation.y;
            baseHeadRotZ = headBone.rotation.z;
            gazeState.currentHeadYaw = baseHeadRotY + 0.20;
            gazeState.currentHeadPitch = baseHeadRotX;
            gazeState.currentHeadRoll = baseHeadRotZ;
            gazeState.currentEyeRight = 0.56;
            gazeState.currentEyeUp = 0.20;
          }
          if (chestBone) {
            baseChestRotX = chestBone.rotation.x;
            baseChestRotY = chestBone.rotation.y;
            baseChestRotZ = chestBone.rotation.z;
            gazeState.currentChestYaw = baseChestRotY;
            gazeState.currentChestPitch = baseChestRotX;
          }

          // Animation setup:
          // 1. Playful walk-in from Hero_Intro mirrored (left to right into position beside stomach)
          // 2. Continuous breathing idle from Hero_Idle mirrored
          mixer = new THREE.AnimationMixer(mascotModel);
          const rawIntroClip = gltf.animations.find((c) => c.name === 'Hero_Intro') || gltf.animations[0];
          const rawIdleClip = gltf.animations.find((c) => c.name === 'Hero_Idle' || c.name === 'Idle') || gltf.animations[1];

          const walkClip = createMirroredWalkClip(rawIntroClip);
          const idleClip = createMirroredIdleClip(rawIdleClip);

          walkAction = walkClip ? mixer.clipAction(walkClip) : null;
          idleAction = idleClip ? mixer.clipAction(idleClip) : null;

          if (walkAction) {
            walkAction.setLoop(THREE.LoopOnce, 1);
            walkAction.clampWhenFinished = true;
            walkAction.timeScale = 1.0;
          }
          if (idleAction) {
            idleAction.setLoop(THREE.LoopRepeat, Infinity);
            idleAction.timeScale = 1.0;
          }

          if (prefersReducedMotion) {
            if (idleAction) idleAction.play();
            currentAction = idleAction;
            explorerState.phase = 'idle';
            explorerState.hasArrived = true;
          } else {
            if (walkAction) {
              walkAction.play();
              currentAction = walkAction;
            } else if (idleAction) {
              idleAction.play();
              currentAction = idleAction;
            }
          }

          const bounds = new THREE.Box3();
          const temporary = new THREE.Box3();

          if (idleClip || rawIdleClip) {
            const duration = (idleClip || rawIdleClip).duration || 1;
            // Fit across 12 samples so camera framing remains rock steady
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
            mixer.setTime(0);
          } else {
            bounds.setFromObject(mascotModel);
          }

          modelCenter = bounds.getCenter(new THREE.Vector3());
          modelSize = bounds.getSize(new THREE.Vector3());
          const size = modelSize;
          modelRadius = size.length() * 0.5;

          // Pivot group to enable smooth interactive mouse rotation around mascot center
          mascotPivot = new THREE.Group();
          mascotPivot.position.copy(modelCenter);
          scene.add(mascotPivot);

          mascotModel.position.sub(modelCenter);
          mascotPivot.add(mascotModel);

          updateCameraFraming();

          // Pre-compile shaders and perform an initial render
          renderer.compile(scene, camera);
          if (!document.hidden) renderer.render(scene, camera);

          setModelLoaded(true);
          notifyModelRendered('journey');
        })
        .catch((err) => {
          console.error('[JourneyMascot3D] Failed to load shared mascot model:', err);
          if (!isDisposed) setHasError(true);
          notifyModelRendered('journey');
        });
    }

    tryLoad();

    // 6. Interactive Mouse Parallax
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      mouse.targetX = (e.clientX / innerWidth - 0.5) * 0.35;
      mouse.targetY = (e.clientY / innerHeight - 0.5) * 0.15;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 7. Click to Trigger Delighted Companion Reaction
    const handleClick = () => {
      if (!prefersReducedMotion) {
        explorerState.isBouncing = true;
        explorerState.bounceTimer = 0;
        explorerState.visitorBlend = 1.0;
        explorerState.idleGazeTimer = 4.0; // Puts in visitor glance window
      }
    };

    // 8. Handle Resizing
    const handleResize = () => {
      updateCameraFraming();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    const unbindZoomDpr = bindZoomAwareDpr(renderer, container, isMobileViewport(), updateCameraFraming);

    // 9. Visibility Optimization: 0% CPU/GPU overhead when scrolled out of view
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

    let lastRunId = targetPosRef?.current?.runId || 0;
    const resetExplorerStoryline = () => {
      explorerState.phase = 'arriving';
      explorerState.timer = 0;
      explorerState.hasArrived = false;
      explorerState.leanBlend = 0;
      explorerState.visitorBlend = 0;
      explorerState.isBouncing = false;
      if (walkAction && idleAction) {
        idleAction.stop();
        walkAction.reset();
        walkAction.play();
        currentAction = walkAction;
      }
    };

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Replay the arrival and discovery storyline when scrolling into Section 03
            if (!prefersReducedMotion && explorerState.hasArrived && (targetPosRef?.current?.phase === 'entering' || targetPosRef?.current?.phase === 'resting')) {
              resetExplorerStoryline();
            }
            startLoop();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.10 }
    );
    visibilityObserver.observe(container);

    // 10. Render Loop: Curious Explorer Companion Storyline & Dynamic Tracking
    const animate = () => {
      if (!isRunning || isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsedTime = clock.getElapsedTime();

      if (mixer && !prefersReducedMotion) {
        mixer.update(delta);
      }

      mouse.x += (mouse.targetX - mouse.x) * 0.07;
      mouse.y += (mouse.targetY - mouse.y) * 0.07;

      if (!prefersReducedMotion) {
        const currentRunId = targetPosRef?.current?.runId || 0;
        if (currentRunId && currentRunId !== lastRunId) {
          lastRunId = currentRunId;
          if (explorerState.timer > 0.2 || explorerState.hasArrived) {
            resetExplorerStoryline();
          }
        }
        explorerState.timer += delta;
      }

      // --- EXPLORER STORYLINE STATE MACHINE ---
      // 1. ARRIVAL: Walks into the scene with small playful steps and stops beside the stomach (t: 0 -> 1.7s)
      if (explorerState.phase === 'arriving') {
        if (explorerState.timer >= 1.68) {
          explorerState.phase = 'discovery';
          explorerState.hasArrived = true;
          if (walkAction && idleAction) {
            walkAction.crossFadeTo(idleAction, 0.35, true);
            idleAction.play();
            currentAction = idleAction;
          }
        }
      }
      // 2. DISCOVERY: Notices green capsule inside, tilts head upwards, tracks with eyes (t: 1.7s -> 3.2s)
      else if (explorerState.phase === 'discovery') {
        if (explorerState.timer >= 3.2) {
          explorerState.phase = 'curiosity';
        }
      }
      // 3. CURIOSITY: Leans slightly forward, peering through the translucent stomach (t: 3.2s -> 4.5s)
      else if (explorerState.phase === 'curiosity') {
        explorerState.leanBlend = Math.min((explorerState.timer - 3.2) / 0.65, 1.0);
        if (explorerState.timer >= 4.5) {
          explorerState.phase = 'reaction';
          explorerState.isBouncing = true;
          explorerState.bounceTimer = 0;
        }
      }
      // 4. REACTION: Eyes widen with excitement, small delighted bounce as speech bubble appears (t: 4.5s -> 5.8s)
      else if (explorerState.phase === 'reaction') {
        explorerState.leanBlend = Math.max(0, 1.0 - (explorerState.timer - 4.5) / 0.55);
        if (explorerState.timer >= 5.8) {
          explorerState.phase = 'idle';
          explorerState.idleGazeTimer = 0;
        }
      }
      // 5. IDLE COMPANION: Settles into relaxed pose, gently swaying, looking between capsule and visitor (t >= 5.8s)
      else if (explorerState.phase === 'idle') {
        explorerState.leanBlend = 0;
        explorerState.idleGazeTimer += delta;

        // Alternate gaze: 3.6s looking at capsule, then 2.6s looking warmly at visitor
        const CYCLE_LEN = 6.2;
        const cycleT = explorerState.idleGazeTimer % CYCLE_LEN;
        const targetVBlend = cycleT < 3.6 ? 0.0 : 1.0;
        const shiftSpeed = 1.0 - Math.exp(-3.5 * delta);
        explorerState.visitorBlend += (targetVBlend - explorerState.visitorBlend) * shiftSpeed;
      }

      // Small Delighted Bounce Physics
      let bounceY = 0;
      if (explorerState.isBouncing && !prefersReducedMotion) {
        explorerState.bounceTimer += delta;
        const CROUCH_T = 0.10;
        const HOP_T = 0.44;
        const LAND_T = 0.32;
        const totalBounceTime = CROUCH_T + HOP_T + LAND_T;

        if (explorerState.bounceTimer < CROUCH_T) {
          const p = explorerState.bounceTimer / CROUCH_T;
          bounceY = -0.02 * Math.sin(p * Math.PI * 0.5);
        } else if (explorerState.bounceTimer < CROUCH_T + HOP_T) {
          const p = (explorerState.bounceTimer - CROUCH_T) / HOP_T;
          bounceY = 0.082 * Math.sin(p * Math.PI); // Playful light bounce up
        } else if (explorerState.bounceTimer < totalBounceTime) {
          const p = (explorerState.bounceTimer - CROUCH_T - HOP_T) / LAND_T;
          bounceY = -0.015 * Math.exp(-4.0 * p) * Math.sin(p * Math.PI);
        } else {
          explorerState.isBouncing = false;
          explorerState.bounceTimer = 0;
          bounceY = 0;
        }
      }

      // Base target values for head, eyes, and torso
      const settledBodyYaw = 0.02;
      const headYawOffset = 0.25;

      let targetEyeRight = 0.56;
      let targetEyeUp = 0.20;
      let targetEyesWide = 0.28;
      let targetBrows = 0.28;
      let targetSmile = 0.40;
      let targetEarFollow = 0.15;
      let targetHeadYaw = baseHeadRotY + headYawOffset;
      let targetHeadPitch = baseHeadRotX;
      let targetHeadRoll = baseHeadRotZ;
      let targetChestYaw = baseChestRotY;
      let targetChestPitch = baseChestRotX;
      let targetGroupYaw = settledBodyYaw;

      // Check if green balls are traveling down to transit outlet (Phase 04/05)
      const isBallsTraveling = targetPosRef?.current?.isTraveling || targetPosRef?.current?.phase === 'balls_traveling';
      const isLookingAtVisitor = Boolean(targetPosRef?.current?.lookAtVisitor);

      if (isBallsTraveling && targetPosRef?.current?.active) {
        // Real-time tracking of traveling green balls through the lower stomach outlet
        const info = targetPosRef.current;
        const mascotRect = container.getBoundingClientRect();
        const headScreenX = mascotRect.left + mascotRect.width * 0.5;
        const headScreenY = mascotRect.top + mascotRect.height * 0.26;
        const dx = info.x - headScreenX;
        const dy = info.y - headScreenY;
        const spanX = Math.max((window.innerWidth || 1200) * 0.35, 300);
        const spanY = Math.max((window.innerHeight || 800) * 0.38, 250);
        const normX = dx / spanX;
        const normY = dy / spanY;

        targetEyeUp = Math.max(0.0, 0.26 - normY * 0.85);
        targetHeadPitch = baseHeadRotX + THREE.MathUtils.clamp(normY * 0.34, 0.0, 0.38);
        targetChestPitch = baseChestRotX + THREE.MathUtils.clamp(normY * 0.10, 0.0, 0.12);
        targetEyeRight = THREE.MathUtils.clamp(0.56 + (normX - 0.45) * 0.26, 0.38, 0.82);
        targetHeadYaw = baseHeadRotY + headYawOffset + THREE.MathUtils.clamp((normX - 0.45) * 0.15, -0.10, 0.18);
        targetEyesWide = 0.60;
        targetBrows = 0.50;
        targetSmile = 0.74;
        targetEarFollow = 0.28;
      } else if (isLookingAtVisitor) {
        targetGroupYaw = settledBodyYaw - 0.24;
        targetChestYaw = baseChestRotY - 0.08;
        targetHeadYaw = baseHeadRotY - 0.04 + mouse.x * 0.14;
        targetHeadPitch = baseHeadRotX - mouse.y * 0.10;
        targetEyeRight = 0.50 + mouse.x * 0.08;
        targetEyeUp = 0.28 - mouse.y * 0.10;
        targetEyesWide = 0.52;
        targetBrows = 0.48;
        targetSmile = 0.78;
        targetEarFollow = 0.24;
      } else {
        // Storyline phases for Section 03 Stomach Explorer Experience
        switch (explorerState.phase) {
          case 'arriving': {
            // Arrival: Walking into the scene with small playful steps
            targetHeadYaw = baseHeadRotY + 0.18;
            targetHeadPitch = baseHeadRotX;
            targetEyeRight = 0.54;
            targetEyeUp = 0.22;
            targetEyesWide = 0.30;
            targetBrows = 0.30;
            targetSmile = 0.45;
            targetEarFollow = 0.15;
            break;
          }

          case 'discovery': {
            // Discovery: Notices green capsule inside, tilts head upwards, tracks with eyes
            const tInPhase = Math.max(0, explorerState.timer - 1.68);
            const entryProgress = Math.min(tInPhase / 1.5, 1.0);

            // As capsule enters from top of esophagus down to stomach fluid:
            // Head tilts up ~12° initially, then smoothly tracks down to eye level
            targetHeadPitch = baseHeadRotX - 0.14 * (1.0 - entryProgress) + 0.02 * entryProgress;
            targetEyeUp = THREE.MathUtils.lerp(0.75, 0.22, entryProgress);
            targetEyeRight = 0.64;
            targetHeadYaw = baseHeadRotY + 0.30;
            targetEyesWide = 0.52;
            targetBrows = 0.48;
            targetSmile = 0.54;
            targetEarFollow = 0.22;
            break;
          }

          case 'curiosity': {
            // Curiosity: Leans slightly forward, peering through the translucent stomach
            const lean = explorerState.leanBlend;
            targetChestPitch = baseChestRotX + lean * 0.14; // ~8° forward lean of torso
            targetHeadPitch = baseHeadRotX + lean * 0.05;
            targetHeadYaw = baseHeadRotY + 0.32; // Aligned directly toward stomach
            targetEyeRight = 0.60;
            targetEyeUp = 0.18; // Peering into fluid pool
            targetEyesWide = 0.68; // Wide curious eyes
            targetBrows = 0.65; // Raised curious brows
            targetSmile = 0.60; // Delighted intrigued smile
            targetEarFollow = 0.28;
            break;
          }

          case 'reaction': {
            // Reaction: Eyes widen with excitement, small delighted bounce as speech bubble appears
            targetEyesWide = 0.88; // Excited wide eyes
            targetBrows = 0.82; // High raised excited brows
            targetSmile = 0.94; // Big joyful open smile!
            targetEarFollow = 0.44; // Ears flutter with joy
            targetHeadPitch = baseHeadRotX - 0.04;
            targetHeadYaw = baseHeadRotY + 0.24;
            targetEyeRight = 0.56;
            targetEyeUp = 0.22;
            break;
          }

          case 'idle':
          default: {
            // Idle companion: Relaxed pose, gently swaying, looking between capsule and visitor
            const vBlend = explorerState.visitorBlend;

            // Capsule glance target (looking at capsule in stomach):
            const capYaw = baseHeadRotY + 0.28;
            const capPitch = baseHeadRotX + 0.02;
            const capEyeRight = 0.58;
            const capEyeUp = 0.20;
            const capSmile = 0.46;
            const capWide = 0.32;
            const capBrows = 0.30;

            // Visitor glance target (looking warmly at visitor/camera with mouse tracking):
            const visYaw = baseHeadRotY + 0.02 + mouse.x * 0.14;
            const visPitch = baseHeadRotX - mouse.y * 0.10;
            const visEyeRight = 0.50 + mouse.x * 0.08;
            const visEyeUp = 0.25 - mouse.y * 0.12;
            const visSmile = 0.52;
            const visWide = 0.36;
            const visBrows = 0.34;

            // Fluid organic blend between capsule and visitor glance
            targetHeadYaw = THREE.MathUtils.lerp(capYaw, visYaw, vBlend);
            targetHeadPitch = THREE.MathUtils.lerp(capPitch, visPitch, vBlend);
            targetEyeRight = THREE.MathUtils.lerp(capEyeRight, visEyeRight, vBlend);
            targetEyeUp = THREE.MathUtils.lerp(capEyeUp, visEyeUp, vBlend);
            targetSmile = THREE.MathUtils.lerp(capSmile, visSmile, vBlend);
            targetEyesWide = THREE.MathUtils.lerp(capWide, visWide, vBlend);
            targetBrows = THREE.MathUtils.lerp(capBrows, visBrows, vBlend);
            targetEarFollow = 0.16;
            break;
          }
        }
      }

      // Eyes lead the movement; the head follows smoothly slightly afterward
      const eyeLerpSpeed = 1.0 - Math.exp(-10.0 * delta); // Attentive leading eye pursuit
      const headLerpSpeed = 1.0 - Math.exp(-5.5 * delta); // Smooth natural head follow
      const chestLerpSpeed = 1.0 - Math.exp(-3.5 * delta); // Subtle upper torso follow
      const exprLerpSpeed = 1.0 - Math.exp(-6.5 * delta); // Organic facial expression morphs

      gazeState.currentGroupYaw += (targetGroupYaw - gazeState.currentGroupYaw) * chestLerpSpeed;

      gazeState.currentEyeRight += (targetEyeRight - gazeState.currentEyeRight) * eyeLerpSpeed;
      gazeState.currentEyeUp += (targetEyeUp - gazeState.currentEyeUp) * eyeLerpSpeed;
      gazeState.currentEyesWide += (targetEyesWide - gazeState.currentEyesWide) * exprLerpSpeed;
      gazeState.currentBrowsRaised += (targetBrows - gazeState.currentBrowsRaised) * exprLerpSpeed;
      gazeState.currentSmile += (targetSmile - gazeState.currentSmile) * exprLerpSpeed;
      gazeState.currentEarFollow += (targetEarFollow - gazeState.currentEarFollow) * exprLerpSpeed;

      gazeState.currentHeadYaw += (targetHeadYaw - gazeState.currentHeadYaw) * headLerpSpeed;
      gazeState.currentHeadPitch += (targetHeadPitch - gazeState.currentHeadPitch) * headLerpSpeed;
      gazeState.currentHeadRoll += (targetHeadRoll - gazeState.currentHeadRoll) * headLerpSpeed;

      gazeState.currentChestYaw += (targetChestYaw - gazeState.currentChestYaw) * chestLerpSpeed;
      gazeState.currentChestPitch += (targetChestPitch - gazeState.currentChestPitch) * chestLerpSpeed;

      // Subtle whole-character orientation, gentle swaying, forward curiosity lean and delighted bounce
      if (mascotPivot) {
        // Continuous gentle breathing and weight-shift sway
        const swayX = Math.sin(elapsedTime * 1.5) * 0.012;
        const breatheY = Math.sin(elapsedTime * 2.2) * 0.005;

        // Physical forward lean toward translucent stomach during curiosity phase
        const leanZ = explorerState.leanBlend * 0.045;
        const leanX = explorerState.leanBlend * 0.022;

        mascotPivot.position.x = modelCenter.x + swayX + leanX;
        mascotPivot.position.y = modelCenter.y + breatheY + bounceY;
        mascotPivot.position.z = modelCenter.z + leanZ;

        mascotPivot.rotation.y = gazeState.currentGroupYaw + mouse.x * 0.15;
        mascotPivot.rotation.x = mouse.y * 0.08;
      }

      // Dynamic ground contact shadow response during delighted bounce
      const shadowEl = container.parentElement?.querySelector('.journey-mascot-shadow');
      if (shadowEl) {
        if (bounceY > 0.02) {
          const s = 1.0 - (bounceY / 0.085) * 0.20;
          const op = Math.max(0.35, 1.0 - (bounceY / 0.085) * 0.45);
          shadowEl.style.transform = `translateX(-50%) scale(${s}, ${s * 0.8})`;
          shadowEl.style.opacity = `${op}`;
        } else if (bounceY < -0.005) {
          shadowEl.style.transform = 'translateX(-50%) scale(1.06, 1.06)';
          shadowEl.style.opacity = '1.0';
        } else {
          shadowEl.style.transform = 'translateX(-50%) scale(1, 1)';
          shadowEl.style.opacity = '1';
        }
      }

      // Procedural Head & Neck Rotation (follows curiosity, capsule, and visitor)
      if (headBone) {
        headBone.rotation.y = gazeState.currentHeadYaw;
        headBone.rotation.x = gazeState.currentHeadPitch;
        headBone.rotation.z = gazeState.currentHeadRoll;
      }

      // Subtle Chest & Upper Body Follow (curiosity forward lean and sway)
      if (chestBone) {
        chestBone.rotation.y = gazeState.currentChestYaw;
        chestBone.rotation.x = gazeState.currentChestPitch;
        chestBone.rotation.z = baseChestRotZ + (explorerState.phase === 'idle' ? Math.sin(elapsedTime * 1.5) * 0.008 : 0);
      }

      // Both arms hang naturally and cleanly at his sides in normal standing posture (NO waving, NO pointing)
      if (explorerState.hasArrived || currentAction === idleAction) {
        if (upperArmLBone) upperArmLBone.quaternion.copy(REST_ARM_L_QUAT);
        if (upperArmRBone) upperArmRBone.quaternion.copy(REST_ARM_R_QUAT);
        if (forearmLBone) forearmLBone.quaternion.copy(REST_FOREARM_L_QUAT);
        if (forearmRBone) forearmRBone.quaternion.copy(REST_FOREARM_R_QUAT);
      }


      // Natural Live Blinking
      blinkState.timer += delta;
      let currentBlinkWeight = 0;

      if (!blinkState.isBlinking) {
        if (blinkState.timer >= blinkState.nextBlinkTime) {
          blinkState.isBlinking = true;
          blinkState.blinkProgress = 0;
          blinkState.blinkDuration = 0.14 + Math.random() * 0.04;
          blinkState.isDoubleBlink = Math.random() < 0.2;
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
      currentBlinkWeight = THREE.MathUtils.clamp(currentBlinkWeight, 0, 1.0);

      // Apply facial morph targets across all meshes
      for (let i = 0; i < morphMeshes.length; i++) {
        const mesh = morphMeshes[i];
        if (!mesh.morphTargetDictionary || !mesh.morphTargetInfluences) continue;
        const dict = mesh.morphTargetDictionary;
        const infl = mesh.morphTargetInfluences;

        if (dict['Look_Right'] !== undefined) infl[dict['Look_Right']] = gazeState.currentEyeRight;
        if (dict['Look_Up'] !== undefined) infl[dict['Look_Up']] = gazeState.currentEyeUp;
        if (dict['Eyes_Wide'] !== undefined) infl[dict['Eyes_Wide']] = gazeState.currentEyesWide;
        if (dict['Brows_Raised'] !== undefined)
          infl[dict['Brows_Raised']] = gazeState.currentBrowsRaised;
        if (dict['Smile_Open'] !== undefined) infl[dict['Smile_Open']] = gazeState.currentSmile;
        if (dict['Ear_Follow'] !== undefined) infl[dict['Ear_Follow']] = gazeState.currentEarFollow;
        if (dict['Blink'] !== undefined) infl[dict['Blink']] = currentBlinkWeight;
      }

      if (!document.hidden) renderer.render(scene, camera);
    };

    return () => {
      isDisposed = true;
      stopLoop();
      window.removeEventListener('mousemove', handleMouseMove);
      resizeObserver.disconnect();
      unbindZoomDpr();
      unbindContextRecovery();
      visibilityObserver.disconnect();

      if (mixer) {
        mixer.stopAllAction();
        if (mascotModel) mixer.uncacheRoot(mascotModel);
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
  }, [targetPosRef]);

  return (
    <div
      ref={containerRef}
      className="journey-mascot-3d-inner"
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'auto',
      }}
    >
      {!modelLoaded && !hasError && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: '28px',
              height: '28px',
              border: '2.5px solid rgba(166, 106, 232, 0.25)',
              borderTopColor: '#A66AE8',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
        </div>
      )}
    </div>
  );
}

export default memo(JourneyMascot3D);
