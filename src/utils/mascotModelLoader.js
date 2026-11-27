import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

const MODEL_PATHS = [
  '/mascot-model/mascot-journey-page.glb',
  'dist/mascot-model/mascot-journey-page.glb',
  './mascot-model/mascot-journey-page.glb',
  '/THIRDBIOME-demo/mascot-model/mascot-journey-page.glb',
  '/mascot-model/mascot.glb',
  'dist/mascot-model/mascot.glb',
];

const TRANSIT_MODEL_PATHS = [
  '/mascot-model/mascot-transit-page.glb',
  'dist/mascot-model/mascot-transit-page.glb',
  './mascot-model/mascot-transit-page.glb',
  '/THIRDBIOME-demo/mascot-model/mascot-transit-page.glb',
];

const COLON_MODEL_PATHS = [
  '/mascot-model/mascot-colon-page.glb',
  'dist/mascot-model/mascot-colon-page.glb',
  './mascot-model/mascot-colon-page.glb',
  '/THIRDBIOME-demo/mascot-model/mascot-colon-page.glb',
];

const BEAST_MODEL_PATHS = [
  '/mascot-model/mascot-beast.glb',
  'dist/mascot-model/mascot-beast.glb',
  './mascot-model/mascot-beast.glb',
  '/THIRDBIOME-demo/mascot-model/mascot-beast.glb',
];

let loaderInstance = null;
let cachedGltfPromise = null;
let cachedTransitGltfPromise = null;
let cachedColonGltfPromise = null;
let cachedBeastGltfPromise = null;

// Estimated model file sizes (in bytes) for accurate proportional download tracking
const MODEL_SIZES = {
  shared: 4.52 * 1024 * 1024,
  transit: 58.96 * 1024 * 1024,
  colon: 58.95 * 1024 * 1024,
};

const modelBytesLoaded = {
  shared: 0,
  transit: 0,
  colon: 0,
};

const totalExpectedBytes = MODEL_SIZES.shared + MODEL_SIZES.transit + MODEL_SIZES.colon;

// Track complete 3D model rendering across all sections
const renderedSections = new Set();
const renderListeners = new Set();
const progressListeners = new Set();

const ACTIVE_3D_SECTIONS = ['hero', 'journey', 'transit', 'colon'];

function computeOverallProgress() {
  const currentBytes = modelBytesLoaded.shared + modelBytesLoaded.transit + modelBytesLoaded.colon;
  const downloadFraction = Math.min(1, currentBytes / totalExpectedBytes);

  // Download phase: maps 15% -> 80% (65% range)
  const downloadPart = 15 + downloadFraction * 65;

  // Render phase: 4 sections ('hero', 'journey', 'transit', 'colon')
  // Each rendered section contributes 5% (up to 20%), bringing total to 100%
  const renderedCount = ACTIVE_3D_SECTIONS.filter((s) => renderedSections.has(s)).length;
  const renderPart = (renderedCount / ACTIVE_3D_SECTIONS.length) * 20;

  let total = Math.round(downloadPart + renderPart);

  // CRITICAL REQUIREMENT: Progress cannot hit 100% until ALL 3D models have completed rendering!
  if (renderedCount < ACTIVE_3D_SECTIONS.length) {
    total = Math.min(total, 95);
  } else {
    total = 100;
  }

  return Math.max(15, Math.min(100, total));
}

function emitProgress() {
  const progress = computeOverallProgress();
  const renderedCount = ACTIVE_3D_SECTIONS.filter((s) => renderedSections.has(s)).length;
  progressListeners.forEach((callback) => {
    try {
      callback(progress, renderedCount, new Set(renderedSections));
    } catch (e) {
      console.warn('[mascotModelLoader] progressListener error:', e);
    }
  });
}

/**
 * Notifies the loader system that a specific section's 3D model has fully loaded,
 * compiled its shaders, and rendered its initial frame to the GPU buffer.
 *
 * @param {'hero' | 'journey' | 'transit' | 'colon'} sectionKey
 */
export function notifyModelRendered(sectionKey) {
  if (!renderedSections.has(sectionKey)) {
    renderedSections.add(sectionKey);
    emitProgress();
    renderListeners.forEach((callback) => {
      try {
        callback(renderedSections.size, new Set(renderedSections));
      } catch (e) {
        console.warn('[mascotModelLoader] listener error:', e);
      }
    });
  }
}

/**
 * Subscribes to model render progress updates.
 *
 * @param {(count: number, sections: Set<string>) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export function onModelRenderProgress(callback) {
  renderListeners.add(callback);
  callback(renderedSections.size, new Set(renderedSections));
  return () => {
    renderListeners.delete(callback);
  };
}

/**
 * Subscribes to combined download and render progress (0% - 100%).
 *
 * @param {(progress: number, renderedCount: number, sections: Set<string>) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export function onLoadingProgress(callback) {
  progressListeners.add(callback);
  const current = computeOverallProgress();
  const renderedCount = ACTIVE_3D_SECTIONS.filter((s) => renderedSections.has(s)).length;
  callback(current, renderedCount, new Set(renderedSections));
  return () => {
    progressListeners.delete(callback);
  };
}

export function areAllModelsRendered() {
  return ACTIVE_3D_SECTIONS.every((s) => renderedSections.has(s));
}

function getLoader() {
  if (!loaderInstance) {
    loaderInstance = new GLTFLoader();
    loaderInstance.setMeshoptDecoder(MeshoptDecoder);
  }
  return loaderInstance;
}

/**
 * Loads the shared mascot GLB model once and caches it in memory.
 * Subsequent calls immediately return cloned scenes via SkeletonUtils.clone,
 * preventing duplicate network requests, duplicate parsing, and reducing memory usage.
 */
export async function loadSharedMascotModel() {
  if (!cachedGltfPromise) {
    cachedGltfPromise = (async () => {
      const loader = getLoader();
      let lastError = null;

      for (const path of MODEL_PATHS) {
        try {
          const gltf = await new Promise((resolve, reject) => {
            loader.load(
              path,
              (res) => {
                modelBytesLoaded.shared = MODEL_SIZES.shared;
                emitProgress();
                resolve(res);
              },
              (xhr) => {
                if (xhr && xhr.loaded) {
                  const total = xhr.total > 0 ? xhr.total : MODEL_SIZES.shared;
                  modelBytesLoaded.shared = Math.min(MODEL_SIZES.shared, (xhr.loaded / total) * MODEL_SIZES.shared);
                  emitProgress();
                }
              },
              reject
            );
          });
          return gltf;
        } catch (err) {
          lastError = err;
        }
      }
      throw lastError || new Error('Failed to load mascot GLB from all candidate paths');
    })();
  }

  const baseGltf = await cachedGltfPromise;

  // Return a cloned scene graph with cloned animations for independent playback and bone manipulation
  const clonedScene = SkeletonUtils.clone(baseGltf.scene);
  const clonedAnimations = baseGltf.animations.map((clip) => clip.clone());

  return {
    scene: clonedScene,
    animations: clonedAnimations,
  };
}

/**
 * Loads the Colon section mascot GLB model (/mascot-model/mascot-colon-page.glb)
 * containing updated materials, textures, and custom animations.
 */
export async function loadColonMascotModel() {
  if (!cachedColonGltfPromise) {
    cachedColonGltfPromise = (async () => {
      const loader = getLoader();
      let lastError = null;

      for (const path of COLON_MODEL_PATHS) {
        try {
          const gltf = await new Promise((resolve, reject) => {
            loader.load(
              path,
              (res) => {
                modelBytesLoaded.colon = MODEL_SIZES.colon;
                emitProgress();
                resolve(res);
              },
              (xhr) => {
                if (xhr && xhr.loaded) {
                  const total = xhr.total > 0 ? xhr.total : MODEL_SIZES.colon;
                  modelBytesLoaded.colon = Math.min(MODEL_SIZES.colon, (xhr.loaded / total) * MODEL_SIZES.colon);
                  emitProgress();
                }
              },
              reject
            );
          });
          return gltf;
        } catch (err) {
          lastError = err;
        }
      }
      throw lastError || new Error('Failed to load colon mascot GLB from all candidate paths');
    })();
  }

  const baseGltf = await cachedColonGltfPromise;

  const clonedScene = SkeletonUtils.clone(baseGltf.scene);
  const clonedAnimations = baseGltf.animations.map((clip) => clip.clone());

  return {
    scene: clonedScene,
    animations: clonedAnimations,
  };
}

/**
 * Loads the Transit section mascot GLB model (/mascot-model/mascot-transit-page.glb)
 * containing updated materials, textures, and custom animations.
 */
export async function loadTransitMascotModel() {
  if (!cachedTransitGltfPromise) {
    cachedTransitGltfPromise = (async () => {
      const loader = getLoader();
      let lastError = null;

      for (const path of TRANSIT_MODEL_PATHS) {
        try {
          const gltf = await new Promise((resolve, reject) => {
            loader.load(
              path,
              (res) => {
                modelBytesLoaded.transit = MODEL_SIZES.transit;
                emitProgress();
                resolve(res);
              },
              (xhr) => {
                if (xhr && xhr.loaded) {
                  const total = xhr.total > 0 ? xhr.total : MODEL_SIZES.transit;
                  modelBytesLoaded.transit = Math.min(MODEL_SIZES.transit, (xhr.loaded / total) * MODEL_SIZES.transit);
                  emitProgress();
                }
              },
              reject
            );
          });
          return gltf;
        } catch (err) {
          lastError = err;
        }
      }
      throw lastError || new Error('Failed to load transit mascot GLB from all candidate paths');
    })();
  }

  const baseGltf = await cachedTransitGltfPromise;

  const clonedScene = SkeletonUtils.clone(baseGltf.scene);
  const clonedAnimations = baseGltf.animations.map((clip) => clip.clone());

  return {
    scene: clonedScene,
    animations: clonedAnimations,
  };
}

/**
 * Loads the new Beast mascot GLB model (/mascot-model/mascot-beast.glb)
 * for the interactive character evolution sequence.
 */
export async function loadBeastMascotModel() {
  if (!cachedBeastGltfPromise) {
    cachedBeastGltfPromise = (async () => {
      const loader = getLoader();
      let lastError = null;

      for (const path of BEAST_MODEL_PATHS) {
        try {
          const gltf = await new Promise((resolve, reject) => {
            loader.load(path, resolve, undefined, reject);
          });
          return gltf;
        } catch (err) {
          lastError = err;
        }
      }
      throw lastError || new Error('Failed to load beast mascot GLB from all candidate paths');
    })();
  }

  const baseGltf = await cachedBeastGltfPromise;

  const clonedScene = SkeletonUtils.clone(baseGltf.scene);
  const clonedAnimations = baseGltf.animations.map((clip) => clip.clone());

  return {
    scene: clonedScene,
    animations: clonedAnimations,
  };
}
