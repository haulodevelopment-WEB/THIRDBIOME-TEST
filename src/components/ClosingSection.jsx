import { memo, useRef, Suspense, lazy } from 'react';
import { ArrowRightIcon, ArrowUpRightIcon } from './ArrowIcon.jsx';
import packImage from '../assets/images/biome-balance-pack.webp';
import './closing-section.css';
import { useNearViewport } from '../utils/useNearViewport.js';

const TransitMascot3D = lazy(() => import('./TransitMascot3D.jsx'));

function ClosingSection() {
  const sectionRef = useRef(null);
  const isNearViewport = useNearViewport(sectionRef);
  const mascotTargetRef = useRef({
    x: 0.3,
    y: 0.52,
    phase: 'resting',
    dist: 0,
    activeCount: 0,
  });

  return (
    <section ref={sectionRef} className="closing-section" id="shop" aria-labelledby="closing-title">
      <div className="closing-inner">
        <div className="closing-visual">
          <div className="closing-pack-stage">
            <div className="closing-pack-wrap">
              <span className="closing-pack-shadow" aria-hidden="true" />
              <img
                className="closing-pack-img"
                src={packImage}
                alt="Third Biome — Biome Balance 30 Capsules bottle"
                loading="lazy"
              />
            </div>
            <div className="closing-mascot-3d" aria-hidden="true">
              <Suspense fallback={null}>
                {isNearViewport && <TransitMascot3D targetPosRef={mascotTargetRef} faceFront />}
              </Suspense>
              <span className="transit-mascot-shadow closing-mascot-shadow" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="closing-copy">
          <p className="section-kicker">16 / DAILY ROUTINE</p>
          <h2 id="closing-title">Meet your next daily routine.</h2>
          <p className="closing-description">
            Explore Biome Balance, its formulation, and how to use it.
          </p>
          <div className="closing-actions">
            <a className="closing-primary-btn" href="/products/biome-balance">
              Explore Biome Balance <span aria-hidden="true"><ArrowRightIcon /></span>
            </a>
            <a className="closing-secondary-link" href="#approach">
              Learn about Third Biome <span aria-hidden="true"><ArrowUpRightIcon /></span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(ClosingSection);
