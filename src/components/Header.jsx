import React, { memo } from 'react';
import brandLogo from '../assets/images/Brand-LOGO.webp';

function Header() {
  return (
    <header className="site-header-wrapper">
      <div className="site-header">
        <a className="brand" href="#home" aria-label="Third Biome home">
          <img className="brand-logo" src={brandLogo} alt="" aria-hidden="true" />
          <span>THIRD BIOME</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#product">Product</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#science">Science</a>
          <a className="nav-shop" href="#shop">Shop</a>
        </nav>
      </div>
    </header>
  );
}

export default memo(Header);
