import { memo } from 'react';
import brandLogo from '../assets/images/Brand-LOGO.webp';
import './footer.css';

const FOOTER_GROUPS = [
  {
    heading: 'Explore',
    links: [
      { label: 'Biome Balance', href: '/products/biome-balance' },
      { label: 'About Third Biome', href: '#approach' },
      { label: 'Customer stories', href: '#customer-stories' },
    ],
  },
  {
    heading: 'Learn',
    links: [
      { label: 'Science', href: '#science' },
      { label: 'Publications', href: 'https://thirdbiome.com/science', external: true },
      { label: 'Journal', href: 'https://thirdbiome.com/journal', external: true },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'Contact', href: 'https://thirdbiome.com/contact', external: true },
      { label: 'Track order', href: 'https://thirdbiome.com/track-order', external: true },
      { label: 'Shipping and returns', href: 'https://thirdbiome.com/shipping-returns', external: true },
    ],
  },
];

function Footer() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="site-footer-inner">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <a className="site-footer-logo" href="#home" aria-label="Third Biome home">
              <img src={brandLogo} alt="" aria-hidden="true" />
              <span>THIRD BIOME</span>
            </a>
            <p className="site-footer-intro">
              Third Biome develops gut-care formulations centred on GTB™ and butyrate.
            </p>
          </div>

          <nav className="site-footer-columns" aria-label="Footer navigation">
            {FOOTER_GROUPS.map((group) => (
              <div className="site-footer-group" key={group.heading}>
                <h3>{group.heading}</h3>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target={link.external ? '_blank' : undefined}
                        rel={link.external ? 'noopener noreferrer' : undefined}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="site-footer-bottom">
          <p className="site-footer-copy">© {new Date().getFullYear()} Third Biome. All rights reserved.</p>
          <div className="site-footer-legal">
            <a href="https://thirdbiome.com/privacy-policy" target="_blank" rel="noopener noreferrer">
              Privacy
            </a>
            <a href="https://thirdbiome.com/terms" target="_blank" rel="noopener noreferrer">
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
