import { memo, useState } from 'react';
import karthikayan from '../assets/images/customer-stories/karthikayan.jpg';
import aravind from '../assets/images/customer-stories/aravind.jpg';
import shweta from '../assets/images/customer-stories/shweta.jpg';
import alex from '../assets/images/customer-stories/patient-alex.jpg';
import chakradhar from '../assets/images/customer-stories/patient-chakradhar.jpg';
import deepan from '../assets/images/customer-stories/patient-deepan.jpg';
import subashan from '../assets/images/customer-stories/patient-subashan.jpg';
import './customer-stories.css';

const stories = [
  { id: 'karthikayan', name: 'Karthikayan', age: 30, duration: '30 days', topic: 'Bloating & cravings', image: karthikayan, summary: 'In his check-in, Karthikayan rated his bloating lower after 30 days of use.', stat: '71%', statLabel: 'GAS · BLOATING EASED', tone: 'lavender' },
  { id: 'aravind', name: 'Aravind', age: 46, duration: '4 weeks', topic: 'Gas & bloating', image: aravind, summary: 'Aravind reported that gas and bloating were the first things he noticed easing.', stat: '44%', statLabel: 'GAS REDUCTION', tone: 'pink' },
  { id: 'shweta', name: 'Shweta', age: 36, duration: '30 days', topic: 'Regularity & wellbeing', image: shweta, summary: 'At the end of the month, Shweta reported feeling less irritable alongside changes in her digestive symptoms.', stat: '80%', statLabel: 'IRRITABILITY DROP', tone: 'sage' },
  { id: 'alex', name: 'Alex', age: 34, duration: '30 days', topic: 'Post-meal comfort', image: alex, summary: 'Alex shared that feeling weighed down after dinner eased noticeably over the first few weeks.', stat: '~100%', statLabel: 'ENERGY INCREASE', tone: 'lavender' },
  { id: 'chakradhar', name: 'Chakradhar', age: 42, duration: '4 weeks', topic: 'Daily regularity', image: chakradhar, summary: 'Chakradhar noted more predictable digestion and fewer mid-day discomfort episodes after four weeks.', stat: '71%', statLabel: 'GAS · URGENCY RESOLVED', tone: 'pink' },
  { id: 'deepan', name: 'Deepan', age: 38, duration: '30 days', topic: 'Digestive ease', image: deepan, summary: 'After a month of daily use, Deepan reported calmer digestion throughout busy workdays.', stat: '~100%', statLabel: 'COMFORT INCREASE', tone: 'sage' },
  { id: 'subashan', name: 'Subashan', age: 44, duration: '4 weeks', topic: 'Morning routine', image: subashan, summary: 'Subashan observed steadier gut comfort and an easier start to his mornings over four weeks.', stat: '80%', statLabel: 'MORNING REGULARITY', tone: 'lavender' },
];

function Arrow() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function CustomerStoriesSection() {
  const [paused, setPaused] = useState(false);

  return (
    <section className="customer-stories-section" id="customer-stories" aria-labelledby="customer-stories-title">
      <div className="customer-stories-inner">
        <div className="customer-stories-heading">
          <div>
            <p className="section-kicker">11 / INDIVIDUAL EXPERIENCES</p>
            <h2 id="customer-stories-title">Real people.<br /><span>Individual stories.</span></h2>
          </div>
          <div className="customer-stories-intro">
            <a className="customer-stories-all" href="https://thirdbiome.com/case-studies" target="_blank" rel="noopener noreferrer">Read all case studies <Arrow /><span className="stories-sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
        <div className="customer-stories-carousel" role="region" aria-roledescription="carousel" aria-label="Customer stories">
          <div className="customer-stories-carousel-toolbar">
            <span>Individual experiences</span>
            <button type="button" className="customer-stories-toggle" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
              {paused ? 'Resume carousel' : 'Pause carousel'}
            </button>
          </div>
          <div className={`customer-stories-viewport${paused ? ' is-paused' : ''}`}>
          <div className="customer-stories-track">
          {[0, 1].map(copy => (
          <div className="customer-stories-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
          {stories.map((story, index) => (
            <article className={`customer-story-card customer-story-${story.tone}`} key={story.id} aria-labelledby={`story-${copy}-${story.id}`}>
              <div className="customer-story-person">
                <img src={story.image} alt={story.name} width="256" height="256" loading="lazy" decoding="async" />
                <div><h3 id={`story-${copy}-${story.id}`}>{story.name}</h3><p>{story.age} years · {story.duration}</p></div>
                <span className="customer-story-index" aria-hidden="true">0{index + 1}</span>
              </div>
              <span className="customer-story-topic">{story.topic}</span>
              <p className="customer-story-summary">{story.summary}</p>
              <a tabIndex={copy === 1 ? -1 : undefined} className="customer-story-link" href={`https://thirdbiome.com/case-studies#v5-${story.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Read ${story.name}'s story (opens in a new tab)`}>
                <span className="customer-story-metric">
                  <strong className="customer-story-stat">{story.stat}</strong>
                  <span className="customer-story-stat-label">{story.statLabel}</span>
                </span>
              </a>
            </article>
          ))}
          </div>
          ))}
          </div>
          </div>
        </div>
        <div className="customer-stories-note">
          <span className="customer-stories-note-icon" aria-hidden="true">i</span>
          <p>Every experience is individual. These are self-reported accounts, not clinical-trial results, and do not establish causality. Your experience may differ.</p>
        </div>
      </div>
    </section>
  );
}

export default memo(CustomerStoriesSection);
