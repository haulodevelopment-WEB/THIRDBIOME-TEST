import { useEffect, useRef } from 'react';
import LoadingScreen from './components/LoadingScreen.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import ButyrateSection from './components/ButyrateSection.jsx';
import WhyNowSection from './components/WhyNowSection.jsx';
import JourneySection from './components/JourneySection.jsx';
import TransitSection from './components/TransitSection.jsx';
import ColonSection from './components/ColonSection.jsx';
import BiologicalSystemsSection from './components/BiologicalSystemsSection.jsx';
import ApproachSection from './components/ApproachSection.jsx';
import ScienceSection from './components/ScienceSection.jsx';
import T3BClubSection from './components/T3BClubSection.jsx';
import ResearchInsightsSection from './components/ResearchInsightsSection.jsx';
import CustomerStoriesSection from './components/CustomerStoriesSection.jsx';
import CommunitySection from './components/CommunitySection.jsx';
import FaqSection from './components/FaqSection.jsx';
import GutQuizSection from './components/GutQuizSection.jsx';
import ClosingSection from './components/ClosingSection.jsx';
import Footer from './components/Footer.jsx';
import TabbyChatWidget from './components/TabbyChatWidget.jsx';
import FirstVisitOfferModal from './components/FirstVisitOfferModal.jsx';
import PerfOverlay from './components/PerfOverlay.jsx';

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

      let lastAnyWheelTime = 0;
      let prevAbsDeltaY = 0;
      let wheelAccum = 0;
      let lastAccumTime = 0;
      let inertiaTailActive = false;
      let lastScrollDir = 0;
      let snapZoneSettleTimer = 0;

      // Collect all homepage sections in strict document sequence
      const getSections = () =>
        Array.from(
          document.querySelectorAll(
            'section.hero, section.butyrate-section, #why-now, #how-it-works, #transit, #colon, #biological-systems, section.approach-section, section.science-section, #research-insights, section.customer-stories-section, #community, #t3b-club, section.faq-section, #gut-quiz, .closing-footer-screen'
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
      const goToSection = (index, customDuration, alignBottom = false, force = false) => {
        sections = getSections();
        sectionsRef.current = sections;
        if (index < 0 || index >= sections.length) return;
        if (isAnimatingRef.current && !force) return;

        clearTimeout(snapZoneSettleTimer);
        isAnimatingRef.current = true;
        currentIndexRef.current = index;
        const targetEl = sections[index];

        animateSectionEntrance(targetEl);

        const duration = customDuration !== undefined ? customDuration : (['how-it-works', 'transit', 'colon'].includes(targetEl.id) ? 1.25 : 1.05);

        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        const secTop = targetEl.getBoundingClientRect().top + currentScrollY;
        const secHeight = targetEl.offsetHeight;
        const vh = window.innerHeight;

        let targetY = secTop;
        if (alignBottom && secHeight > vh + 120) {
          targetY = secTop + secHeight - vh;
        }
        const maxScrollY = Math.max(0, document.documentElement.scrollHeight - vh);
        targetY = Math.min(targetY, maxScrollY);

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
            if (index >= 3 && index < 6) {
              const nowY = window.pageYOffset || document.documentElement.scrollTop;
              const exactTop = targetEl.getBoundingClientRect().top + nowY;
              if (Math.abs(nowY - exactTop) > 2) {
                window.scrollTo(0, exactTop);
              }
            }
            ScrollTrigger.update();
            isAnimatingRef.current = false;
            if (index < 3 || index >= 6) {
              inertiaTailActive = false;
              wheelAccum = 0;
            }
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
        if (info && info.secHeight > info.vh + 120) {
          const scrollRemaining = info.secBottom - (info.currentScrollY + info.vh);
          if (scrollRemaining > 120) {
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
                }, 100);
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
        if (info && info.secHeight > info.vh + 120) {
          const scrollFromTop = info.currentScrollY - info.secTop;
          if (scrollFromTop > 120) {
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
                }, 100);
              },
            });
            return;
          }
        }
        if (currentIndexRef.current > 0) {
          goToSection(currentIndexRef.current - 1, undefined, true);
        }
      };

      const SNAP_START_INDEX = 3; // Section 4 (#how-it-works) through Section 6 (#colon) use snap scroll
      const FREE_SCROLL_START_INDEX = 6; // Section 7 (#biological-systems) through Footer use free native scroll
      let lastNativeScrollY = window.pageYOffset || document.documentElement.scrollTop;
      let allowSnapBypass = false;
      let bypassResetTimer = 0;
      let wheelGestureStartIndex = 0;

      const getSectionIndexAtY = (scrollY) => {
        sections = getSections();
        const triggerY = scrollY + window.innerHeight * 0.35;
        for (let i = 0; i < sections.length; i++) {
          const sec = sections[i];
          if (!sec) continue;
          const top = sec.getBoundingClientRect().top + scrollY;
          const bottom = top + sec.offsetHeight;
          if (triggerY >= top && triggerY < bottom) return i;
        }
        return currentIndexRef.current;
      };

      const getSnapStartTop = () => {
        sections = getSections();
        const snapStartEl = sections[SNAP_START_INDEX];
        if (!snapStartEl) return Infinity;
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        return snapStartEl.getBoundingClientRect().top + scrollY;
      };

      const getFreeScrollTop = () => {
        sections = getSections();
        const freeStartEl = sections[FREE_SCROLL_START_INDEX];
        if (!freeStartEl) return Infinity;
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        return freeStartEl.getBoundingClientRect().top + scrollY;
      };

      // Mouse Wheel and Trackpad Handler
      const handleWheel = (e) => {
        if (e.target.closest('.mobile-nav-drawer, .tabby-chat-widget, .community-modal, .first-visit-modal-backdrop')) return;
        if (e.target.closest('.community-track') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        const delta = e.deltaY;
        const absDelta = Math.abs(delta);
        if (absDelta === 0) return;

        const dir = delta > 0 ? 1 : -1;
        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        const snapStartTop = getSnapStartTop();
        const freeStartTop = getFreeScrollTop();
        const now = Date.now();
        const timeSinceAny = now - lastAnyWheelTime;

        if (timeSinceAny >= 150) {
          wheelGestureStartIndex = getSectionIndexAtY(currentScrollY);
          allowSnapBypass = false;
        }

        // Fast/long scroll starting from Sections 1-2 (<2) or 8+ (>6) bypasses snap zone without pulling back
        const startedOutsideCore = wheelGestureStartIndex < 2 || wheelGestureStartIndex > 6;
        if (startedOutsideCore && (allowSnapBypass || absDelta >= 35)) {
          allowSnapBypass = true;
          lastAnyWheelTime = now;
          prevAbsDeltaY = absDelta;
          inertiaTailActive = false;
          wheelAccum = 0;
          return;
        }

        // Allow free native scrolling for Sections 1-3 (Hero, Meet Butyrate, Why Now)
        if (!isAnimatingRef.current && currentScrollY < snapStartTop - 2) {
          inertiaTailActive = false;
          wheelAccum = 0;
          return;
        }

        // Allow native speed/long scrolling from Section 7 (#biological-systems) through Footer
        if (!isAnimatingRef.current && currentScrollY >= freeStartTop - 2) {
          if (dir > 0 || currentScrollY > freeStartTop + 2) {
            inertiaTailActive = false;
            wheelAccum = 0;
            return;
          }
        }

        e.preventDefault();

        if (isAnimatingRef.current) {
          lastAnyWheelTime = now;
          prevAbsDeltaY = absDelta;
          inertiaTailActive = true;
          wheelAccum = 0;
          return;
        }

        // Clear inertia tail once there is a real pause between gestures or direction reverses
        if (timeSinceAny >= 80 || dir !== lastScrollDir) {
          inertiaTailActive = false;
        }

        // Ignore leftover decaying inertia from the previous animated swipe unless a new swipe starts
        if (inertiaTailActive) {
          const isNewSwipe = absDelta >= 18 && absDelta > prevAbsDeltaY * 1.4;
          lastAnyWheelTime = now;
          prevAbsDeltaY = absDelta;
          if (!isNewSwipe) return;
          inertiaTailActive = false;
        }

        lastAnyWheelTime = now;
        prevAbsDeltaY = absDelta;

        // Accumulate gentle ramp-up ticks from a fresh swipe so the first scroll always triggers
        if (now - lastAccumTime > 120 || (wheelAccum !== 0 && Math.sign(wheelAccum) !== dir)) {
          wheelAccum = 0;
        }
        wheelAccum += delta;
        lastAccumTime = now;

        if (Math.abs(wheelAccum) < 12) return;

        wheelAccum = 0;
        lastScrollDir = dir;
        inertiaTailActive = true;

        if (dir > 0) {
          handleForwardNavigation();
        } else {
          handleBackwardNavigation();
        }
      };

      // Keyboard navigation (ArrowDown, ArrowUp, PageDown, PageUp, Space, Home, End)
      const handleKeyDown = (e) => {
        if (e.target.closest('input, textarea, select, button, [contenteditable="true"]')) return;
        if (isAnimatingRef.current) {
          if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'].includes(e.code)) {
            e.preventDefault();
          }
          return;
        }

        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        const snapStartTop = getSnapStartTop();
        const freeStartTop = getFreeScrollTop();
        const inTopFree = currentScrollY < snapStartTop - 2;
        const inBottomFree = currentScrollY >= freeStartTop - 2;

        if (e.code === 'ArrowDown' || e.code === 'PageDown' || (e.code === 'Space' && !e.shiftKey)) {
          if ((inTopFree && currentScrollY < snapStartTop - 12) || inBottomFree) return;
          e.preventDefault();
          handleForwardNavigation();
        } else if (e.code === 'ArrowUp' || e.code === 'PageUp' || (e.code === 'Space' && e.shiftKey)) {
          if (inTopFree || (inBottomFree && currentScrollY > freeStartTop + 12)) return;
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
      let touchStartedInTopFree = false;
      let touchStartedInFreeZone = false;
      let touchStartedOutsideCore = false;
      let touchUsesNativeScroll = false;
      let isTouchActive = false;
      const handleTouchStart = (e) => {
        clearTimeout(snapZoneSettleTimer);
        isTouchActive = true;
        touchUsesNativeScroll = Boolean(e.target.closest('.mobile-nav-drawer, .tabby-chat-widget, .community-modal, .first-visit-modal-backdrop'));
        if (e.touches && e.touches.length > 0) {
          touchStartY = e.touches[0].clientY;
          touchStartX = e.touches[0].clientX;
          const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
          const startIdx = getSectionIndexAtY(currentScrollY);
          touchStartedOutsideCore = startIdx < 2 || startIdx > 6;
          allowSnapBypass = touchStartedOutsideCore;
          touchStartedInTopFree = currentScrollY < getSnapStartTop() - 2;
          touchStartedInFreeZone = currentScrollY >= getFreeScrollTop() - 2;
        }
      };

      const handleTouchMove = (e) => {
        if (touchUsesNativeScroll || e.touches?.length > 1) return;
        if (touchStartedOutsideCore) return;
        if (isAnimatingRef.current) {
          e.preventDefault();
          return;
        }
        if (e.touches && e.touches.length > 0) {
          const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
          const snapStartTop = getSnapStartTop();
          const freeStartTop = getFreeScrollTop();
          const swipeY = touchStartY - e.touches[0].clientY;
          if (touchStartedInTopFree && (swipeY <= 0 || currentScrollY < snapStartTop - 2)) {
            return;
          }
          if (touchStartedInFreeZone && (swipeY >= 0 || currentScrollY > freeStartTop + 2)) {
            return;
          }
          const dy = Math.abs(e.touches[0].clientY - touchStartY);
          const dx = Math.abs(e.touches[0].clientX - touchStartX);
          if (dy > 8 && dy > dx) {
            e.preventDefault();
          }
        }
      };

      const handleTouchEnd = (e) => {
        isTouchActive = false;
        if (touchUsesNativeScroll) return;
        if (touchStartedOutsideCore) return;
        if (isAnimatingRef.current) return;
        if (!e.changedTouches || e.changedTouches.length === 0) return;

        const diffY = touchStartY - e.changedTouches[0].clientY;
        const diffX = touchStartX - e.changedTouches[0].clientX;
        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        const snapStartTop = getSnapStartTop();
        const freeStartTop = getFreeScrollTop();

        if (touchStartedInTopFree) {
          const snapEntryThreshold = snapStartTop - Math.min(window.innerHeight * 0.22, 160);
          if (diffY > 0 && currentScrollY >= snapEntryThreshold && currentScrollY < freeStartTop - 2) {
            goToSection(SNAP_START_INDEX, 0.65);
          }
          return;
        }
        if (touchStartedInFreeZone) {
          const snapBackThreshold = freeStartTop - Math.min(window.innerHeight * 0.18, 120);
          if (diffY < 0 && currentScrollY <= snapBackThreshold && currentScrollY >= snapStartTop - 2) {
            goToSection(FREE_SCROLL_START_INDEX - 1, 0.65, false);
          }
          return;
        }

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
          el = document.querySelector('#shop, .closing-footer-screen');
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
          goToSection(idx, 1.4, false, true);
        }
      };

      // Keep currentIndexRef and section entrances synced during native free-scrolling (Sections 1-3 & 7+)
      const handleNativeScroll = () => {
        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
        const scrollingDown = currentScrollY > lastNativeScrollY;
        lastNativeScrollY = currentScrollY;

        if (isAnimatingRef.current) return;
        sections = getSections();
        const snapStartTop = getSnapStartTop();
        const freeStartTop = getFreeScrollTop();

        if (allowSnapBypass) {
          clearTimeout(bypassResetTimer);
          bypassResetTimer = window.setTimeout(() => {
            allowSnapBypass = false;
            const settledY = window.pageYOffset || document.documentElement.scrollTop;
            currentIndexRef.current = getSectionIndexAtY(settledY);
          }, 180);
          const idx = getSectionIndexAtY(currentScrollY);
          currentIndexRef.current = idx;
          if (sections[idx]) animateSectionEntrance(sections[idx]);
          return;
        }

        // Snap cleanly into Section 4 (#how-it-works) when scrolling down past Section 3 (#why-now)
        const snapEntryThreshold = snapStartTop - Math.min(window.innerHeight * 0.22, 160);
        if (!isTouchActive && scrollingDown && currentIndexRef.current < SNAP_START_INDEX && currentScrollY >= snapEntryThreshold && currentScrollY < freeStartTop - 2) {
          goToSection(SNAP_START_INDEX, 0.65);
          return;
        }

        // Keep Sections 1-3 synced during free native scroll
        if (currentScrollY < snapStartTop - 2) {
          const triggerY = currentScrollY + window.innerHeight * 0.35;
          for (let i = 0; i < SNAP_START_INDEX; i++) {
            const sec = sections[i];
            if (!sec) continue;
            const top = sec.getBoundingClientRect().top + currentScrollY;
            const bottom = top + sec.offsetHeight;
            if (triggerY >= top && triggerY < bottom) {
              currentIndexRef.current = i;
              animateSectionEntrance(sec);
              break;
            }
          }
          return;
        }

        const snapBackThreshold = freeStartTop - Math.min(window.innerHeight * 0.18, 120);
        if (!isTouchActive && !scrollingDown && currentIndexRef.current >= FREE_SCROLL_START_INDEX && currentScrollY <= snapBackThreshold && currentScrollY >= snapStartTop - 2) {
          goToSection(FREE_SCROLL_START_INDEX - 1, 0.65, false);
          return;
        }

        // Keep active index synced inside Snap Zone (Sections 4-6) & snap to nearest if settled halfway
        clearTimeout(snapZoneSettleTimer);
        if (currentScrollY >= snapStartTop - 2 && currentScrollY < freeStartTop - 2) {
          let nearestIdx = SNAP_START_INDEX;
          let minDist = Infinity;
          for (let i = SNAP_START_INDEX; i < FREE_SCROLL_START_INDEX; i++) {
            const sec = sections[i];
            if (!sec) continue;
            const top = sec.getBoundingClientRect().top + currentScrollY;
            const dist = Math.abs(top - currentScrollY);
            if (dist < minDist) {
              minDist = dist;
              nearestIdx = i;
            }
          }
          currentIndexRef.current = nearestIdx;
          if (sections[nearestIdx]) animateSectionEntrance(sections[nearestIdx]);

          if (!isTouchActive && minDist > 6) {
            snapZoneSettleTimer = window.setTimeout(() => {
              if (!isAnimatingRef.current && !isTouchActive && !allowSnapBypass) {
                goToSection(nearestIdx, 0.45);
              }
            }, 140);
          }
        }

        if (currentScrollY >= freeStartTop - 2) {
          const triggerY = currentScrollY + window.innerHeight * 0.35;
          for (let i = FREE_SCROLL_START_INDEX; i < sections.length; i++) {
            const sec = sections[i];
            const top = sec.getBoundingClientRect().top + currentScrollY;
            const bottom = top + sec.offsetHeight;
            if (triggerY >= top && triggerY < bottom) {
              currentIndexRef.current = i;
              animateSectionEntrance(sec);
              break;
            }
          }
        }
      };

      // Keep current section aligned on width/orientation change (ignore mobile URL bar height changes)
      let lastResizeWidth = window.innerWidth;
      const handleResize = () => {
        const nextWidth = window.innerWidth;
        const widthChanged = nextWidth !== lastResizeWidth;
        lastResizeWidth = nextWidth;

        sections = getSections();
        if (widthChanged && currentIndexRef.current >= SNAP_START_INDEX && currentIndexRef.current < FREE_SCROLL_START_INDEX) {
          const activeEl = sections[currentIndexRef.current];
          if (activeEl) {
            const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
            const targetY = activeEl.getBoundingClientRect().top + currentScrollY;
            window.scrollTo(0, targetY);
            ScrollTrigger.update();
          }
        } else {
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
      window.addEventListener('scroll', handleNativeScroll, { passive: true });
      document.addEventListener('click', handleAnchorClick);

      cleanupListeners = () => {
        clearTimeout(bypassResetTimer);
        clearTimeout(snapZoneSettleTimer);
        window.removeEventListener('wheel', handleWheel);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('touchstart', handleTouchStart);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleTouchEnd);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleNativeScroll);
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
      <WhyNowSection />
      <JourneySection />
      <TransitSection />
      <ColonSection />
      <BiologicalSystemsSection />
      <ApproachSection />
      <ScienceSection />
      <ResearchInsightsSection />
      <CustomerStoriesSection />
      <CommunitySection />
      <T3BClubSection />
      <FaqSection />
      <GutQuizSection />
      <div className="closing-footer-screen">
        <ClosingSection />
        <Footer />
      </div>
      <TabbyChatWidget />
      <FirstVisitOfferModal />
      <PerfOverlay />
    </main>
  );
}

