import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { bindZoomAwareDpr, getEffectiveDpr, isMobileViewport } from '../utils/perfConfig.js';
import { applyCleanEyeShader } from '../utils/applyHeroMascotColors.js';

const TURN_DURATION = 0.65;
const END_TIME = 2.5 + TURN_DURATION;
const HOLD_TIME = 2.5; // Wink has reopened; stop before the authored duck-out.

function TabbyLauncher3D({ replayTrigger = 0 }) {
  const mountRef = useRef(null);
  const replayFnRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [recoverNonce, setRecoverNonce] = useState(0);

  useEffect(() => {
    const host = mountRef.current;
    let disposed = false, renderer, environment, mixer, model, frame = 0, elapsed = 0, last = 0;
    let contextLostTimer = 0;
    let loaderFallbackTimer = 0;
    let started = false;
    let cameraTarget, frontPosition, restingPosition, headBone, headRest;
    const facialMeshes = [];
    const idleRotation = new THREE.Quaternion();
    const idleEuler = new THREE.Euler();
    let pageReady = !document.querySelector('.loading-screen');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-.5, .5, .5, -.5, .01, 100);
    const render = () => { if (renderer && model && !disposed) renderer.render(scene, camera); };
    const applyPose = (time) => {
      mixer.setTime(Math.min(time, HOLD_TIME));
      if (frontPosition) {
        const progress = THREE.MathUtils.clamp((time - HOLD_TIME) / TURN_DURATION, 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        camera.position.lerpVectors(frontPosition, restingPosition, eased);
        camera.lookAt(cameraTarget);
      }
      if (time > END_TIME && !reducedMotion.matches) {
        const idle = time - END_TIME;
        const fadeIn = Math.min(idle / 1.4, 1);
        const fade = fadeIn * fadeIn * (3 - 2 * fadeIn);
        // Slow, visible turns around the settled pose, with independent eye glances.
        if (headBone) {
          idleEuler.set(Math.sin(idle * .82) * .07 * fade,
            (-.14 + Math.sin(idle * .72) * .24) * fade, Math.sin(idle * .6) * .04 * fade);
          idleRotation.setFromEuler(idleEuler);
          headBone.quaternion.copy(headRest).multiply(idleRotation);
        }
        const blinkPhase = idle % 5.7;
        const blink = blinkPhase > 4.5 && blinkPhase < 4.78
          ? Math.sin((blinkPhase - 4.5) / .28 * Math.PI) : 0;
        facialMeshes.forEach(mesh => {
          const targets = mesh.morphTargetDictionary;
          const set = (name, value) => {
            if (targets[name] !== undefined) mesh.morphTargetInfluences[targets[name]] = value;
          };
          set('Look_Right', (.22 + Math.sin(idle * .98) * .38) * fade);
          set('Look_Up', (.2 + Math.sin(idle * .7) * .18) * fade);
          set('Blink', blink);
          set('Wink', 0);
        });
      }
    };
    const isMobileEnv = isMobileViewport();
    let lastIdleDraw = 0;
    const tick = (now) => {
      if (disposed || document.hidden) { last = 0; return; }
      if (!host.clientWidth || !host.clientHeight) {
        last = 0;
        frame = requestAnimationFrame(tick);
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, .05) : 0;
      elapsed += dt;
      last = now;
      // Throttle idle sway on mobile to ~24 fps so Sections 4-6 get full GPU headroom
      if (isMobileEnv && elapsed >= END_TIME && now - lastIdleDraw < 40) {
        frame = requestAnimationFrame(tick);
        return;
      }
      lastIdleDraw = now;
      applyPose(elapsed);
      render();
      host.dataset.animationTime = elapsed.toFixed(2);
      host.dataset.state = elapsed < END_TIME ? 'playing' : 'idle';
      frame = requestAnimationFrame(tick);
    };
    const begin = () => {
      if (!model || started || !pageReady) return;
      started = true;
      host.dataset.state = 'playing';
      setReady(true);
      if (reducedMotion.matches) {
        elapsed = END_TIME;
        applyPose(END_TIME);
        host.dataset.state = 'holding';
        render();
      } else if (!document.hidden) frame = requestAnimationFrame(tick);
    };
    const loadingDone = () => { pageReady = true; begin(); };
    replayFnRef.current = () => {
      if (!model || !started || disposed) return;
      elapsed = 0;
      last = 0;
      if (headBone && headRest) headBone.quaternion.copy(headRest);
      facialMeshes.forEach(mesh => {
        const targets = mesh.morphTargetDictionary;
        ['Look_Right', 'Look_Up', 'Blink', 'Wink'].forEach((name) => {
          if (targets[name] !== undefined) mesh.morphTargetInfluences[targets[name]] = 0;
        });
      });
      applyPose(0);
      host.dataset.state = 'playing';
      render();
      cancelAnimationFrame(frame);
      if (!document.hidden && !reducedMotion.matches) {
        frame = requestAnimationFrame(tick);
      }
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden && started && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      if (!renderer || !host.clientWidth || !host.clientHeight) return;
      renderer.setSize(host.clientWidth, host.clientHeight, false);
      render();
      if (started && !document.hidden && !reducedMotion.matches) {
        cancelAnimationFrame(frame); last = 0; frame = requestAnimationFrame(tick);
      }
    };
    const disposeModel = (root) => {
      const textures = new Set(), materials = new Set(), geometries = new Set();
      root?.traverse(obj => {
        if (obj.geometry) geometries.add(obj.geometry);
        for (const mat of (Array.isArray(obj.material) ? obj.material : [obj.material])) {
          if (!mat) continue;
          materials.add(mat);
          Object.values(mat).forEach(value => { if (value?.isTexture) textures.add(value); });
        }
      });
      textures.forEach(t => t.dispose()); materials.forEach(m => m.dispose()); geometries.forEach(g => g.dispose());
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('thirdbiome-loading-fading', loadingDone);
    window.addEventListener('thirdbiome-loading-done', loadingDone);
    loaderFallbackTimer = window.setTimeout(loadingDone, 1500);
    let onContextLost = null;
    let onContextRestored = null;
    let unbindZoomDpr = () => {};
    try {
      const isMobile = isMobileViewport();
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      unbindZoomDpr = bindZoomAwareDpr(renderer, host, isMobile, resize);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
      renderer.setClearColor(0, 0);
      const buildEnvironment = () => {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const room = new RoomEnvironment();
        const nextEnv = pmrem.fromScene(room, 0.04).texture;
        room.dispose();
        pmrem.dispose();
        if (environment) environment.dispose();
        environment = nextEnv;
        scene.environment = environment;
        scene.environmentIntensity = 0.85;
      };
      onContextLost = (e) => {
        e.preventDefault();
        cancelAnimationFrame(frame);
        last = 0;
        clearTimeout(contextLostTimer);
        contextLostTimer = window.setTimeout(() => {
          if (!disposed) setRecoverNonce((n) => n + 1);
        }, 600);
      };
      onContextRestored = () => {
        clearTimeout(contextLostTimer);
        if (disposed || !model) return;
        buildEnvironment();
        setReady(true);
        applyPose(elapsed);
        render();
        if (!document.hidden && !reducedMotion.matches) {
          cancelAnimationFrame(frame);
          last = 0;
          frame = requestAnimationFrame(tick);
        }
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
      host.appendChild(renderer.domElement);
      buildEnvironment();
      const keyLight = new THREE.DirectionalLight(0xfff5fa, 1.8);
      keyLight.position.set(-3, 5, 4);
      scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight(0xf0eaff, 0.75);
      fillLight.position.set(4, 2, 2);
      scene.add(fillLight);
      resize();
      const gltfLoader = new GLTFLoader();
      gltfLoader.setMeshoptDecoder(MeshoptDecoder);
      gltfLoader.load('/mascot-model/Dobby_Peek_Wink_Smooth_500KB.glb', (gltf) => {
        if (disposed) { disposeModel(gltf.scene); return; }
        model = gltf.scene;
        // Match the pink resin and violet headband in the launcher reference.
        model.traverse(object => {
          if (!object.isMesh) return;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => {
            if (material.name.includes('Outer_Coating')) {
              material.color.setRGB(0.9568627450980393, 0.49411764705882355, 0.6823529411764706);
              material.side = THREE.FrontSide;
              material.depthWrite = false;
              material.transparent = true;
              material.opacity = Math.min(material.opacity ?? 1, 0.25);
              object.renderOrder = 1;
              material.needsUpdate = true;
            } else if (['Original_Character_Colours', 'Soft_Pink_Inner_Core'].includes(material.name)) {
              material.color.setRGB(0.9568627450980393, 0.49411764705882355, 0.6823529411764706);
              if (material.name === 'Original_Character_Colours') {
                applyCleanEyeShader(material);
              }
            } else if (material.name === 'tripo_mat_21a432b4') {
              material.color.setRGB(0.596078431372549, 0.38823529411764707, 0.7725490196078432);
            }
          });
        });
        scene.add(model);
        mixer = new THREE.AnimationMixer(model);
        const clip = gltf.animations.find(a => a.name === 'Peek and Wink') || gltf.animations[0];
        if (!clip) { disposeModel(model); model = null; return; }
        mixer.clipAction(clip).play();
        mixer.setTime(HOLD_TIME);
        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model, true);
        const head = model.getObjectByName('Head');
        headBone = head;
        headRest = head?.quaternion.clone();
        model.traverse(object => {
          if (object.morphTargetDictionary && object.morphTargetInfluences) facialMeshes.push(object);
        });
        const center = head ? head.getWorldPosition(new THREE.Vector3()) : bounds.getCenter(new THREE.Vector3());
        const bottom = center.y - .08;
        const top = bounds.max.y + .045;
        const height = top - bottom;
        camera.left = -height / 2; camera.right = height / 2;
        camera.top = height / 2; camera.bottom = -height / 2;
        // View from slightly left and above so Tabby faces screen-right/down (4 o’clock).
        cameraTarget = new THREE.Vector3(center.x, (bottom + top) / 2, center.z);
        frontPosition = new THREE.Vector3(center.x, cameraTarget.y, bounds.max.z + 4);
        restingPosition = new THREE.Vector3(center.x - 1.15, cameraTarget.y + .35, bounds.max.z + 4);
        camera.position.copy(frontPosition);
        camera.lookAt(cameraTarget);
        camera.updateProjectionMatrix();
        mixer.setTime(0);
        render();
        setReady(true);
        begin();
      }, undefined, (error) => { host.dataset.error = String(error); });
    } catch (error) { host.dataset.error = String(error); }
    return () => {
      disposed = true; replayFnRef.current = null; cancelAnimationFrame(frame); observer.disconnect(); unbindZoomDpr();
      clearTimeout(contextLostTimer);
      clearTimeout(loaderFallbackTimer);
      window.removeEventListener('thirdbiome-loading-fading', loadingDone);
      window.removeEventListener('thirdbiome-loading-done', loadingDone);
      document.removeEventListener('visibilitychange', visibility);
      if (renderer?.domElement) {
        if (onContextLost) renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        if (onContextRestored) renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      }
      mixer?.stopAllAction();
      if (model) { mixer?.uncacheRoot(model); disposeModel(model); }
      environment?.dispose(); renderer?.dispose(); renderer?.domElement.remove();
    };
  }, [recoverNonce]);

  useEffect(() => {
    if (replayTrigger > 0) replayFnRef.current?.();
  }, [replayTrigger]);

  return <span className={`tabby-launcher-model${ready ? ' is-ready' : ''}`} aria-hidden="true">
    <span className="tabby-launcher-canvas" ref={mountRef} />
  </span>;
}
export default memo(TabbyLauncher3D);
