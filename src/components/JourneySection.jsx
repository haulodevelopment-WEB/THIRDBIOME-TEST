import React, { useState } from 'react';
import digestiveSystem from '../assets/images/digestive-journey.png';
import capsule from '../assets/images/green-capsule.png';
import mascot from '../assets/images/mascot.png';

const stops = [
  { name: 'Stomach', message: 'First stop: the stomach!' },
  { name: 'Transit', message: 'Next, through the digestive system!' },
  { name: 'Colon', message: 'The journey ends in the colon!' },
];

export default function JourneySection() {
  const [activeStop, setActiveStop] = useState(0);

  return (
    <section className="journey-section" id="how-it-works" aria-labelledby="journey-title">
      <div className="journey-copy">
        <p className="section-kicker">03 / THE JOURNEY BEGINS</p>
        <h2 id="journey-title">And so, the<br />journey begins.</h2>
        <p className="journey-description">Follow Biome Balance as it travels through your digestive system.</p>
        <div className="journey-progress" aria-label="Follow the journey">
          <div className="journey-progress-heading">
            <strong>Follow the journey</strong>
            <span>0{activeStop + 1} / 03</span>
          </div>
          <div className="journey-progress-bars" aria-hidden="true">
            {stops.map((stop, index) => <span key={stop.name} className={index <= activeStop ? 'is-active' : ''} />)}
          </div>
          <div className="journey-stops">
            {stops.map((stop, index) => (
              <button key={stop.name} type="button" className={index === activeStop ? 'is-active' : ''} aria-pressed={index === activeStop} onClick={() => setActiveStop(index)}>
                {stop.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={`journey-art journey-stop-${activeStop}`} aria-hidden="true">
        <img className="digestive-system-art" src={digestiveSystem} alt="" />
        <img className="journey-capsule" src={capsule} alt="" />
        <img className="journey-mascot" src={mascot} alt="" />
        <div className="journey-speech">{stops[activeStop].message}</div>
      </div>
    </section>
  );
}
