import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon } from './ArrowIcon.jsx';

import poojaPoster from '../assets/images/community/pooja-gowda.jpg';
import chakradharPoster from '../assets/images/community/chakradhar.jpg';
import shwethaPoster from '../assets/images/community/shwetha-jain.jpg';
import shriyaPoster from '../assets/images/community/shriya-jain.jpg';
import nimishPoster from '../assets/images/community/nimish.jpg';
import saakshiPoster from '../assets/images/community/saakshi.jpg';

import poojaVideo from '../assets/videos/community/pooja-gowda.mp4';
import chakradharVideo from '../assets/videos/community/chakradhar.mp4';
import shwethaVideo from '../assets/videos/community/shwetha-jain.mp4';
import shriyaVideo from '../assets/videos/community/shriya-jain.mp4';
import nimishVideo from '../assets/videos/community/nimish.mp4';
import saakshiVideo from '../assets/videos/community/saakshi.mp4';

import './community-section.css';

const COMMUNITY_VIDEOS = [
  {
    id: 'pooja-gowda',
    badge: 'DOCTOR STORY',
    name: 'Dr. Pooja Gowda',
    role: 'Wellness & Lifestyle Creator',
    quote: '“Adding Biome Balance to my daily wellness routine made an immediate difference in bloatin...”',
    poster: poojaPoster,
    video: poojaVideo,
  },
  {
    id: 'chakradhar',
    badge: 'AYURVEDIC STORY',
    name: 'Dr. Chakradhar',
    role: 'T3B Member · 60-Day Story',
    quote: '“Within 3 weeks, bloating and post-meal sluggishness completely disappeared. My energ...”',
    poster: chakradharPoster,
    video: chakradharVideo,
  },
  {
    id: 'shwetha-jain',
    badge: 'NUTRITIONIST STORY',
    name: 'Shwetha Jain',
    role: 'Nutritionist & Wellness Advocate',
    quote: '“Biome Balance has become the non-negotiable anchor in my morning gut ritual. The clinical...”',
    poster: shwethaPoster,
    video: shwethaVideo,
  },
  {
    id: 'shriya-jain',
    badge: 'DENTIST STORY',
    name: 'Dr. Shriya Jain',
    role: 'Dental & Wellness Advocate',
    quote: '“No more trial-and-error with random gut supplements. This actually works with the...”',
    poster: shriyaPoster,
    video: shriyaVideo,
  },
  {
    id: 'nimish',
    badge: 'PERFORMANCE',
    name: 'Nimish',
    role: 'Biohacker & Athlete',
    quote: '“Recovery starts in the gut. Adding postbiotic butyrate improved my metabolic stamina and...”',
    poster: nimishPoster,
    video: nimishVideo,
  },
  {
    id: 'saakshi',
    badge: 'T3B COHORT',
    name: 'Saakshi',
    role: 'Holistic Health Creator · 30-Day Cohort',
    quote: '“The difference in my digestion and energy within a month was night and day. The...”',
    poster: saakshiPoster,
    video: saakshiVideo,
  },
];

function CommunitySection() {
  const trackRef = useRef(null);
  const videoRefs = useRef({});
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState]);

  const scrollByCard = useCallback((direction) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector('.community-card');
    const step = firstCard ? firstCard.getBoundingClientRect().width + 20 : el.clientWidth * 0.75;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }, []);

  const handleCardEnter = useCallback((id) => {
    setHoveredId(id);
    const vid = videoRefs.current[id];
    if (vid) {
      vid.play().catch(() => {});
    }
  }, []);

  const handleCardLeave = useCallback((id) => {
    setHoveredId((prev) => (prev === id ? null : prev));
    const vid = videoRefs.current[id];
    if (vid) {
      vid.pause();
    }
  }, []);

  const handleCardMove = useCallback((e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  const openVideo = useCallback((entry, event) => {
    lastTriggerRef.current = event.currentTarget;
    const vid = videoRefs.current[entry.id];
    if (vid) vid.pause();
    setHoveredId(null);
    setActiveVideo(entry);
  }, []);

  const closeVideo = useCallback(() => {
    setActiveVideo(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!activeVideo) return undefined;
    closeBtnRef.current?.focus();
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeVideo();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeVideo, closeVideo]);

  return (
    <section className="community-section" id="community" aria-labelledby="community-title">
      <div className="community-inner">
        <div className="community-heading">
          <div>
            <p className="section-kicker">12 / THE COMMUNITY</p>
            <h2 id="community-title">
              Voices from <span>the community.</span><br />
              Real routines, shared daily.
            </h2>
          </div>
          <div className="community-controls" aria-label="Community carousel controls">
            <button
              type="button"
              className="community-nav-btn"
              onClick={() => scrollByCard(-1)}
              disabled={!canScrollPrev}
              aria-label="Previous community stories"
            >
              <span aria-hidden="true"><ArrowLeftIcon /></span>
            </button>
            <button
              type="button"
              className="community-nav-btn"
              onClick={() => scrollByCard(1)}
              disabled={!canScrollNext}
              aria-label="Next community stories"
            >
              <span aria-hidden="true"><ArrowRightIcon /></span>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="community-track"
          role="region"
          aria-label="Community video stories"
          onScroll={updateScrollState}
        >
          {COMMUNITY_VIDEOS.map((entry) => {
            const isPlaying = hoveredId === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                className={`community-card${isPlaying ? ' is-playing' : ''}`}
                onClick={(e) => openVideo(entry, e)}
                onMouseEnter={() => handleCardEnter(entry.id)}
                onMouseLeave={() => handleCardLeave(entry.id)}
                onMouseMove={handleCardMove}
                aria-label={`Watch ${entry.name}'s story`}
              >
                <img
                  className="community-card-poster"
                  src={entry.poster}
                  alt={`${entry.name} video thumbnail`}
                  loading="lazy"
                  decoding="async"
                />
                <video
                  ref={(el) => {
                    if (el) videoRefs.current[entry.id] = el;
                  }}
                  className="community-card-video"
                  src={entry.video}
                  poster={entry.poster}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-hidden="true"
                />
                <span className="community-card-scrim" aria-hidden="true" />
                <span className="community-card-glow" aria-hidden="true" />
                <span className="community-card-top">
                  <span className="community-card-badge">{entry.badge}</span>
                  <span className="community-play-btn" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8.5 6.5v11l9-5.5-9-5.5Z" />
                    </svg>
                  </span>
                </span>
                <span className="community-card-meta">
                  <strong>{entry.name}</strong>
                  <span className="community-card-role">{entry.role}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="community-note">
          <span className="community-note-icon" aria-hidden="true">i</span>
          <p>Personal experiences vary. Community stories do not replace clinical evidence or medical advice.</p>
        </div>
      </div>

      {activeVideo ? (
        <div
          className="community-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="community-modal-title"
          onClick={closeVideo}
        >
          <div className="community-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="community-modal-header">
              <div>
                <span className="community-modal-badge">{activeVideo.badge}</span>
                <h3 id="community-modal-title">{activeVideo.name}</h3>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="community-modal-close"
                onClick={closeVideo}
                aria-label="Close video player"
              >
                ×
              </button>
            </div>
            <div className="community-modal-player">
              <video
                key={activeVideo.id}
                src={activeVideo.video}
                poster={activeVideo.poster}
                controls
                autoPlay
                playsInline
              >
                {activeVideo.captions ? (
                  <track kind="captions" src={activeVideo.captions} srcLang="en" label="English" default />
                ) : null}
              </video>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default memo(CommunitySection);
