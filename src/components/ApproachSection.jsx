import React from 'react';
import bacteria from '../assets/images/probiotic-bacteria.png';
import gtbCapsule from '../assets/images/gtb-glass-capsule.png';
import mascot from '../assets/images/mascot-left-facing.png';

const comparisons = [
  { question: "What’s inside?", icon: <><rect x="5" y="10" width="14" height="8" rx="4" transform="rotate(-40 12 14)" /><path d="m10 16 5-5" /></>, probiotics: 'Selected live microorganisms, with the specific strains depending on the product.', gtb: 'A formulation containing glycerol tributyrate (GTB™), a precursor that can provide butyrate.' },
  { question: 'How does it work?', icon: <><path d="M12 3.5 14 5l2.5-.3.6 2.4 2.1 1.5-1 2.4 1 2.4-2.1 1.5-.6 2.4L14 17l-2 1.5L10 17l-2.5.3-.6-2.4-2.1-1.5 1-2.4-1-2.4 2.1-1.5.6-2.4L10 5z" /><circle cx="12" cy="11" r="3" /></>, probiotics: 'Effects depend on the strains and how they interact with the host and microbiota.', gtb: 'Designed to provide a source of butyrate in the colon.' },
  { question: 'What’s the focus?', icon: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>, probiotics: 'Different strains and formulations are studied for different health outcomes.', gtb: 'A butyrate-focused formulation with proprietary delivery design.' },
];

function RowIcon({ children }) {
  return <svg className="approach-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}

export default function ApproachSection() {
  return (
    <section className="approach-section" id="approach" aria-labelledby="approach-title">
      <div className="approach-top">
        <div className="approach-copy">
          <p className="section-kicker">06 / A DIFFERENT APPROACH</p>
          <h2 id="approach-title">Not all gut<br />support works<br />the same way.</h2>
          <p>Probiotics introduce beneficial live microorganisms. Third Biome takes a different approach, with a formulation designed around tributyrate—a source of butyrate.</p>
        </div>
        <div className="approach-options">
          <article className="approach-option">
            <div className="approach-visual probiotics-visual"><img src={bacteria} alt="" /></div>
            <h3>Probiotics</h3><p>Selected live microorganisms.</p>
          </article>
          <article className="approach-option">
            <div className="approach-visual gtb-visual"><img src={gtbCapsule} alt="" /></div>
            <h3>Third Biome GTB™</h3><p>Glycerol tributyrate formulation.</p>
          </article>
        </div>
      </div>
      <div className="approach-table" role="table" aria-label="Comparison of probiotics and Third Biome GTB">
        {comparisons.map(row => <div className="approach-row" role="row" key={row.question}>
          <div className="approach-label" role="rowheader"><RowIcon>{row.icon}</RowIcon><strong>{row.question}</strong></div>
          <div className="approach-probiotics" role="cell">{row.probiotics}</div>
          <div className="approach-gtb" role="cell">{row.gtb}</div>
        </div>)}
      </div>
      <a className="research-link" href="#science">
        <span><strong>Want to see the research?</strong><small>Explore the evidence behind Biome Balance.</small></span>
        <span className="research-arrow" aria-hidden="true">↗</span>
      </a>
      <img className="approach-mascot" src={mascot} alt="" aria-hidden="true" />
    </section>
  );
}
