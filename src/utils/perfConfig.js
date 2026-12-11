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
  const cap = dprOverride ?? (isMobile ? 1.0 : 1.5);
  return Math.min(deviceDpr, cap);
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
