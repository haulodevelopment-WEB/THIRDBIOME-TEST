import { memo, useState, useEffect, useCallback, useRef } from 'react';
import { ArrowRightIcon } from './ArrowIcon.jsx';
import brandLogo from '../assets/images/Brand-LOGO.webp';
import sciMoleculeImg from '../assets/images/7th-Section-Molecule.webp';
import sciCapsuleImg from '../assets/images/gtb-glass-capsule.webp';
import sciLiningImg from '../assets/images/feature-gut-lining.webp';
import sciSignallingImg from '../assets/images/science-menu/published-research.jpg';
import sciClinicalImg from '../assets/images/science-menu/clinical-studies.jpg';
import sciPublicationsImg from '../assets/images/science-menu/scientific-publications.jpg';
import { SoapBubbleButton, SoapBubbleMaterial } from './soap-bubble';
import CartDrawer from './CartDrawer.jsx';
import { openCartDrawer, useCart } from '../utils/cartStore.js';
import './header-mega-menu.css';

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="17" cy="20" r="1.5" />
      <path d="M3 4h2.5l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L21 7H6.2" />
    </svg>
  );
}

function Header({ shopPage = false }) {
  const currentPath =
    typeof window !== 'undefined' ? window.location.pathname.replace(/\/$/, '') : '';
  const isAbout = currentPath === '/about';
  const isScience =
    currentPath === '/science' ||
    currentPath === '/scientific-publications' ||
    currentPath.startsWith('/scientific-publications/');
  const isJournal = currentPath === '/journal' || currentPath.startsWith('/journal/');
  const isEvidence = currentPath === '/evidence';
  const isGutScore = currentPath === '/gut-score';
  const isContact = currentPath === '/contact';
  const isPrivacyPolicy = currentPath === '/privacy-policy';
  const isTerms = currentPath === '/terms-of-service' || currentPath === '/terms';
  const isCareers = currentPath === '/careers';
  const isAccount = ['/sign-in', '/sign-up', '/account', '/track-order'].includes(currentPath);
  const homeLink = (hash) =>
    shopPage ||
    isAbout ||
    isScience ||
    isJournal ||
    isEvidence ||
    isGutScore ||
    isContact ||
    isPrivacyPolicy ||
    isTerms ||
    isCareers ||
    isAccount
      ? `/${hash}`
      : hash;
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scienceOpen, setScienceOpen] = useState(false);
  const [scienceTab, setScienceTab] = useState('research');
  const [activeDeckIdx, setActiveDeckIdx] = useState(0);
  const [deckTilt, setDeckTilt] = useState({ rx: 0, ry: 0 });
  const [mobileScienceOpen, setMobileScienceOpen] = useState(false);
  const scienceCloseTimerRef = useRef(null);

  const researchItems = [
    { num: '01', title: 'Scientific Publications', href: '/scientific-publications', image: sciPublicationsImg, featured: true },
    { num: '02', title: 'Published Research', href: '/journal', image: sciSignallingImg },
    { num: '03', title: 'Clinical Studies', href: '/evidence', image: sciClinicalImg },
  ];

  const scienceItems = [
    { num: '01', title: 'Microbiome Science', href: '/science#postbiotic-science', image: sciMoleculeImg },
    { num: '02', title: 'Our Technology', href: '/science#how-it-works', image: sciCapsuleImg },
    { num: '03', title: 'Scientific Approach', href: '/science#study-summary', image: sciLiningImg },
  ];

  const activeDeckList = scienceTab === 'science' ? scienceItems : researchItems;
  const activeDeckCard = activeDeckList[activeDeckIdx] || activeDeckList[0];

  const openScienceMenu = useCallback(() => {
    if (scienceCloseTimerRef.current) {
      clearTimeout(scienceCloseTimerRef.current);
      scienceCloseTimerRef.current = null;
    }
    setScienceOpen(true);
  }, []);

  const scheduleCloseScienceMenu = useCallback(() => {
    if (scienceCloseTimerRef.current) clearTimeout(scienceCloseTimerRef.current);
    scienceCloseTimerRef.current = setTimeout(() => {
      setScienceOpen(false);
      scienceCloseTimerRef.current = null;
    }, 150);
  }, []);

  useEffect(() => {
    return () => {
      if (scienceCloseTimerRef.current) clearTimeout(scienceCloseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!scienceOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setScienceOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scienceOpen]);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setMobileScienceOpen(false);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, closeMenu]);

  return (
    <>
    <header className={`site-header-wrapper ${menuOpen ? 'menu-open' : ''}`} data-theme="light">
      <div className="site-header">
        <a className="brand" href={homeLink("#home")} aria-label="Third Biome home" onClick={closeMenu}>
          <img className="brand-logo" src={brandLogo} alt="" aria-hidden="true" />
          <span>THIRD BIOME</span>
        </a>

        {/* Desktop Navigation */}
        <SoapBubbleMaterial
          glass={0.95}
          iridescence={0.5}
          filmScale={4.85}
          oilOpacity={1}
          oilCoverage={0.73}
          oilEdge={18}
          oilEdgeFade={2.33}
          clearCenter={0.57}
          thickness={480}
          drainage={0.35}
          swirl={0.5}
          reflectivity={1.3}
          refraction={0.15}
          dispersion={1}
          bevel={14}
          windowLength={1.3}
          windowMargin={0.85}
          windowBend={0.75}
          windowSize={0.75}
          windowWidth={0.8}
          windowGradient={0.96}
          windowHead={0.7}
          windowTail={0.6}
          glintSize={1.65}
          glintIntensity={0}
          glintDistance={-0.45}
          glintHeight={0.65}
          windowIntensity={0.85}
          windowTwin={false}
          bottomShadeColor="#ffffff"
          environment="soft"
        >
          <nav className="main-nav desktop-nav" aria-label="Main navigation">
            <SoapBubbleButton
              as="a"
              href="/products/biome-balance"
              className={`header-nav-bubble-btn${shopPage ? ' is-active' : ''}`}
              aria-current={shopPage ? 'page' : undefined}
              tint="rgba(255, 255, 255, 0.7)"
              opacity={0.35}
            >
              Shop
            </SoapBubbleButton>
            <div
              className="tb-science-nav-wrap"
              onMouseEnter={openScienceMenu}
              onMouseLeave={scheduleCloseScienceMenu}
            >
              <SoapBubbleButton
                as="a"
                href="/science"
                onClick={() => setScienceOpen(false)}
                className={`header-nav-bubble-btn${scienceOpen || isScience ? ' is-active' : ''}`}
                tint={scienceOpen || isScience ? '#8b5cc2' : 'rgba(255, 255, 255, 0.7)'}
                opacity={scienceOpen || isScience ? 0.92 : 0.35}
                aria-current={isScience ? 'page' : undefined}
                aria-expanded={scienceOpen}
                aria-haspopup="true"
              >
                Science
              </SoapBubbleButton>
            </div>
            <SoapBubbleButton
              as="a"
              href="/about"
              className={`header-nav-bubble-btn${isAbout ? ' is-active' : ''}`}
              tint={isAbout ? '#8b5cc2' : 'rgba(255, 255, 255, 0.7)'}
              opacity={isAbout ? 0.92 : 0.35}
              aria-current={isAbout ? 'page' : undefined}
            >
              About
            </SoapBubbleButton>
            <SoapBubbleButton
              as="a"
              href="/journal"
              className={`header-nav-bubble-btn${isJournal ? ' is-active' : ''}`}
              tint={isJournal ? '#8b5cc2' : 'rgba(255, 255, 255, 0.7)'}
              opacity={isJournal ? 0.92 : 0.35}
              aria-current={isJournal ? 'page' : undefined}
            >
              Journal
            </SoapBubbleButton>
            <SoapBubbleButton
              as="a"
              href="/evidence"
              className={`header-nav-bubble-btn${isEvidence ? ' is-active' : ''}`}
              tint={isEvidence ? '#8b5cc2' : 'rgba(255, 255, 255, 0.7)'}
              opacity={isEvidence ? 0.92 : 0.35}
              aria-current={isEvidence ? 'page' : undefined}
            >
              Evidence
            </SoapBubbleButton>
            <SoapBubbleButton
              as="a"
              href="/gut-score"
              className={`header-nav-bubble-btn${isGutScore ? ' is-active' : ''}`}
              tint={isGutScore ? '#8b5cc2' : 'rgba(255, 255, 255, 0.7)'}
              opacity={isGutScore ? 0.92 : 0.35}
              aria-current={isGutScore ? 'page' : undefined}
            >
              Gut Score
            </SoapBubbleButton>
            <SoapBubbleButton
              as="button"
              type="button"
              onClick={openCartDrawer}
              className="nav-shop header-nav-shop-bubble nav-cart"
              tint="rgba(98, 131, 51, 0.7)"
              opacity={0.45}
              aria-description={`Open cart with ${totalItems} ${totalItems === 1 ? "item" : "items"}`}
            >
              <CartIcon />
              <span>Cart</span>
              {totalItems > 0 && <span className="nav-cart-badge">{totalItems}</span>}
            </SoapBubbleButton>
          </nav>
        </SoapBubbleMaterial>

        {/* Mobile Header Actions */}
        <div className="mobile-header-actions">
          <button
            type="button"
            className="nav-shop mobile-nav-shop nav-cart"
            onClick={() => {
              closeMenu();
              openCartDrawer();
            }}
            aria-description={`Open cart with ${totalItems} ${totalItems === 1 ? "item" : "items"}`}
          >
            <CartIcon />
            <span>Cart</span>
            {totalItems > 0 && <span className="nav-cart-badge">{totalItems}</span>}
          </button>
          <button
            type="button"
            className={`mobile-menu-toggle ${menuOpen ? 'is-active' : ''}`}
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="hamburger-line line-1" />
            <span className="hamburger-line line-2" />
            <span className="hamburger-line line-3" />
          </button>
        </div>
      </div>

      {/* Desktop Interactive 3D Science Visual Deck */}
      <div
        className={`tb-science-mega${scienceOpen ? ' is-open' : ''}`}
        onMouseEnter={openScienceMenu}
        onMouseLeave={() => {
          setDeckTilt({ rx: 0, ry: 0 });
          scheduleCloseScienceMenu();
        }}
        role="region"
        aria-label="Science and Research menu"
        aria-hidden={!scienceOpen}
      >
        <div className="tb-deck-grid">
          <div className="tb-deck-left">
            <div className="tb-deck-tabs" role="tablist" aria-label="Science categories">
              <div
                className={`tb-deck-tab-thumb${scienceTab === 'science' ? ' is-second' : ''}`}
                aria-hidden="true"
              />
              <button
                type="button"
                role="tab"
                aria-selected={scienceTab === 'research'}
                className={`tb-deck-tab${scienceTab === 'research' ? ' is-active' : ''}`}
                onMouseEnter={() => {
                  setScienceTab('research');
                  setActiveDeckIdx(0);
                }}
                onClick={() => {
                  setScienceTab('research');
                  setActiveDeckIdx(0);
                }}
              >
                Research
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scienceTab === 'science'}
                className={`tb-deck-tab${scienceTab === 'science' ? ' is-active' : ''}`}
                onMouseEnter={() => {
                  setScienceTab('science');
                  setActiveDeckIdx(0);
                }}
                onClick={() => {
                  setScienceTab('science');
                  setActiveDeckIdx(0);
                }}
              >
                Our Science
              </button>
            </div>

            <div className="tb-deck-list">
              {activeDeckList.map((item, idx) => (
                <a
                  key={item.title}
                  href={item.href}
                  className={`tb-deck-item${activeDeckIdx === idx ? ' is-active' : ''}${item.featured ? ' is-featured' : ''}`}
                  onMouseEnter={() => setActiveDeckIdx(idx)}
                  onFocus={() => setActiveDeckIdx(idx)}
                  onClick={(e) => {
                    if (item.href === '#') e.preventDefault();
                    setScienceOpen(false);
                  }}
                >
                  <div className="tb-deck-item-left">
                    <span className="tb-deck-num">{item.num}</span>
                    <strong>{item.title}</strong>
                    {item.featured && <span className="tb-deck-badge">Featured</span>}
                  </div>
                  <span className="tb-deck-arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div
            className="tb-deck-stage"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              setDeckTilt({ rx: -ny * 12, ry: nx * 14 });
            }}
            onMouseLeave={() => setDeckTilt({ rx: 0, ry: 0 })}
          >
            <a
              key={`${scienceTab}-${activeDeckIdx}`}
              href={activeDeckCard.href}
              className={`tb-deck-card3d${scienceTab === 'research' ? ' is-research' : ''}`}
              style={{
                transform: `rotateX(${deckTilt.rx}deg) rotateY(${deckTilt.ry}deg)`,
              }}
              onClick={(e) => {
                if (activeDeckCard.href === '#') e.preventDefault();
                setScienceOpen(false);
              }}
            >
              <img src={activeDeckCard.image} alt={activeDeckCard.title} />
              <div className="tb-deck-card-scrim" aria-hidden="true" />
              <div className="tb-deck-card-bar">
                <strong>{activeDeckCard.title}</strong>
                <span>Explore →</span>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown Drawer */}
      <div className={`mobile-nav-drawer ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <div className="mobile-nav-backdrop" onClick={closeMenu} />
        <nav className="mobile-nav-content" aria-label="Mobile navigation">
          <a href={homeLink("#home")} className="mobile-nav-link" onClick={closeMenu}>
            <span className="mobile-nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
              </svg>
            </span>
            <span className="mobile-nav-title">Home</span>
            <span className="mobile-nav-arrow" aria-hidden="true">&rsaquo;</span>
          </a>
          <a href="/products/biome-balance" className={`mobile-nav-link mobile-nav-link--purple${shopPage ? ' is-active' : ''}`} aria-current={shopPage ? 'page' : undefined} onClick={closeMenu}>
            <span className="mobile-nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="17" cy="20" r="1.5" />
                <path d="M3 4h2.5l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L21 7H6.2" />
              </svg>
            </span>
            <span className="mobile-nav-title">Shop</span>
            <span className="mobile-nav-arrow" aria-hidden="true">&rsaquo;</span>
          </a>
          <div className="tb-mobile-science-group">
            <button
              type="button"
              className={`mobile-nav-link mobile-nav-link--purple tb-mobile-science-trigger${
                isScience ? ' is-active' : ''
              }${mobileScienceOpen ? ' is-open' : ''}`}
              aria-current={isScience ? 'page' : undefined}
              aria-expanded={mobileScienceOpen}
              onClick={() => setMobileScienceOpen((prev) => !prev)}
            >
              <span className="mobile-nav-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 3h6" />
                  <path d="M10 3v5.5L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 8.5V3" />
                  <path d="M7.5 15h9" />
                </svg>
              </span>
              <span className="mobile-nav-title">Science</span>
              <span className="mobile-nav-arrow" aria-hidden="true">&rsaquo;</span>
            </button>
            {mobileScienceOpen && (
              <div className="tb-mobile-science-sub">
                <div className="tb-deck-tabs" role="tablist" aria-label="Mobile science categories">
                  <div
                    className={`tb-deck-tab-thumb${scienceTab === 'science' ? ' is-second' : ''}`}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scienceTab === 'research'}
                    className={`tb-deck-tab${scienceTab === 'research' ? ' is-active' : ''}`}
                    onClick={() => setScienceTab('research')}
                  >
                    Research
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scienceTab === 'science'}
                    className={`tb-deck-tab${scienceTab === 'science' ? ' is-active' : ''}`}
                    onClick={() => setScienceTab('science')}
                  >
                    Our Science
                  </button>
                </div>
                {activeDeckList.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    className={`tb-mobile-science-link${item.featured ? ' is-featured' : ''}`}
                    onClick={(e) => {
                      if (item.href === '#') e.preventDefault();
                      closeMenu();
                    }}
                  >
                    <div className="tb-mobile-science-link-left">
                      <img src={item.image} alt="" />
                      <div className="tb-mobile-science-text">
                        <strong>{item.title}</strong>
                        {item.featured && <span className="tb-deck-badge">Featured</span>}
                      </div>
                    </div>
                    <span>→</span>
                  </a>
                ))}
              </div>
            )}
          </div>
          <a
            href="/about"
            className={`mobile-nav-link mobile-nav-link--purple${isAbout ? ' is-active' : ''}`}
            aria-current={isAbout ? 'page' : undefined}
            onClick={closeMenu}
          >
            <span className="mobile-nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
                <path d="m8.5 8.5 7 7" />
              </svg>
            </span>
            <span className="mobile-nav-title">About</span>
            <span className="mobile-nav-arrow" aria-hidden="true">&rsaquo;</span>
          </a>
          <a
            href="/journal"
            className={`mobile-nav-link mobile-nav-link--purple${isJournal ? ' is-active' : ''}`}
            aria-current={isJournal ? 'page' : undefined}
            onClick={closeMenu}
          >
            <span className="mobile-nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="6" cy="6" r="2.5" />
                <circle cx="18" cy="12" r="2.5" />
                <circle cx="7" cy="18" r="2.5" />
                <path d="M8.3 7.2 15.7 10.8" />
                <path d="M15.7 13.2 9.2 16.8" />
              </svg>
            </span>
            <span className="mobile-nav-title">Journal</span>
            <span className="mobile-nav-arrow" aria-hidden="true">&rsaquo;</span>
          </a>
          <a
            href="/evidence"
            className={`mobile-nav-link mobile-nav-link--purple${isEvidence ? ' is-active' : ''}`}
            aria-current={isEvidence ? 'page' : undefined}
            onClick={closeMenu}
          >
            <span className="mobile-nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </span>
            <span className="mobile-nav-title">Evidence</span>
            <span className="mobile-nav-arrow" aria-hidden="true">&rsaquo;</span>
          </a>
          <a
            href="/gut-score"
            className={`mobile-nav-link mobile-nav-link--purple${isGutScore ? ' is-active' : ''}`}
            aria-current={isGutScore ? 'page' : undefined}
            onClick={closeMenu}
          >
            <span className="mobile-nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 12l4-2.5" />
                <path d="M8 15h8" />
              </svg>
            </span>
            <span className="mobile-nav-title">Gut Score</span>
            <span className="mobile-nav-arrow" aria-hidden="true">&rsaquo;</span>
          </a>
          <a
            href="/account"
            className={`mobile-nav-link mobile-nav-link--purple${isAccount ? ' is-active' : ''}`}
            aria-current={isAccount ? 'page' : undefined}
            onClick={closeMenu}
          >
            <span className="mobile-nav-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
              </svg>
            </span>
            <span className="mobile-nav-title">Account</span>
            <span className="mobile-nav-arrow" aria-hidden="true">&rsaquo;</span>
          </a>
          <div className="mobile-nav-divider" />
          <div className="tb-mobile-legal-links" aria-label="Legal">
            <a href="/privacy-policy" onClick={closeMenu}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>Privacy</span>
            </a>
            <span className="tb-mobile-legal-sep" aria-hidden="true" />
            <a href="/terms-of-service" onClick={closeMenu}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
              </svg>
              <span>Terms</span>
            </a>
          </div>
        </nav>
      </div>
    </header>
    <CartDrawer />
    </>
  );
}

export default memo(Header);
