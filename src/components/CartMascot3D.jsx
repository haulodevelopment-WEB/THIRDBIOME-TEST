import { memo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadTransitMascotModel, notifyModelRendered } from '../utils/mascotModelLoader.js';
import { createMascotTextureLoader } from '../utils/applyHeroMascotColors.js';
import { AnimationTimer } from '../utils/animationTimer.js';
import {
  bindWebGLContextRecovery,
  bindZoomAwareDpr,
  getEffectiveDpr,
  isMobileViewport,
} from '../utils/perfConfig.js';

const REST_ARM_L_QUAT = new THREE.Quaternion(0.8693197, 0.2560808, 0.4054994, -0.1194494);
const REST_ARM_R_QUAT = new THREE.Quaternion(0.8693197, -0.2560808, -0.4054994, -0.1194494);
const REST_FOREARM_L_QUAT = new THREE.Quaternion(-0.021485, 0.0071108, 0.017792, 0.9995728);
const REST_FOREARM_R_QUAT = new THREE.Quaternion(-0.021485, -0.0071108, -0.017792, 0.9995728);

function CartMascot3D({ mood = 'sad', jumpTrigger = 0, isOpen = false }) {
  const containerRef = useRef(null);
  const stateRef = useRef({
    mood,
    jumpTime: -1,
    sadIntroTime: 0,
    perkTime: -1,
  });

  useEffect(() => {
    const prevMood = stateRef.current.mood;
    stateRef.current.mood = mood;
    if (mood === 'sad' && prevMood !== 'sad') {
      stateRef.current.sadIntroTime = 0;
    }
  }, [mood]);

  useEffect(() => {
    if (jumpTrigger > 0 && stateRef.current.mood === 'happy') {
      stateRef.current.jumpTime = 0;
    }
  }, [jumpTrigger]);

  useEffect(() => {
    if (isOpen && stateRef.current.mood === 'sad') {
      stateRef.current.sadIntroTime = 0;
    }
  }, [isOpen]);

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

    let pelvisBone = null;
    let chestBone = null;
    let headBone = null;
    let upperArmLBone = null;
    let forearmLBone = null;
    let upperArmRBone = null;
    let forearmRBone = null;
    let thighLBone = null;
    let shinLBone = null;
    let thighRBone = null;
    let shinRBone = null;

    const basePositions = {};
    const baseQuats = {};

    let modelRadius = 1;
    let modelCenter = new THREE.Vector3();
    let modelSize = new THREE.Vector3(1, 1.7, 1);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const blinkState = {
      isBlinking: false,
      progress: 0,
      duration: 0.16,
      timer: 0,
      next: 2.2,
    };

    const expr = {
      smile: 0,
      eyesWide: 0,
      browsRaised: 0,
      eyeRight: 0,
      eyeUp: 0,
      blinkBase: 0,
      sadBlend: 0,
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scene = new THREE.Scene();

    const width = container.clientWidth || 160;
    const height = container.clientHeight || 160;
    camera = new THREE.PerspectiveCamera(32, Math.max(width / Math.max(height, 1), 0.1), 0.01, 100);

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
      renderer.toneMappingExposure = 1.02;
      renderer.domElement.setAttribute('aria-label', 'Tabby 3D cart mascot');
      renderer.domElement.style.cursor = 'pointer';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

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
      } catch {
        // Fallback to directional lights only
      }
    };
    buildEnvironment();
    const unbindContextRecovery = bindWebGLContextRecovery(renderer, scene, buildEnvironment, () => {
      if (mascotModel && camera) renderer.render(scene, camera);
    });

    const keyLight = new THREE.DirectionalLight(0xfff5fa, 1.85);
    keyLight.position.set(-2.5, 4.5, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf0eaff, 0.8);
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
      const viewDistance = (modelRadius / Math.sin(Math.min(vfov, hfov) / 2)) * 0.82;

      const H_half = viewDistance * Math.tan(vfov / 2);
      const yOffset = Math.max(0, H_half - modelSize.y * 0.5 - 0.14);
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
            else if (name === 'Thigh.R' || name === 'ThighR') thighRBone = child;
            else if (name === 'Shin.R' || name === 'ShinR') shinRBone = child;
            return;
          }
          if (!child.isMesh) return;
          child.frustumCulled = false;
          if (child.morphTargetDictionary && child.morphTargetInfluences) {
            morphMeshes.push(child);
          }
        });

        mascotColors.applyToModel(mascotModel);

        mixer = new THREE.AnimationMixer(mascotModel);
        const rawIdleClip =
          gltf.animations.find((c) => c.name === 'Idle' || c.name === 'Hero_Idle') ||
          gltf.animations[0];
        if (rawIdleClip) {
          const cleanTracks = rawIdleClip.tracks.filter(
            (t) =>
              !t.name.includes('morphTarget') &&
              !t.name.endsWith('.weights') &&
              !t.name.includes('Arm') &&
              !t.name.includes('Forearm')
          );
          const cleanIdleClip = new THREE.AnimationClip(
            rawIdleClip.name,
            rawIdleClip.duration,
            cleanTracks
          );
          idleAction = mixer.clipAction(cleanIdleClip);
          idleAction.setLoop(THREE.LoopRepeat, Infinity);
          if (!prefersReducedMotion) idleAction.play();
        }

        const bounds = new THREE.Box3();
        const temporary = new THREE.Box3();
        if (mixer) {
          mixer.setTime(0);
          mascotModel.updateMatrixWorld(true);
        }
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
        if (bounds.isEmpty()) bounds.setFromObject(mascotModel);
        modelCenter = bounds.getCenter(new THREE.Vector3());
        modelSize = bounds.getSize(new THREE.Vector3());
        modelRadius = modelSize.length() * 0.5;

        [
          pelvisBone,
          chestBone,
          headBone,
          upperArmLBone,
          forearmLBone,
          upperArmRBone,
          forearmRBone,
          thighLBone,
          shinLBone,
          thighRBone,
          shinRBone,
        ]
          .filter(Boolean)
          .forEach((b) => {
            basePositions[b.name] = b.position.clone();
            baseQuats[b.name] = b.quaternion.clone();
          });

        mascotPivot = new THREE.Group();
        mascotPivot.position.copy(modelCenter);
        mascotModel.position.sub(modelCenter);
        mascotPivot.add(mascotModel);
        mascotPivot.rotation.y = -0.75; // Counteract native +43 deg turn so Tabby faces straight to screen
        scene.add(mascotPivot);

        updateCameraFraming();
        notifyModelRendered();
        startLoop();
      })
      .catch((err) => {
        console.warn('[CartMascot3D] Model load failed:', err);
      });

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.targetX = THREE.MathUtils.clamp(nx, -1, 1);
      pointer.targetY = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const onClick = () => {
      if (stateRef.current.mood === 'happy') {
        stateRef.current.jumpTime = 0;
      } else {
        stateRef.current.perkTime = 0;
      }
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    container.addEventListener('click', onClick);

    const resizeObserver = new ResizeObserver(() => updateCameraFraming());
    resizeObserver.observe(container);
    const unbindZoomDpr = bindZoomAwareDpr(renderer, () => {
      if (mascotModel && camera) renderer.render(scene, camera);
    });

    const timer = new AnimationTimer();
    let elapsed = 0;
    const qTemp = new THREE.Quaternion();
    const eTemp = new THREE.Euler();

    function startLoop() {
      if (animationFrameId !== null || isDisposed) return;
      timer.start();
      animationFrameId = requestAnimationFrame(animate);
    }

    function stopLoop() {
      timer.stop();
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    }

    function animate() {
      if (isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);
      const dt = Math.min(timer.getDelta(), 0.05);
      if (dt <= 0) return;
      elapsed += dt;

      if (mixer) mixer.update(dt);

      pointer.x += (pointer.targetX - pointer.x) * Math.min(1, dt * 6);
      pointer.y += (pointer.targetY - pointer.y) * Math.min(1, dt * 6);

      // Natural blinking
      blinkState.timer += dt;
      if (!blinkState.isBlinking && blinkState.timer >= blinkState.next) {
        blinkState.isBlinking = true;
        blinkState.progress = 0;
        blinkState.timer = 0;
        blinkState.next = 2.4 + Math.random() * 2.4;
      }
      let blinkWeight = 0;
      if (blinkState.isBlinking) {
        blinkState.progress += dt / blinkState.duration;
        if (blinkState.progress >= 1) {
          blinkState.isBlinking = false;
        } else {
          blinkWeight = Math.sin(blinkState.progress * Math.PI);
        }
      }

      const st = stateRef.current;
      const isSad = st.mood === 'sad';

      // Track sad intro: face straight at us for ~1.2s, then droop head down sadly
      let targetSad = 0;
      if (isSad) {
        st.sadIntroTime += dt;
        const droopProgress = THREE.MathUtils.clamp((st.sadIntroTime - 1.2) / 0.85, 0, 1);
        targetSad = droopProgress * droopProgress * (3 - 2 * droopProgress);
      }

      // Perk up briefly when clicked in sad mode
      let perkBlend = 0;
      if (st.perkTime >= 0) {
        st.perkTime += dt;
        if (st.perkTime > 1.1) {
          st.perkTime = -1;
        } else {
          perkBlend = Math.sin((st.perkTime / 1.1) * Math.PI);
        }
      }
      targetSad = Math.max(0, targetSad * (1 - perkBlend * 0.95));
      expr.sadBlend += (targetSad - expr.sadBlend) * Math.min(1, dt * 5.0);

      // Happy jump timeline (~1.05s total: 0.14 crouch -> 0.56 air jump -> 0.35 land)
      let jumpY = 0;
      let jumpAir = 0;
      let crouch = 0;
      if (st.jumpTime >= 0) {
        st.jumpTime += dt;
        const t = st.jumpTime;
        if (t < 0.14) {
          crouch = Math.sin((t / 0.14) * Math.PI * 0.5);
          jumpY = -0.05 * crouch;
        } else if (t < 0.7) {
          const p = (t - 0.14) / 0.56;
          jumpAir = Math.sin(p * Math.PI);
          jumpY = jumpAir * 0.32;
        } else if (t < 1.05) {
          const p = (t - 0.7) / 0.35;
          const bounce = Math.sin(p * Math.PI) * (1 - p);
          crouch = bounce * 0.45;
          jumpY = -0.04 * crouch;
        } else {
          st.jumpTime = -1;
        }
      }

      // Whole-body pivot jump, breathing & straight front orientation (-0.75 rad)
      if (mascotPivot) {
        const breath = isSad
          ? Math.sin(elapsed * 1.4) * 0.008
          : Math.sin(elapsed * 2.4) * 0.012;
        mascotPivot.position.y = modelCenter.y + jumpY + breath - expr.sadBlend * 0.02;
        const targetYaw = -0.75 + (isSad ? 0 : pointer.x * 0.14);
        mascotPivot.rotation.y += (targetYaw - mascotPivot.rotation.y) * Math.min(1, dt * 6);
        const targetPitch = isSad ? 0 : pointer.y * 0.06;
        mascotPivot.rotation.x += (targetPitch - mascotPivot.rotation.x) * Math.min(1, dt * 6);
      }

      // Chest lean: slumped slightly when sad, upright/bouncing when happy
      if (chestBone && baseQuats[chestBone.name]) {
        const chestPitch = expr.sadBlend * 0.16 - jumpAir * 0.08 + crouch * 0.1;
        eTemp.set(chestPitch, 0, 0, 'YXZ');
        qTemp.setFromEuler(eTemp);
        chestBone.quaternion.copy(baseQuats[chestBone.name]).multiply(qTemp);
      }

      // Head: faces straight at screen, lowers down when sad, tracks cursor gently when happy
      if (headBone && baseQuats[headBone.name]) {
        const sadSway = expr.sadBlend * Math.sin(elapsed * 1.3) * 0.035;
        const headPitch =
          expr.sadBlend * 0.42 - jumpAir * 0.1 + (isSad ? 0 : -pointer.y * 0.1);
        const headYaw = isSad ? sadSway : pointer.x * 0.14;
        eTemp.set(headPitch, headYaw, 0, 'YXZ');
        qTemp.setFromEuler(eTemp);
        headBone.quaternion.copy(baseQuats[headBone.name]).multiply(qTemp);
      }

      // Arms: raised happily during jump, relaxed resting otherwise
      if (upperArmLBone && upperArmRBone) {
        const armRaise = jumpAir * 0.95;
        eTemp.set(-armRaise * 0.6, 0, armRaise * 0.75, 'XYZ');
        qTemp.setFromEuler(eTemp);
        upperArmLBone.quaternion.copy(REST_ARM_L_QUAT).multiply(qTemp);

        eTemp.set(-armRaise * 0.6, 0, -armRaise * 0.75, 'XYZ');
        qTemp.setFromEuler(eTemp);
        upperArmRBone.quaternion.copy(REST_ARM_R_QUAT).multiply(qTemp);
      }
      if (forearmLBone && forearmRBone) {
        forearmLBone.quaternion.copy(REST_FOREARM_L_QUAT);
        forearmRBone.quaternion.copy(REST_FOREARM_R_QUAT);
      }

      // Legs: subtle bend during crouch/jump
      if (thighLBone && baseQuats[thighLBone.name] && thighRBone && baseQuats[thighRBone.name]) {
        const kneeBend = crouch * 0.35 + jumpAir * 0.25;
        eTemp.set(-kneeBend, 0, 0, 'XYZ');
        qTemp.setFromEuler(eTemp);
        thighLBone.quaternion.copy(baseQuats[thighLBone.name]).multiply(qTemp);
        thighRBone.quaternion.copy(baseQuats[thighRBone.name]).multiply(qTemp);
      }
      if (shinLBone && baseQuats[shinLBone.name] && shinRBone && baseQuats[shinRBone.name]) {
        const shinBend = crouch * 0.55 + jumpAir * 0.45;
        eTemp.set(shinBend, 0, 0, 'XYZ');
        qTemp.setFromEuler(eTemp);
        shinLBone.quaternion.copy(baseQuats[shinLBone.name]).multiply(qTemp);
        shinRBone.quaternion.copy(baseQuats[shinRBone.name]).multiply(qTemp);
      }

      // Facial expressions: look straight at us initially, invert mouth (-0.75) when head drops sad, bright smile when happy
      const targetSmile = isSad
        ? THREE.MathUtils.lerp(0.18, -0.75, expr.sadBlend)
        : jumpAir > 0.05
        ? 0.92
        : 0.72;
      const targetEyesWide = isSad
        ? THREE.MathUtils.lerp(0.25, 0.0, expr.sadBlend) + perkBlend * 0.35
        : jumpAir * 0.45 + 0.35;
      const targetBrows = isSad
        ? THREE.MathUtils.lerp(0.2, 0.0, expr.sadBlend) + perkBlend * 0.35
        : jumpAir * 0.5 + 0.35;
      const targetEyeRight = isSad ? 0.0 : Math.max(0, pointer.x * 0.12);
      const targetEyeUp = isSad ? 0.0 : Math.max(0, pointer.y * 0.12);
      const targetBlinkBase = expr.sadBlend * 0.28;

      expr.smile += (targetSmile - expr.smile) * Math.min(1, dt * 8);
      expr.eyesWide += (targetEyesWide - expr.eyesWide) * Math.min(1, dt * 8);
      expr.browsRaised += (targetBrows - expr.browsRaised) * Math.min(1, dt * 8);
      expr.eyeRight += (targetEyeRight - expr.eyeRight) * Math.min(1, dt * 8);
      expr.eyeUp += (targetEyeUp - expr.eyeUp) * Math.min(1, dt * 8);
      expr.blinkBase += (targetBlinkBase - expr.blinkBase) * Math.min(1, dt * 6);

      const totalBlink = THREE.MathUtils.clamp(expr.blinkBase + blinkWeight, 0, 1);

      for (const mesh of morphMeshes) {
        if (!mesh.morphTargetDictionary || !mesh.morphTargetInfluences) continue;
        const dict = mesh.morphTargetDictionary;
        const infl = mesh.morphTargetInfluences;
        if (dict['Blink'] !== undefined) infl[dict['Blink']] = totalBlink;
        if (dict['Look_Right'] !== undefined) infl[dict['Look_Right']] = THREE.MathUtils.clamp(expr.eyeRight, 0, 1);
        if (dict['Look_Up'] !== undefined) infl[dict['Look_Up']] = THREE.MathUtils.clamp(expr.eyeUp, 0, 1);
        if (dict['Eyes_Wide'] !== undefined) infl[dict['Eyes_Wide']] = expr.eyesWide;
        if (dict['Brows_Raised'] !== undefined) infl[dict['Brows_Raised']] = expr.browsRaised;
        if (dict['Smile_Open'] !== undefined) infl[dict['Smile_Open']] = expr.smile;
      }

      if (!document.hidden && isOpen) renderer.render(scene, camera);
    }

    return () => {
      isDisposed = true;
      stopLoop();
      window.removeEventListener('mousemove', onPointerMove);
      container.removeEventListener('click', onClick);
      resizeObserver.disconnect();
      unbindZoomDpr();
      unbindContextRecovery();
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
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="tb-cart-mascot-canvas"
      title={mood === 'sad' ? 'Tap Tabby to say hi' : 'Tap Tabby for a happy jump'}
    />
  );
}

export default memo(CartMascot3D);
