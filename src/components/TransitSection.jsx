import React from 'react';
import transitPath from '../assets/images/intestinal-transit.png';
import capsule from '../assets/images/green-capsule.png';
import mascot from '../assets/images/mascot.png';

export default function TransitSection() {
  return (
    <section className="journey-section transit-section" id="transit" aria-labelledby="transit-title">
      <div className="journey-copy transit-copy">
        <p className="section-kicker">04 / IN TRANSIT</p>
        <h2 id="transit-title">A little further<br />along.</h2>
        <p className="journey-description">The journey continues through your digestive system, with GTB™ formulated for delivery further along the gut.</p>
        <div className="journey-progress" aria-label="Journey progress: transit, step 2 of 3">
          <div className="journey-progress-heading">
            <strong>Follow the journey</strong>
            <span>02 / 03</span>
          </div>
          <div className="journey-progress-bars" aria-hidden="true">
            <span className="is-active" /><span className="is-active" /><span />
          </div>
          <div className="journey-stops">
            <span>Stomach</span><span className="is-active">Transit</span><span>Colon</span>
          </div>
        </div>
      </div>
      <div className="transit-art" aria-hidden="true">
        <img className="transit-system-art" src={transitPath} alt="" />
        <img className="transit-capsule" src={capsule} alt="" />
        <img className="transit-mascot" src={mascot} alt="" />
        <div className="transit-speech">Quite the journey, isn’t it?</div>
      </div>
    </section>
  );
}
