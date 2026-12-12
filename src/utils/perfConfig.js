let cachedConfig = null;

export function getPerfConfig() {
  if (cachedConfig) return cachedConfig;
  if (typeof window === 'undefined') {
    cachedConfig = { perfEnabled: false, dprOverride: null };
    return cachedConfig;
  }

  const params = new URLSearchParams(window.location.search);
  const perfEnabled = params.get('perf') === 'true';
  const rawDpr = parseFloat(params.get('dpr') || '');
  const dprOverride = Number.isFinite(rawDpr) && rawDpr > 0 && rawDpr <= 4 ? rawDpr : null;

  cachedConfig = { perfEnabled, dprOverride };
  return cachedConfig;
}

export function isMobileViewport() {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth <= 900 ||
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches)
  );
}

export function getEffectiveDpr(isMobile = isMobileViewport()) {
  if (typeof window === 'undefined') return 1;
  const { dprOverride } = getPerfConfig();
  const deviceDpr = window.devicePixelRatio || 1;
  const cap = dprOverride ?? (isMobile ? 2.0 : 1.5);
  return Math.min(deviceDpr, cap);
}

/**
 * Keeps WebGL canvas crisp during mobile pinch-zoom by scaling pixel ratio
 * with visualViewport.scale (within safe GPU buffer bounds) and reverting when zoomed out.
 */
export function bindZoomAwareDpr(renderer, container, isMobile, onResize) {
  if (typeof window === 'undefined' || !renderer || !container) return () => {};

  const maxBufferDim = isMobile ? 2048 : 4096;
  let lastScale = window.visualViewport?.scale || 1;
  let lastAppliedDpr = getEffectiveDpr(isMobile);

  const applyDpr = (force = false) => {
    const baseDpr = getEffectiveDpr(isMobile);
    const zoomScale = Math.max(1, window.visualViewport?.scale || 1);
    const w = Math.max(1, container.clientWidth || 1);
    const h = Math.max(1, container.clientHeight || 1);
    const maxSafeDpr = Math.min(3.5, maxBufferDim / Math.max(w, h));
    const nextDpr = Math.min(baseDpr * zoomScale, maxSafeDpr);

    if (!force && Math.abs(nextDpr - lastAppliedDpr) < 0.05) return;
    lastAppliedDpr = nextDpr;
    renderer.setPixelRatio(nextDpr);
    if (onResize) onResize();
  };

  applyDpr(true);

  const vv = window.visualViewport;
  if (!vv) return () => {};

  const handleViewportResize = () => {
    const nextScale = vv.scale || 1;
    if (Math.abs(nextScale - lastScale) < 0.02) return;
    lastScale = nextScale;
    applyDpr();
  };

  vv.addEventListener('resize', handleViewportResize, { passive: true });
  return () => vv.removeEventListener('resize', handleViewportResize);
}

/**
 * Prevents permanent black materials/textures after mobile WebGL context loss
 * by rebuilding the environment and marking all scene textures & materials dirty.
 */
export function bindWebGLContextRecovery(renderer, scene, rebuildEnv, onRestore) {
  const canvas = renderer?.domElement;
  if (!canvas) return () => {};

  const handleLost = (e) => {
    e.preventDefault();
  };

  const handleRestored = () => {
    try {
      rebuildEnv?.();
    } catch {
      // Ignore fallback env errors
    }
    scene?.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of ['map', 'normalMap', 'roughnessMap', 'clearcoatNormalMap']) {
          if (mat[key]) mat[key].needsUpdate = true;
        }
        mat.needsUpdate = true;
      }
    });
    onRestore?.();
  };

  canvas.addEventListener('webglcontextlost', handleLost);
  canvas.addEventListener('webglcontextrestored', handleRestored);
  return () => {
    canvas.removeEventListener('webglcontextlost', handleLost);
    canvas.removeEventListener('webglcontextrestored', handleRestored);
  };
}

export function observeElementVisibility(el, onChange, rootMargin = '80px 0px') {
  if (!el || typeof IntersectionObserver === 'undefined') {
    onChange(true);
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]) onChange(entries[0].isIntersecting);
    },
    { rootMargin }
  );

  observer.observe(el);
  return () => observer.disconnect();
}
