import React, { useEffect, useRef } from 'react';
import LoadingScreen from './components/LoadingScreen.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import ButyrateSection from './components/ButyrateSection.jsx';
import JourneySection from './components/JourneySection.jsx';
import TransitSection from './components/TransitSection.jsx';
import ColonSection from './components/ColonSection.jsx';
import ApproachSection from './components/ApproachSection.jsx';
import ScienceSection from './components/ScienceSection.jsx';

export default function App() {
  const isAnimatingRef = useRef(false);
  const currentIndexRef = useRef(0);
  const sectionsRef = useRef([]);

  useEffect(() => {
    let cleanupListeners;

    async function initFullpageController() {
      const { gsap } = await import('gsap');
      const { ScrollToPlugin } = await import('gsap/ScrollToPlugin.js');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger.js');
      gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);

      // Collect all 7 sections in strict document sequence
      const getSections = () =>
        Array.from(
          document.querySelectorAll(
            'section.hero, section.butyrate-section, #how-it-works, #transit, #colon, section.approach-section, section.science-section'
          )
        );

      let sections = getSections();
      sectionsRef.current = sections;
      if (sections.length === 0) return;

      // Subtle entrance animation for text and content when a section becomes active
      const animateSectionEntrance = (sectionEl) => {
        if (!sectionEl || sectionEl.dataset.hasEntered) return;
        if (sectionEl.classList.contains('hero')) return; // Hero manages its own entrance sequence
        sectionEl.dataset.hasEntered = 'true';
        const copyElements = sectionEl.querySelectorAll(
          'h2, .section-description, .journey-description, .journey-progress, .feature-grid, .comparison-table, .approach-table, .science-grid, .study-card'
        );
        if (copyElements.length > 0) {
          gsap.fromTo(
            copyElements,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.05,
              ease: 'power2.out',
              overwrite: 'auto',
            }
          );
        }
      };

      // Transition smoothly to target section
      const goToSection = (index, customDuration) => {
        sections = getSections();
        sectionsRef.current = sections;
        if (index < 0 || index >= sections.length) return;
        if (isAnimatingRef.current && customDuration === undefined) return;

        isAnimatingRef.current = true;
        currentIndexRef.current = index;
        const targetEl = sections[index];

        animateSectionEntrance(targetEl);

        const duration = customDuration !== undefined ? customDuration : (index >= 2 && index <= 4 ? 1.25 : 1.05);

        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        const targetY = targetEl.getBoundingClientRect().top + currentScrollY;

        gsap.to(window, {
          scrollTo: {
            y: targetY,
            autoKill: false,
          },
          duration,
          ease: 'power2.out',
          overwrite: 'auto',
          onComplete: () => {
            ScrollTrigger.refresh();
            // Debounce cooldown (150ms) to swallow trackpad inertial events
            setTimeout(() => {
              isAnimatingRef.current = false;
            }, 150);
          },
        });
      };

      // Request next section: allows current section to complete pending animations first
      const requestNextSection = () => {
        sections = getSections();
        sectionsRef.current = sections;
        const currentSection = sections[currentIndexRef.current];
        if (currentSection && typeof currentSection._handleNextAction === 'function') {
          const handled = currentSection._handleNextAction(() => {
            if (currentIndexRef.current < sections.length - 1) {
              goToSection(currentIndexRef.current + 1);
            }
          });
          if (handled) return;
        }
        if (currentIndexRef.current < sections.length - 1) {
          goToSection(currentIndexRef.current + 1);
        }
      };

      // Mouse Wheel and Trackpad Handler
      let lastWheelTime = 0;
      const handleWheel = (e) => {
        e.preventDefault();
        const now = Date.now();
        if (isAnimatingRef.current) return;
        if (now - lastWheelTime < 240) return;

        // Threshold to ignore micro-jitters
        if (Math.abs(e.deltaY) < 16) return;

        if (e.deltaY > 0) {
          if (currentIndexRef.current < sections.length - 1) {
            lastWheelTime = now;
            requestNextSection();
          }
        } else {
          if (currentIndexRef.current > 0) {
            lastWheelTime = now;
            goToSection(currentIndexRef.current - 1);
          }
        }
      };

      // Keyboard navigation (ArrowDown, ArrowUp, PageDown, PageUp, Space, Home, End)
      const handleKeyDown = (e) => {
        if (isAnimatingRef.current) {
          if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'].includes(e.code)) {
            e.preventDefault();
          }
          return;
        }

        if (e.code === 'ArrowDown' || e.code === 'PageDown' || (e.code === 'Space' && !e.shiftKey)) {
          if (currentIndexRef.current < sections.length - 1) {
            e.preventDefault();
            requestNextSection();
          }
        } else if (e.code === 'ArrowUp' || e.code === 'PageUp' || (e.code === 'Space' && e.shiftKey)) {
          if (currentIndexRef.current > 0) {
            e.preventDefault();
            goToSection(currentIndexRef.current - 1);
          }
        } else if (e.code === 'Home') {
          e.preventDefault();
          goToSection(0);
        } else if (e.code === 'End') {
          e.preventDefault();
          goToSection(sections.length - 1);
        }
      };

      // Touch Events for Mobile / Tablet
      let touchStartY = 0;
      let touchStartX = 0;
      const handleTouchStart = (e) => {
        if (e.touches && e.touches.length > 0) {
          touchStartY = e.touches[0].clientY;
          touchStartX = e.touches[0].clientX;
        }
      };

      const handleTouchMove = (e) => {
        if (isAnimatingRef.current) {
          e.preventDefault();
        }
      };

      const handleTouchEnd = (e) => {
        if (isAnimatingRef.current) return;
        if (!e.changedTouches || e.changedTouches.length === 0) return;

        const diffY = touchStartY - e.changedTouches[0].clientY;
        const diffX = touchStartX - e.changedTouches[0].clientX;

        // Vertical swipe detection
        if (Math.abs(diffY) > 42 && Math.abs(diffY) > Math.abs(diffX) * 1.2) {
          if (diffY > 0) {
            if (currentIndexRef.current < sections.length - 1) {
              requestNextSection();
            }
          } else {
            if (currentIndexRef.current > 0) {
              goToSection(currentIndexRef.current - 1);
            }
          }
        }
      };

      // Helper to find target section index from anchor href
      const findSectionByHref = (href) => {
        if (!href) return null;
        let el = null;
        if (href === '#home' || href === '#hero') {
          el = document.querySelector('section.hero, #home');
        } else if (href === '#shop') {
          el = document.querySelector('#approach, section.approach-section');
        } else {
          el = document.querySelector(href);
        }
        if (!el) return null;
        const sec = el.closest('section') || el;
        const idx = sections.indexOf(sec);
        return idx !== -1 ? idx : null;
      };

      // Header anchor and in-page button clicks
      const handleAnchorClick = (e) => {
        const anchor = e.target.closest('a[href^="#"]');
        if (!anchor) return;
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        sections = getSections();
        const idx = findSectionByHref(href);
        if (idx !== null) {
          e.preventDefault();
          goToSection(idx, 1.4);
        }
      };

      // Keep current section aligned on window resize
      const handleResize = () => {
        sections = getSections();
        const activeEl = sections[currentIndexRef.current];
        if (activeEl) {
          const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
          const targetY = activeEl.getBoundingClientRect().top + currentScrollY;
          window.scrollTo(0, targetY);
          ScrollTrigger.update();
        }
      };

      // Initial landing alignment: check hash or start at 0
      const initialHash = window.location.hash;
      if (initialHash) {
        const idx = findSectionByHref(initialHash);
        if (idx !== null) {
          currentIndexRef.current = idx;
          const sec = sections[idx];
          const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
          const targetY = sec.getBoundingClientRect().top + currentScrollY;
          window.scrollTo(0, targetY);
        }
      } else {
        window.scrollTo(0, 0);
      }
      ScrollTrigger.update();

      // Register non-passive wheel listener to reliably prevent rapid skipping
      window.addEventListener('wheel', handleWheel, { passive: false });
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('touchstart', handleTouchStart, { passive: true });
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd, { passive: true });
      window.addEventListener('resize', handleResize);
      document.addEventListener('click', handleAnchorClick);

      cleanupListeners = () => {
        window.removeEventListener('wheel', handleWheel);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('touchstart', handleTouchStart);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleTouchEnd);
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('click', handleAnchorClick);
      };
    }

    initFullpageController();

    return () => {
      if (cleanupListeners) cleanupListeners();
    };
  }, []);

  return (
    <main className="landing-page">
      <LoadingScreen />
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

