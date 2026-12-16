import { memo, useState, useEffect, useCallback } from 'react';
import { ArrowRightIcon } from './ArrowIcon.jsx';
import brandLogo from '../assets/images/Brand-LOGO.webp';
import { SoapBubbleButton, SoapBubbleMaterial } from './soap-bubble';
import CartDrawer from './CartDrawer.jsx';
import { openCartDrawer, useCart } from '../utils/cartStore.js';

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
  const isJournal = currentPath === '/journal';
  const isGutScore = currentPath === '/gut-score';
  const homeLink = (hash) => (shopPage || isAbout || isJournal || isGutScore ? `/${hash}` : hash);
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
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
            <SoapBubbleButton
              as="a"
              href="#"
              onClick={(e) => e.preventDefault()}
              className="header-nav-bubble-btn"
              tint="rgba(255, 255, 255, 0.7)"
              opacity={0.35}
            >
              Science
            </SoapBubbleButton>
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
              href="#"
              onClick={(e) => e.preventDefault()}
              className="header-nav-bubble-btn"
              tint="rgba(255, 255, 255, 0.7)"
              opacity={0.35}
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
              aria-label={`Open cart (${totalItems} items)`}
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
            aria-label={`Open cart (${totalItems} items)`}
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
          <a
            href="#"
            className="mobile-nav-link mobile-nav-link--purple"
            onClick={(e) => {
              e.preventDefault();
              closeMenu();
            }}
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
          </a>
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
            href="#"
            className="mobile-nav-link"
            onClick={(e) => {
              e.preventDefault();
              closeMenu();
            }}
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
          <div className="mobile-nav-divider" />
          <a href="/products/biome-balance" className="mobile-nav-cta" onClick={closeMenu}>
            <div className="mobile-nav-cta-text">
              <span>Explore Biome Balance</span>
              <strong>Shop Now <ArrowRightIcon /></strong>
            </div>
          </a>
        </nav>
      </div>
    </header>
    <CartDrawer />
    </>
  );
}

export default memo(Header);
