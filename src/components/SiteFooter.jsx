import logo from '../assets/images/Brand-LOGO.webp';
import './site-footer.css';

export default function SiteFooter({
  shopHref = '/products/biome-balance',
  topHref,
  topLabel,
  backHref,
  backLabel,
}) {
  const resolvedHref = topHref || backHref || '#top';
  const resolvedLabel = topLabel || backLabel || 'Back to top ↑';

  const handleBack = (e) => {
    if (resolvedHref === '#top') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="tb-site-footer" aria-label="Site footer">
      <div className="tb-site-footer-shell">
        <div className="tb-site-footer-top">
          <div>
            <a href="/" className="tb-site-footer-logo">
              <img src={logo} alt="" />
              THIRD BIOME
            </a>
            <h2>
              Trust the gut.
              <br />
              <em>Question the noise.</em>
            </h2>
            <p>
              A considered approach to gut care.
              <br />
              Explore GTB™, the formulation and the evidence.
            </p>
          </div>
          <nav aria-label="Footer navigation">
            <div>
              <h3>SHOP</h3>
              <a href={shopHref}>Biome Balance</a>
              <a href="/#t3b-club">T3B Club</a>
              <a href="/gut-score">Find your starting point</a>
            </div>
            <div>
              <h3>EXPLORE</h3>
              <a href="/science">Science</a>
              <a href="/evidence">The evidence</a>
              <a href="/scientific-publications">Publications</a>
              <a href="/journal">Journal</a>
            </div>
            <div className="tb-site-footer-support">
              <h3>SUPPORT</h3>
              <a href="/contact">Contact the team</a>
              <a href="/track-order">Track your order</a>
              <a href="/account">Account</a>
            </div>
            <div className="tb-site-footer-mobile-legal">
              <h3>LEGAL</h3>
              <a href="/privacy-policy">Privacy</a>
              <a href="/terms-of-service">Terms</a>
              <a href={resolvedHref} onClick={handleBack}>
                {resolvedLabel}
              </a>
            </div>
          </nav>
        </div>
        <div className="tb-site-footer-bottom">
          <span>© {new Date().getFullYear()} Third Biome</span>
          <div>
            <a href="/privacy-policy">Privacy</a>
            <a href="/terms-of-service">Terms</a>
            <a href={resolvedHref} onClick={handleBack} className="tb-site-footer-back">
              {resolvedLabel}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
