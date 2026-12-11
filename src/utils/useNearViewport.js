import { useState, useEffect } from 'react';

/**
 * Tracks whether a section/element is within `rootMargin` of the viewport
 * so heavy WebGL 3D mascots mount only when nearby and dispose when far off-screen.
 */
export function useNearViewport(targetRef, rootMargin = '110% 0px') {
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const el = targetRef?.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsNear(entry.isIntersecting);
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [targetRef, rootMargin]);

  return isNear;
}
