import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import face from '../assets/images/tabby-face.webp';

const TURN_DURATION = 0.65;
const END_TIME = 2.5 + TURN_DURATION;
const HOLD_TIME = 2.5; // Wink has reopened; stop before the authored duck-out.

function TabbyLauncher3D({ replayTrigger = 0 }) {
  const mountRef = useRef(null);
  const replayFnRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = mountRef.current;
    let disposed = false, renderer, environment, mixer, model, frame = 0, elapsed = 0, last = 0;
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
    const tick = (now) => {
      if (disposed || document.hidden || !host.clientWidth || !host.clientHeight) { last = 0; return; }
      elapsed += last ? Math.min((now - last) / 1000, .05) : 0;
      last = now;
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
    window.addEventListener('thirdbiome-loading-done', loadingDone);
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setClearColor(0, 0);
      host.appendChild(renderer.domElement);
      const pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      environment = pmrem.fromScene(room);
      scene.environment = environment.texture;
      room.dispose(); pmrem.dispose();
      scene.add(new THREE.HemisphereLight(0xffffff, 0xc5b4d5, 1.2));
      const light = new THREE.DirectionalLight(0xffffff, 2);
      light.position.set(2, 3, 5); scene.add(light);
      resize();
      const gltfLoader = new GLTFLoader();
      gltfLoader.setMeshoptDecoder(MeshoptDecoder);
      gltfLoader.load('/mascot-model/Dobby_Circle_Peek_Wink.glb', (gltf) => {
        if (disposed) { disposeModel(gltf.scene); return; }
        model = gltf.scene;
        // Match the pink resin and violet headband in the launcher reference.
        model.traverse(object => {
          if (!object.isMesh) return;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => {
            if (material.name.includes('Outer_Coating')) {
              material.color.setRGB(0.9568627450980393, 0.49411764705882355, 0.6823529411764706);
              material.transparent = true;
              material.opacity = 0.45;
              material.side = THREE.FrontSide;
              material.depthWrite = false;
              material.roughness = 0.22;
              object.renderOrder = 1;
            } else if (['Original_Character_Colours', 'Soft_Pink_Inner_Core'].includes(material.name)) {
              material.color.setRGB(0.9568627450980393, 0.49411764705882355, 0.6823529411764706);
              material.roughness = 0.28;
            }
            material.envMapIntensity = 0.8;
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
        begin();
      }, undefined, (error) => { host.dataset.error = String(error); });
    } catch (error) { host.dataset.error = String(error); }
    return () => {
      disposed = true; replayFnRef.current = null; cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('thirdbiome-loading-done', loadingDone);
      document.removeEventListener('visibilitychange', visibility);
      mixer?.stopAllAction();
      if (model) { mixer?.uncacheRoot(model); disposeModel(model); }
      environment?.dispose(); renderer?.dispose(); renderer?.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (replayTrigger > 0) replayFnRef.current?.();
  }, [replayTrigger]);

  return <span className={`tabby-launcher-model${ready ? ' is-ready' : ''}`} aria-hidden="true">
    <img className="tabby-launcher-fallback" src={face} alt="" />
    <span className="tabby-launcher-canvas" ref={mountRef} />
  </span>;
}
export default memo(TabbyLauncher3D);
