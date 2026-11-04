import React from 'react';
import molecule from '../assets/images/microbiome-molecule.png';
import capsule from '../assets/images/green-capsule.png';
import cellularEnergy from '../assets/images/feature-cellular-energy.png';
import gutLining from '../assets/images/feature-gut-lining.png';
import cellularSignalling from '../assets/images/feature-cellular-signalling.png';

const features = [
  {
    image: cellularEnergy,
    alt: 'Glowing cell with a folded inner membrane',
    title: 'Cellular Energy',
    description: 'Helps fuel the cells lining your colon.',
  },
  {
    image: gutLining,
    alt: 'A healthy row of intestinal lining cells',
    title: 'Gut Lining',
    description: 'Supports a strong and balanced intestinal barrier.',
  },
  {
    image: cellularSignalling,
    alt: 'A glowing molecular signalling model',
    title: 'Cellular Signalling',
    description: 'Plays a role in healthy communication within your gut.',
  },
];

export default function ButyrateSection() {
  return (
    <section className="butyrate-section" id="product" aria-labelledby="butyrate-title">
      <div className="butyrate-intro">
        <div className="butyrate-copy">
          <p className="section-kicker">02 / MEET BUTYRATE</p>
          <h2 id="butyrate-title">A small molecule<br />with a big role.</h2>
          <p className="section-description">Made naturally by your gut microbes when they break down dietary fibre, butyrate helps keep your colon healthy.</p>
        </div>
        <div className="butyrate-visual" aria-hidden="true">
          <img className="section-molecule" src={molecule} alt="" />
          <img className="section-capsule" src={capsule} alt="" />
        </div>
      </div>
      <div className="feature-grid">
        {features.map((feature) => (
          <article className="feature-card" key={feature.title}>
            <div className="feature-art"><img src={feature.image} alt={feature.alt} /></div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
