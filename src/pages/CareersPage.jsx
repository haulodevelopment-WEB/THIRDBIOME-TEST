import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './careers-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const DEPARTMENTS = ['All', 'Science', 'Growth', 'Operations', 'Design', 'Support'];

const ROLES = [
  {
    title: 'Clinical Research Associate',
    department: 'Science',
    location: 'Coimbatore / Hybrid',
    type: 'Full-time',
    href: 'mailto:careers@thirdbiome.com?subject=Clinical%20Research%20Associate',
  },
  {
    title: 'Performance Marketing Lead',
    department: 'Growth',
    location: 'Remote · India',
    type: 'Full-time',
    href: 'mailto:careers@thirdbiome.com?subject=Performance%20Marketing%20Lead',
  },
  {
    title: 'Supply Chain & Ops Associate',
    department: 'Operations',
    location: 'Coimbatore',
    type: 'Full-time',
    href: 'mailto:careers@thirdbiome.com?subject=Supply%20Chain%20Associate',
  },
  {
    title: 'Brand & Content Designer',
    department: 'Design',
    location: 'Remote · India',
    type: 'Full-time / Contract',
    href: 'mailto:careers@thirdbiome.com?subject=Brand%20%26%20Content%20Designer',
  },
  {
    title: 'Member Care Specialist (T3B Club)',
    department: 'Support',
    location: 'Remote · India',
    type: 'Full-time',
    href: 'mailto:careers@thirdbiome.com?subject=Member%20Care%20Specialist',
  },
];

const PERKS = [
  {
    title: 'Science you can stand behind',
    body: "Every claim is one you'd defend. No hype, no smoke, real mechanisms, disclosed limits.",
  },
  {
    title: 'Small team, real ownership',
    body: "You'll own outcomes, not tickets. Category-defining work with founders in the room.",
  },
  {
    title: 'Flexible & remote-friendly',
    body: 'Work where you do your best thinking. Outcomes over hours, across India.',
  },
  {
    title: 'Free protocol + health',
    body: 'Your Biome Balance on us, plus health cover, because we take gut health seriously.',
  },
];

export default function CareersPage() {
  const [activeDept, setActiveDept] = useState('All');

  useEffect(() => {
    document.title = 'Careers | Third Biome';
  }, []);

  const visibleRoles = useMemo(() => {
    if (activeDept === 'All') return ROLES;
    return ROLES.filter((r) => r.department === activeDept);
  }, [activeDept]);

  return (
    <div className="car-page" id="careers-top">
      <Header />

      <main className="car-main">
        {/* Hero */}
        <section className="car-hero">
          <div className="car-shell">
            <div className="car-hero-copy">
              <span className="car-eyebrow">We&apos;re hiring</span>
              <h1>
                Build the category <span>India didn&apos;t have.</span>
              </h1>
              <p>
                We&apos;d rather be right than loud, and we&apos;re looking for people who feel the
                same. Science-first, honest by default, allergic to hype.
              </p>
            </div>
          </div>
        </section>

        {/* Open Roles */}
        <section className="car-section" aria-labelledby="car-roles-title">
          <div className="car-shell">
            <div className="car-section-head">
              <span className="car-eyebrow">Open roles</span>
              <h2 id="car-roles-title">Where you might fit.</h2>
              <p>Roles we&apos;re hiring for across India. Remote-friendly unless noted.</p>
            </div>

            <div className="car-filters" role="tablist" aria-label="Filter roles by department">
              {DEPARTMENTS.map((dept) => (
                <button
                  type="button"
                  role="tab"
                  key={dept}
                  aria-selected={activeDept === dept}
                  className={`car-filter-btn${activeDept === dept ? ' is-active' : ''}`}
                  onClick={() => setActiveDept(dept)}
                >
                  {dept}
                </button>
              ))}
            </div>

            <div className="car-roles-list">
              {visibleRoles.map((role) => (
                <a href={role.href} className="car-role-card" key={role.title}>
                  <div className="car-role-main">
                    <h3>{role.title}</h3>
                    <div className="car-role-meta">
                      <span className="car-role-pill">{role.department}</span>
                      <span className="car-role-pill is-loc">{role.location}</span>
                      <span className="car-role-pill is-type">{role.type}</span>
                    </div>
                  </div>
                  <span className="car-apply-cta">Apply →</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Why Here */}
        <section className="car-section" aria-labelledby="car-why-title">
          <div className="car-shell">
            <div className="car-section-head">
              <span className="car-eyebrow">Why here</span>
              <h2 id="car-why-title">What you get, beyond the title.</h2>
            </div>

            <div className="car-perks-grid">
              {PERKS.map((perk) => (
                <article className="car-perk-card" key={perk.title}>
                  <h3>{perk.title}</h3>
                  <p>{perk.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Nothing Fits */}
        <section className="car-section">
          <div className="car-shell">
            <div className="car-cta-box">
              <div>
                <span className="car-eyebrow">Nothing fits?</span>
                <h2>Tell us why we should build a role around you.</h2>
                <p>Send a note with what you&apos;ve built, written, or researched.</p>
              </div>
              <div className="car-cta-actions">
                <a href="mailto:careers@thirdbiome.com" className="car-btn is-primary">
                  Email careers@thirdbiome.com →
                </a>
                <a href="/about" className="car-btn">
                  Meet the team
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <Suspense fallback={null}>
        <TabbyChatWidget />
      </Suspense>
    </div>
  );
}
