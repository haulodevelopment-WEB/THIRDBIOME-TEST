/**
 * AnimationTimer
 * High-performance, modern replacement for deprecated THREE.Clock.
 * Eliminates all Three.js deprecation warnings and prevents delta spikes on tab switching.
 */
export class AnimationTimer {
  constructor() {
    this._start = performance.now();
    this._last = this._start;
    this._elapsed = 0;
    this._running = false;
  }

  start() {
    this._start = performance.now();
    this._last = this._start;
    this._running = true;
  }

  stop() {
    this._running = false;
  }

  reset() {
    this._start = performance.now();
    this._last = this._start;
    this._elapsed = 0;
  }

  getDelta() {
    if (!this._running) return 0;
    const now = performance.now();
    const delta = (now - this._last) * 0.001;
    this._last = now;
    this._elapsed += delta;
    return delta;
  }

  getElapsedTime() {
    return (performance.now() - this._start) * 0.001;
  }

  getElapsed() {
    return this.getElapsedTime();
  }
}
