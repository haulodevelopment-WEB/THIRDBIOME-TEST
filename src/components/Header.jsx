import { memo, useState, useEffect, useCallback } from 'react';
import brandLogo from '../assets/images/Brand-LOGO.webp';
import { SoapBubbleButton, SoapBubbleMaterial } from './soap-bubble';

function Header() {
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
    <header className={`site-header-wrapper ${menuOpen ? 'menu-open' : ''}`} data-theme="light">
      <div className="site-header">
        <a className="brand" href="#home" aria-label="Third Biome home" onClick={closeMenu}>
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
              href="#product"
              className="header-nav-bubble-btn"
              tint="rgba(255, 255, 255, 0.7)"
              opacity={0.35}
            >
              Product
            </SoapBubbleButton>
            <SoapBubbleButton
              as="a"
              href="#how-it-works"
              className="header-nav-bubble-btn"
              tint="rgba(255, 255, 255, 0.7)"
              opacity={0.35}
            >
              How It Works
            </SoapBubbleButton>
            <SoapBubbleButton
              as="a"
              href="#science"
              className="header-nav-bubble-btn"
              tint="rgba(255, 255, 255, 0.7)"
              opacity={0.35}
            >
              Science
            </SoapBubbleButton>
            <SoapBubbleButton
              as="a"
              href="#shop"
              className="nav-shop header-nav-shop-bubble"
              tint="#50643d"
              opacity={0.95}
            >
              Shop
            </SoapBubbleButton>
          </nav>
        </SoapBubbleMaterial>

        {/* Mobile Header Actions */}
        <div className="mobile-header-actions">
          <a className="nav-shop mobile-nav-shop" href="#shop" onClick={closeMenu}>
            Shop
          </a>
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
          <a href="#home" className="mobile-nav-link" onClick={closeMenu}>
            <span className="mobile-nav-num">01</span>
            <span className="mobile-nav-title">Home</span>
          </a>
          <a href="#product" className="mobile-nav-link" onClick={closeMenu}>
            <span className="mobile-nav-num">02</span>
            <span className="mobile-nav-title">Product</span>
          </a>
          <a href="#how-it-works" className="mobile-nav-link" onClick={closeMenu}>
            <span className="mobile-nav-num">03</span>
            <span className="mobile-nav-title">How It Works</span>
          </a>
          <a href="#science" className="mobile-nav-link" onClick={closeMenu}>
            <span className="mobile-nav-num">07</span>
            <span className="mobile-nav-title">Science</span>
          </a>
          <div className="mobile-nav-divider" />
          <a href="#shop" className="mobile-nav-cta" onClick={closeMenu}>
            <span>Explore Biome Balance</span>
            <strong>Shop Now &rarr;</strong>
          </a>
        </nav>
      </div>
    </header>
  );
}

export default memo(Header);
