import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
const App = lazy(() => import('./App.jsx'));
const ShopPage = lazy(() => import('./pages/ShopPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const JournalPage = lazy(() => import('./pages/JournalPage.jsx'));
const GutScorePage = lazy(() => import('./pages/GutScorePage.jsx'));
const path = window.location.pathname.replace(/\/$/, '');
const isShop = ['/shop', '/products/biome-balance'].includes(path);
const isCheckout = path === '/checkout';
const isAbout = path === '/about';
const isJournal = path === '/journal';
const isGutScore = path === '/gut-score';
import './styles/global.css';
import './styles/opening-responsive.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={<div style={{ padding: 40, background: "white" }}>Loading Third Biome…</div>}>
      {isCheckout ? <CheckoutPage /> : isShop ? <ShopPage /> : isAbout ? <AboutPage /> : isJournal ? <JournalPage /> : isGutScore ? <GutScorePage /> : <App />}
    </Suspense>
  </React.StrictMode>,
);
