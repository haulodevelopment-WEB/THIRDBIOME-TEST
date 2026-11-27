import React, { memo, useState, useEffect, useCallback } from 'react';
import brandLogo from '../assets/images/Brand-LOGO.webp';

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
    <header className={`site-header-wrapper ${menuOpen ? 'menu-open' : ''}`}>
      <div className="site-header">
        <a className="brand" href="#home" aria-label="Third Biome home" onClick={closeMenu}>
          <img className="brand-logo" src={brandLogo} alt="" aria-hidden="true" />
          <span>THIRD BIOME</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="main-nav desktop-nav" aria-label="Main navigation">
          <a href="#product">Product</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#science">Science</a>
          <a className="nav-shop" href="#shop">Shop</a>
        </nav>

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
