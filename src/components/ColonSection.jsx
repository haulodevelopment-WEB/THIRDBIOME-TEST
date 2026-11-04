import React from 'react';
import colon from '../assets/images/colon-section-art-clean.png';
import capsule from '../assets/images/green-capsule.png';
import mascot from '../assets/images/mascot.png';

export default function ColonSection() {
  return (
    <section className="journey-section colon-section" id="science" aria-labelledby="colon-title">
      <div className="journey-copy colon-copy">
        <p className="section-kicker">05 / WHERE IT MATTERS</p>
        <h2 id="colon-title">Right where<br />it matters.</h2>
        <p className="journey-description">Inside your colon, butyrate helps fuel the cells that form your gut lining.</p>
        <div className="journey-progress" aria-label="Journey complete: colon, step 3 of 3">
          <div className="journey-progress-heading"><strong>Follow the journey</strong><span>03 / 03</span></div>
          <div className="journey-progress-bars" aria-hidden="true"><span className="is-complete" /><span className="is-complete" /><span className="is-current" /></div>
          <div className="journey-stops"><span>Stomach</span><span>Transit</span><span className="is-active">Colon</span></div>
        </div>
      </div>
      <div className="colon-art" aria-hidden="true">
        <img className="colon-system-art" src={colon} alt="" />
        <img className="colon-capsule" src={capsule} alt="" />
        <img className="colon-mascot" src={mascot} alt="" />
        <div className="colon-speech">This is where butyrate gets interesting!</div>
      </div>
    </section>
  );
}
