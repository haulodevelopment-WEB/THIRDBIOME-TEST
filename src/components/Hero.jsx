import React from 'react';
import molecule from '../assets/images/microbiome-molecule.png';
import mascot from '../assets/images/mascot.png';
import capsule from '../assets/images/green-capsule.png';

export default function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">
          <span>Your gut</span>
          <span>knows</span>
          <span className="accent">butyrate.</span>
        </h1>
        <h2>It’s time you did too.</h2>
        <p>A small molecule with an important role in gut health — and the daily formulation designed around it.</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#product">
            <span className="button-bg" aria-hidden="true" />
            <span>Meet Butyrate</span>
            <span className="button-orb" aria-hidden="true" />
          </a>
          <a className="button button-secondary" href="#shop">
            <span className="button-bg" aria-hidden="true" />
            <span>Shop Biome Balance</span>
            <span className="button-orb" aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="hero-art" aria-label="Meet your gut microbiome" role="img">
        <img className="molecule-art" src={molecule} alt="" />
        <img className="mascot-art" src={mascot} alt="" />
        <img className="capsule-art" src={capsule} alt="" />
      </div>
      <span className="hero-glow" aria-hidden="true" />
    </section>
  );
}
