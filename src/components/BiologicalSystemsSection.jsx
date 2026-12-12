import { memo } from 'react';
import { ArrowRightIcon, ArrowUpRightIcon } from './ArrowIcon.jsx';
import digestion from '../assets/images/biological-systems/digestion.jpg';
import gutBrain from '../assets/images/biological-systems/gut-brain.jpg';
import defence from '../assets/images/biological-systems/defence.jpg';
import balance from '../assets/images/biological-systems/balance.jpg';
import './biological-systems.css';

// Category copy and artwork from thirdbiome.com, reviewed 2026-12-08.
const systems = [
  { category: 'Digestion', title: 'Bloating & heaviness', description: 'Ease gas, bloating and irregular digestion', image: digestion, tone: 'sage' },
  { category: 'Gut-brain', title: 'Focus & mood', description: 'Clearer afternoons, steadier mood', image: gutBrain, tone: 'lavender' },
  { category: 'Defence', title: 'Immunity & resilience', description: 'Support the gut lining that guards you', image: defence, tone: 'rose' },
  { category: 'Balance', title: 'Cravings & metabolic', description: 'Calmer cravings, steadier energy', image: balance, tone: 'sand' },
];
const productUrl = 'https://thirdbiome.com/products/biome-balance';

function BiologicalSystemsSection() {
  return (
    <section className="biological-systems-section" id="biological-systems" aria-labelledby="biological-systems-title">
      <div className="biological-systems-inner">
        <div className="biological-systems-heading">
          <div>
            <p className="section-kicker">07 / BIOLOGICAL SYSTEMS</p>
            <h2 id="biological-systems-title">Designed around your<br /><span>biological systems.</span></h2>
          </div>
          <div className="biological-systems-intro">
            <p className="section-description">Foundational postbiotic support, calibrated to the systems that shape long-term gut health.</p>
            <a href={productUrl}>Explore Biome Balance <span aria-hidden="true"><ArrowUpRightIcon /></span></a>
          </div>
        </div>
        <div className="biological-systems-grid">
          {systems.map((system, index) => (
            <a className={`biological-system-card biological-system-${system.tone}`} href={productUrl} key={system.category} aria-labelledby={`biological-system-${index}`}>
              <div className="biological-system-media">
                <img src={system.image} alt="" loading="lazy" decoding="async" width="1024" height="1024" />
                <span className="biological-system-category">{system.category}</span>
              </div>
              <div className="biological-system-copy">
                <h3 id={`biological-system-${index}`}>{system.title}</h3>
                <p>{system.description}</p>
                <span className="biological-system-action">Biome Balance <span className="biological-system-arrow" aria-hidden="true"><ArrowRightIcon /></span></span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
export default memo(BiologicalSystemsSection);
