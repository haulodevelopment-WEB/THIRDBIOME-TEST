import { memo, useCallback, useRef } from 'react';
import { ArrowUpRightIcon } from './ArrowIcon.jsx';
import frostedBg from '../assets/images/research-insights/gtb-frosted-bg-purple.jpg';
import stewardship from '../assets/images/research-insights/rweStewardship.jpg';
import calmer from '../assets/images/research-insights/rweCalmer.jpg';
import './research-insights.css';

function PanelContent({ frosted = false }) {
  return (
    <>
      <div className="research-insights-copy">
        <span className="research-insights-eyebrow">GTB™ DELIVERY TECHNOLOGY</span>
        {frosted ? (
          <p className="research-insights-h2" aria-hidden="true">From research<br />to <span>real-world<br className="research-insights-break" /> experiences.</span></p>
        ) : (
          <h2 id="research-insights-title" className="research-insights-h2">From research<br />to <span>real-world<br className="research-insights-break" /> experiences.</span></h2>
        )}
        <p className="research-insights-intro">Explore what the clinical study measured and what members shared through their check-ins.</p>
      </div>
      <div className="research-insights-delivery">
        <div className="research-insights-capsule" role={frosted ? undefined : 'img'} aria-label={frosted ? undefined : 'Illustrative capsule with a green upper shell and a dark lower half, matching the reference'}>
          <span className="research-insights-capsule-top" />
          <span className="research-insights-capsule-bottom" />
        </div>
        <div className="research-insights-callouts">
          <div><h3>Outer shell</h3><p>A protective delivery design intended to carry GTB™ through the upper digestive tract.</p></div>
          <div><h3>Inner formulation</h3><p>Glycerol tributyrate provides a source of butyrate for the cells lining the colon.</p></div>
        </div>
      </div>
      <div className="research-insights-study">
        <div className="research-insights-stat"><span>GTB ARM</span><p>Reported stool butyrate<br /><small>Change from baseline over 45 days</small></p><strong>+74%</strong></div>
        <p className="research-insights-meta">CTRI/2025/09/094597 · No placebo arm</p>
        {frosted ? (
          <span className="research-insights-cta">View the study <span aria-hidden="true"><ArrowUpRightIcon /></span></span>
        ) : (
          <a className="research-insights-cta" href="https://thirdbiome.com/evidence">View the study <span aria-hidden="true"><ArrowUpRightIcon /></span></a>
        )}
      </div>
    </>
  );
}

function ResearchInsightsSection() {
  const stageRef = useRef(null);

  const handleMouseMove = useCallback((e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    el.classList.add('is-hovered');
  }, []);

  const handleMouseLeave = useCallback(() => {
    stageRef.current?.classList.remove('is-hovered');
  }, []);

  return (
    <section className="research-insights-section" id="research-insights" aria-labelledby="research-insights-title">
      <div className="research-insights-inner">
        <p className="section-kicker">10 / RESEARCH &amp; REAL-WORLD INSIGHTS</p>
        <div
          ref={stageRef}
          className="research-insights-panel-stage"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className="research-insights-panel">
            <PanelContent />
          </div>
          <div
            className="research-insights-panel research-insights-panel--frosted"
            style={{ '--frosted-bg': `url(${frostedBg})` }}
            aria-hidden="true"
          >
            <PanelContent frosted />
          </div>
        </div>
        <div className="research-insights-cards">
          <article className="research-insights-card">
            <div className="research-insights-card-copy">
              <span className="research-insights-eyebrow">MEMBER CHECK-INS</span>
              <h3>Real-world<br />stewardship.</h3>
              <p>Experiences documented week by week across the Club’s 30-day cohorts.</p>
              <div className="research-insights-card-metric">
                <span>REPORTED LESS BLOATING</span>
                <strong>87%</strong>
              </div>
            </div>
            <img src={stewardship} alt="" loading="lazy" decoding="async" />
          </article>
          <article className="research-insights-card research-insights-card-lavender">
            <div className="research-insights-card-copy">
              <span className="research-insights-eyebrow">MEMBER EXPERIENCES</span>
              <h3>Felt calmer<br />digestion.</h3>
              <p>The brand reports that nine in ten members noticed a change by week two.</p>
              <div className="research-insights-card-metric">
                <span>BY WEEK 2</span>
                <strong>9/10</strong>
              </div>
            </div>
            <img src={calmer} alt="" loading="lazy" decoding="async" />
          </article>
        </div>
        <p className="research-insights-note">Member experiences are self-reported and separate from the clinical trial. They do not establish causality or guarantee individual results.</p>
      </div>
    </section>
  );
}
export default memo(ResearchInsightsSection);
