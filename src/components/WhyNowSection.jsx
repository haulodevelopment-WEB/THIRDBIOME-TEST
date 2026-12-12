import { memo, useEffect, useRef } from 'react';
import { ArrowRightIcon } from './ArrowIcon.jsx';
import gutVideo from '../assets/videos/why-now.mp4';
import './why-now.css';

function WhyNowSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false;
    const update = () => {
      if (visible && !reducedMotion && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, { threshold: 0.15 });
    observer.observe(sectionRef.current);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); video.pause(); };
  }, []);

  return (
    <section className="why-now-section" id="why-now" aria-labelledby="why-now-title" ref={sectionRef}>
      <div className="why-now-inner">
        <div className="why-now-copy">
          <p className="section-kicker">03 / WHY NOW</p>
          <h2 id="why-now-title">Gut care <span>evolves</span><br />with each<br />generation.</h2>
          <p className="section-description">You don’t eat like your grandparents did, the diet, the pace, the food groups, it’s all changed. But your gut still runs on ancient wiring. It needs a modern, measurable tool to keep up.</p>
          <a className="why-now-cta" href="#how-it-works">See how it works <span aria-hidden="true"><ArrowRightIcon /></span></a>
        </div>
        <div className="why-now-media">
          <video ref={videoRef} src={gutVideo} muted loop playsInline preload="metadata" aria-label="Translucent human torso with a glowing digestive system" />
        </div>
      </div>
    </section>
  );
}
export default memo(WhyNowSection);
