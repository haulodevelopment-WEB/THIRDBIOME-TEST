import { memo } from 'react';
import { ArrowRightIcon, ArrowUpRightIcon } from './ArrowIcon.jsx';
import packImage from '../assets/images/biome-balance-pack.webp';
import './t3b-club.css';

// Membership information: https://thirdbiome.com/t3b-club (2026-12-08).
// Homepage and club-page prices differ; direct visitors to current plan details.
const benefits = [
  ['01', 'Doctor-guided protocol', 'A 90-day postbiotic programme with guidance tailored to your gut.'],
  ['02', 'Monthly deliveries', 'Biome Balance delivered each month to support a consistent routine.'],
  ['03', 'Weekly check-ins', 'Track your experience and understand the science along the way.'],
  ['04', 'Medical-team access', 'Reach the team when you have questions about your protocol.'],
];

function T3BClubSection() {
  return (
    <section className="t3b-club-section" id="t3b-club" aria-labelledby="t3b-club-title">
      <div className="t3b-club-inner">
        <div className="t3b-club-heading">
          <p className="section-kicker">13 / MEMBERSHIP</p>
          <h2 id="t3b-club-title">The <span>T3B Club.</span></h2>
          <p className="section-description">Your Biome Balance routine, with guidance, regular check-ins and a team to turn to.</p>
        </div>
        <div className="t3b-club-layout">
          <div className="t3b-club-visual">
            <span className="t3b-club-visual-label">BIOME BALANCE / T3B CLUB</span>
            <img className="t3b-club-pack" src={packImage} alt="Third Biome Biome Balance product pack" loading="lazy" decoding="async" />
            <div className="t3b-club-checkin">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="4" /><path d="M8 2v6M16 2v6M3 11h18m-13 5 3 3 5-5" /></svg>
              <div><strong>A moment to check in.</strong><span>Weekly support. Your own pace.</span></div>
            </div>
          </div>
          <div className="t3b-club-card">
            <div className="t3b-club-card-top"><span className="t3b-club-eyebrow">WHAT’S INCLUDED</span><span className="t3b-club-duration">90-day protocol</span></div>
            <ul className="t3b-club-benefits">
              {benefits.map(([number, title, description]) => (
                <li key={number}><span className="t3b-club-number" aria-hidden="true">{number}</span><div><h3>{title}</h3><p>{description}</p></div></li>
              ))}
            </ul>
            <div className="t3b-club-actions">
              <a className="t3b-club-primary" href="https://thirdbiome.com/t3b-club">Explore T3B Club <span aria-hidden="true"><ArrowRightIcon /></span></a>
              <p>View current plans, pricing and membership details.</p>
              <a className="t3b-club-secondary" href="https://thirdbiome.com/products/biome-balance">Prefer a one-time purchase? <span aria-hidden="true"><ArrowUpRightIcon /></span></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
export default memo(T3BClubSection);
