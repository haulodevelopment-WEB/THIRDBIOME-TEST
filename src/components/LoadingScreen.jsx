import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import brandLogo from '../assets/images/Brand-LOGO.webp';
import { FluidTyping } from './fluid-typing';
import {
  loadSharedMascotModel,
  loadTransitMascotModel,
  loadColonMascotModel,
  onLoadingProgress,
  onModelRenderProgress,
  areAllModelsRendered,
} from '../utils/mascotModelLoader.js';
import { liquidGlass } from '../utils/liquid-glass.js';

function LoadingScreen() {
  const [targetProgress, setTargetProgress] = useState(15);
  const [displayProgress, setDisplayProgress] = useState(15);
  const [isFading, setIsFading] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [isReadyToFinish, setIsReadyToFinish] = useState(false);
  const progressTrackRef = useRef(null);

  // Smooth lerp ticker to ensure continuous fluid progression of the progress bar
  useEffect(() => {
    let animId;
    const tick = () => {
      setDisplayProgress((prev) => {
        if (prev < targetProgress) {
          const delta = targetProgress - prev;
          const step = Math.max(1, Math.ceil(delta * 0.15));
          return Math.min(targetProgress, prev + step);
        }
        return prev;
      });
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [targetProgress]);

  const handleFinish = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.__THIRD_BIOME_LOADED__ = true;
    }
    setTargetProgress(100);
    setDisplayProgress(100);
    setIsFading(true);
    window.dispatchEvent(new CustomEvent('thirdbiome-loading-fading'));
    setTimeout(() => {
      setIsDone(true);
      window.dispatchEvent(new CustomEvent('thirdbiome-loading-done'));
    }, 650);
  }, []);

  useEffect(() => {
    // Apply liquid glass optical refraction to the progress track
    let glassInstance = null;
    if (progressTrackRef.current) {
      glassInstance = liquidGlass(progressTrackRef.current, {
        scale: -90,
        chroma: 5,
        border: 0.08,
        mapBlur: 10,
        blur: 3,
        saturate: 1.5,
      });
    }

    // Subscribe to real-time model downloading and GPU render progress
    const unsubscribeProgress = onLoadingProgress((calculatedProgress, renderedCount) => {
      setTargetProgress((prev) => Math.max(prev, calculatedProgress));
      if (areAllModelsRendered() || renderedCount >= 4) {
        setTargetProgress(100);
        setIsReadyToFinish(true);
      }
    });

    const unsubscribeRender = onModelRenderProgress((renderedCount) => {
      if (areAllModelsRendered() || renderedCount >= 4) {
        setTargetProgress(100);
        setIsReadyToFinish(true);
      }
    });

    // Preload shared, transit, and colon mascot models in parallel
    loadSharedMascotModel().catch(() => {});
    loadTransitMascotModel().catch(() => {});
    loadColonMascotModel().catch(() => {});

    // Safety fallback (25s) so page never hangs indefinitely in offline/restricted environments
    const safetyTimeout = setTimeout(() => {
      setTargetProgress(100);
      setIsReadyToFinish(true);
    }, 25000);

    return () => {
      unsubscribeProgress();
      unsubscribeRender();
      clearTimeout(safetyTimeout);
      if (glassInstance) glassInstance.destroy();
    };
  }, []);

  // Complete loading screen ONLY after all 3D models in the website have rendered and progress bar reached 100%
  useEffect(() => {
    if (displayProgress >= 100 && isReadyToFinish) {
      let fadeTimer = null;
      let doneTimer = null;

      if (typeof window !== 'undefined') {
        window.__THIRD_BIOME_LOADED__ = true;
      }

      fadeTimer = setTimeout(() => {
        setIsFading(true);
        window.dispatchEvent(new CustomEvent('thirdbiome-loading-fading'));
        doneTimer = setTimeout(() => {
          setIsDone(true);
          window.dispatchEvent(new CustomEvent('thirdbiome-loading-done'));
        }, 650);
      }, 380);

      return () => {
        if (fadeTimer) clearTimeout(fadeTimer);
        if (doneTimer) clearTimeout(doneTimer);
      };
    }
  }, [displayProgress, isReadyToFinish]);

  if (isDone) return null;

  return (
    <div
      className={`loading-screen ${isFading ? 'is-fading' : ''}`}
      aria-label="Loading Third Biome website"
      role="progressbar"
      aria-valuenow={displayProgress}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      {/* Top Controls: Skip Button */}
      <div
        style={{
          position: 'absolute',
          top: 'clamp(14px, 2.8vh, 28px)',
          right: 'clamp(16px, 4vw, 32px)',
          zIndex: 20,
        }}
      >
        <button
          type="button"
          onClick={handleFinish}
          style={{
            background: 'rgba(255, 255, 255, 0.45)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.65)',
            borderRadius: '24px',
            padding: '8px 18px',
            fontFamily: 'inherit',
            fontSize: '13px',
            fontWeight: 600,
            color: '#2d184a',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.75)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.45)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          Skip Intro →
        </button>
      </div>

      <div className="loading-brand-header">
        <div className="loading-brand-row">
          <img
            src={brandLogo}
            alt=""
            aria-hidden="true"
            className="loading-brand-logo"
          />
          <span className="loading-brand-name">THIRD BIOME</span>
        </div>
        <p className="loading-brand-tagline">Gut Health. Redefined.</p>
      </div>

      {/* Background Fluid Typing with interactive ripples and centered text */}
      <div className="loading-fluid-bg">
        <FluidTyping
          text={["Third biome"]}
          theme="light"
          loop={false}
          cursor={false}
          introWave={false}
        />
      </div>

      {/* Background Fluid Typing with interactive ripples and centered text */}
      <div className="loading-fluid-bg">
        <FluidTyping
          text={["Third biome"]}
          theme="light"
          loop={false}
          cursor={false}
          introWave={false}
        />
      </div>

      <div className="loading-content-overlay" style={{ zIndex: 12, pointerEvents: 'none' }}>
        <p className="loading-status-text">
          {displayProgress >= 100 ? 'All assets ready' : 'Loading your gut journey...'}
        </p>
        <div className="loading-progress-container" style={{ pointerEvents: 'auto' }}>
          <div
            ref={progressTrackRef}
            className="loading-progress-track"
          >
            <div
              className="loading-progress-fill"
              style={{ width: `${displayProgress}%` }}
            />
          </div>
          <span className="loading-progress-percent">{displayProgress}%</span>
        </div>
      </div>
    </div>
  );
}

export default memo(LoadingScreen);
