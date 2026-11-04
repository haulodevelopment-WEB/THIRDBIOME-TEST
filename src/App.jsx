import React from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import ButyrateSection from './components/ButyrateSection.jsx';
import JourneySection from './components/JourneySection.jsx';
import TransitSection from './components/TransitSection.jsx';
import ColonSection from './components/ColonSection.jsx';
import ApproachSection from './components/ApproachSection.jsx';
import ScienceSection from './components/ScienceSection.jsx';

export default function App() {
  return (
    <main className="landing-page">
      <Header />
      <Hero />
      <ButyrateSection />
      <JourneySection />
      <TransitSection />
      <ColonSection />
      <ApproachSection />
      <ScienceSection />
    </main>
  );
}
