import { memo, useEffect, useState } from 'react';
import { getPerfConfig, getEffectiveDpr } from '../utils/perfConfig.js';

function PerfOverlay() {
  const { perfEnabled } = getPerfConfig();
  const [stats, setStats] = useState({ fps: 60, frameMs: 16.7 });

  useEffect(() => {
    if (!perfEnabled) return;
    let rafId = 0;
    let frames = 0;
    let lastSample = performance.now();

    const loop = (now) => {
      frames += 1;
      const elapsed = now - lastSample;
      if (elapsed >= 500) {
        const fps = Math.round((frames * 1000) / elapsed);
        const frameMs = +(elapsed / frames).toFixed(1);
        setStats({ fps, frameMs });
        frames = 0;
        lastSample = now;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [perfEnabled]);

  if (!perfEnabled) return null;

  const dpr = getEffectiveDpr().toFixed(2);
  const color = stats.fps >= 55 ? '#86efac' : stats.fps >= 40 ? '#fde047' : '#fca5a5';

  return (
    <div
      style={{
        position: 'fixed',
        left: '12px',
        bottom: '12px',
        zIndex: 99999,
        pointerEvents: 'none',
        padding: '6px 10px',
        borderRadius: '10px',
        background: 'rgba(18, 18, 26, 0.84)',
        color: '#f8fafc',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: '11.5px',
        lineHeight: 1.35,
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
      }}
      aria-hidden="true"
    >
      <div style={{ color, fontWeight: 700 }}>
        {stats.fps} FPS · {stats.frameMs} ms
      </div>
      <div style={{ opacity: 0.8 }}>DPR {dpr}</div>
    </div>
  );
}

export default memo(PerfOverlay);
