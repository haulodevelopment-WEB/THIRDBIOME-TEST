import React, { useState } from 'react';
import molecule from '../assets/images/7th-Section-Molecule.png';
import mascot from '../assets/images/mascot-left-facing.png';

const findings = [
  {
    label: 'What was measured',
    title: 'What was measured',
    summary: 'Stool butyrate—a measurable short-chain fatty acid associated with gut microbial metabolism.',
    detail: 'The company reports a 74% increase from baseline in its GTB arm over 45 days.',
    icon: <><path d="M9 3h6M10 3v6l-5 9.2A1.9 1.9 0 0 0 6.7 21h10.6a1.9 1.9 0 0 0 1.7-2.8L14 9V3"/><path d="M8 15h8M10 18h.01"/></>,
  },
  {
    label: 'Why it matters',
    title: 'Why it matters',
    summary: 'Butyrate is a short-chain fatty acid used by cells lining the colon.',
    detail: 'The finding explores whether a glycerol tributyrate formulation can provide a source of butyrate.',
    icon: <><path d="M20.5 3.5 10 14"/><path d="M20 4c-8.5-1-14 2.8-15 10-.4 2.7.9 5.4 3.8 6 7.3 1.5 12.3-5.8 11.2-16Z"/></>,
  },
  {
    label: 'What we still don’t know',
    title: 'What we still don’t know',
    summary: 'A single study result does not answer every question about long-term outcomes.',
    detail: 'Further research can help clarify how results vary across people, diets, and longer time periods.',
    icon: <><path d="m12 3 9 5v8l-9 5-9-5V8z"/><path d="m3 8 9 5 9-5M12 13v8"/><path d="m7.5 5.5 9 5"/></>,
  },
];

function LineIcon({ children, className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}

export default function ScienceSection() {
  const [active, setActive] = useState(0);
  const current = findings[active];

  return (
    <section className="science-section" id="science-simple" aria-labelledby="science-title">
      <div className="science-top">
        <div className="science-copy">
          <p className="section-kicker">07 / THE SCIENCE, MADE SIMPLE</p>
          <h2 id="science-title">The numbers.<br />Without the noise.</h2>
          <p className="science-intro">We believe good science should be easy to understand. Here’s what the research has explored.</p>
          <div className="study-card">
            <span className="study-eyebrow">REPORTED STUDY FINDING</span>
            <div className="study-result">
              <strong className="study-number">+74%</strong>
              <span className="study-divider" />
              <span className="study-copy"><strong>Stool butyrate</strong><small>Reported change from baseline in the GTB arm over 45 days.</small></span>
            </div>
            <div className="study-meta">
              <span><LineIcon><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 9h8M8 13h8M8 17h5"/></LineIcon>CTRI-registered trial</span>
              <span><LineIcon><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></LineIcon>45 days</span>
              <span><LineIcon><path d="m12 3 9 5v8l-9 5-9-5V8z"/><path d="m3 8 9 5 9-5M12 13v8"/></LineIcon>No placebo arm</span>
            </div>
          </div>
        </div>
        <div className="science-art" aria-hidden="true">
          <img className="science-molecule" src={molecule} alt="" />
          <img className="science-mascot" src={mascot} alt="" />
          <div className="science-speech">Let’s look a<br />little closer.</div>
        </div>
      </div>
      <div className="science-explorer">
        <div className="science-explorer-heading">
          <h3>Explore the findings</h3>
          <p>Three simple ways to understand what this means.</p>
        </div>
        <div className="science-explorer-content">
          <div className="science-tabs" role="tablist" aria-label="Explore research findings">
            {findings.map((item, index) => <button key={item.label} id={`science-tab-${index}`} type="button" role="tab" aria-selected={active === index} aria-controls="science-panel" className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}>
              <LineIcon>{item.icon}</LineIcon><span>{item.label}</span>
            </button>)}
          </div>
          <div className="science-panel" id="science-panel" role="tabpanel" aria-labelledby={`science-tab-${active}`}>
            <LineIcon className="science-panel-icon">{current.icon}</LineIcon>
            <div className="science-panel-summary"><strong>{current.title}</strong><p>{current.summary}</p></div>
            <p className="science-panel-detail">{current.detail}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
