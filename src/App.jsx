import { useEffect, useRef } from 'react';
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

      // Helper to inspect current section geometry and scroll progress
      const getSectionScrollInfo = () => {
        sections = getSections();
        const currentSection = sections[currentIndexRef.current];
        if (!currentSection) return null;
        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        const secTop = currentSection.getBoundingClientRect().top + currentScrollY;
        const secHeight = currentSection.offsetHeight;
        const secBottom = secTop + secHeight;
        const vh = window.innerHeight;
        return { el: currentSection, secTop, secHeight, secBottom, vh, currentScrollY };
      };

      // Transition smoothly to target section
      const goToSection = (index, customDuration, alignBottom = false) => {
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
        const secTop = targetEl.getBoundingClientRect().top + currentScrollY;
        const secHeight = targetEl.offsetHeight;
        const vh = window.innerHeight;

        let targetY = secTop;
        if (alignBottom && secHeight > vh + 25) {
          targetY = secTop + secHeight - vh;
        }

        if (typeof targetEl._setScrollStep === 'function') {
          targetEl._setScrollStep(alignBottom ? 'bottom' : 'top');
        }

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
            }, 120);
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

      // Handle forward navigation (downwards) respecting tall section content
      const handleForwardNavigation = (scrollDelta = null) => {
        sections = getSections();
        sectionsRef.current = sections;
        const currentSection = sections[currentIndexRef.current];
        if (currentSection && typeof currentSection._handleNextAction === 'function') {
          const handled = currentSection._handleNextAction(() => {
            if (currentIndexRef.current < sections.length - 1) {
              goToSection(currentIndexRef.current + 1);
            }
          });
          if (handled) {
            isAnimatingRef.current = true;
            setTimeout(() => {
              isAnimatingRef.current = false;
            }, 880);
            return;
          }
        }

        const info = getSectionScrollInfo();
        if (info && info.secHeight > info.vh + 25) {
          const scrollRemaining = info.secBottom - (info.currentScrollY + info.vh);
          if (scrollRemaining > 25) {
            // Unread content remains below in this section: scroll down to reveal it
            const scrollStep = scrollDelta ? Math.max(scrollDelta, info.vh * 0.6) : info.vh * 0.7;
            const targetY = Math.min(info.secBottom - info.vh, info.currentScrollY + scrollStep);
            isAnimatingRef.current = true;
            gsap.to(window, {
              scrollTo: { y: targetY, autoKill: false },
              duration: 0.65,
              ease: 'power2.out',
              overwrite: 'auto',
              onComplete: () => {
                ScrollTrigger.refresh();
                setTimeout(() => {
                  isAnimatingRef.current = false;
                }, 120);
              },
            });
            return;
          }
        }
        if (currentIndexRef.current < sections.length - 1) {
          goToSection(currentIndexRef.current + 1);
        }
      };

      // Handle backward navigation (upwards) respecting tall section content
      const handleBackwardNavigation = (scrollDelta = null) => {
        sections = getSections();
        sectionsRef.current = sections;
        const currentSection = sections[currentIndexRef.current];
        if (currentSection && typeof currentSection._handlePrevAction === 'function') {
          const handled = currentSection._handlePrevAction(() => {
            if (currentIndexRef.current > 0) {
              goToSection(currentIndexRef.current - 1, undefined, true);
            }
          });
          if (handled) {
            isAnimatingRef.current = true;
            setTimeout(() => {
              isAnimatingRef.current = false;
            }, 880);
            return;
          }
        }

        const info = getSectionScrollInfo();
        if (info && info.secHeight > info.vh + 25) {
          const scrollFromTop = info.currentScrollY - info.secTop;
          if (scrollFromTop > 25) {
            // Content remains above in this section: scroll up
            const scrollStep = scrollDelta ? Math.max(scrollDelta, info.vh * 0.6) : info.vh * 0.7;
            const targetY = Math.max(info.secTop, info.currentScrollY - scrollStep);
            isAnimatingRef.current = true;
            gsap.to(window, {
              scrollTo: { y: targetY, autoKill: false },
              duration: 0.65,
              ease: 'power2.out',
              overwrite: 'auto',
              onComplete: () => {
                ScrollTrigger.refresh();
                setTimeout(() => {
                  isAnimatingRef.current = false;
                }, 120);
              },
            });
            return;
          }
        }
        if (currentIndexRef.current > 0) {
          goToSection(currentIndexRef.current - 1, undefined, true);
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
        lastWheelTime = now;

        if (e.deltaY > 0) {
          handleForwardNavigation();
        } else {
          handleBackwardNavigation();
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
          e.preventDefault();
          handleForwardNavigation();
        } else if (e.code === 'ArrowUp' || e.code === 'PageUp' || (e.code === 'Space' && e.shiftKey)) {
          e.preventDefault();
          handleBackwardNavigation();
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
          return;
        }
        if (e.touches && e.touches.length > 0) {
          const dy = Math.abs(e.touches[0].clientY - touchStartY);
          const dx = Math.abs(e.touches[0].clientX - touchStartX);
          if (dy > 8 && dy > dx) {
            e.preventDefault();
          }
        }
      };

      const handleTouchEnd = (e) => {
        if (isAnimatingRef.current) return;
        if (!e.changedTouches || e.changedTouches.length === 0) return;

        const diffY = touchStartY - e.changedTouches[0].clientY;
        const diffX = touchStartX - e.changedTouches[0].clientX;

        // Vertical swipe detection
        if (Math.abs(diffY) > 38 && Math.abs(diffY) > Math.abs(diffX) * 1.2) {
          if (diffY > 0) {
            handleForwardNavigation(diffY * 2.5);
          } else {
            handleBackwardNavigation(Math.abs(diffY) * 2.5);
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

