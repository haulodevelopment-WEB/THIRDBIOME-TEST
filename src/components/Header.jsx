import React from 'react';
import brandLogo from '../assets/images/Brand-LOGO.png';
export default function Header() {
  return (
    <header className="site-header">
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
    </header>
  );
}
