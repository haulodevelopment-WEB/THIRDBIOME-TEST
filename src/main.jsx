import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
const App = lazy(() => import('./App.jsx'));
const ShopPage = lazy(() => import('./pages/ShopPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const JournalPage = lazy(() => import('./pages/JournalPage.jsx'));
const GutScorePage = lazy(() => import('./pages/GutScorePage.jsx'));
const DigestionNormalArticlePage = lazy(() => import('./pages/DigestionNormalArticlePage.jsx'));
const GutFeelsOffArticlePage = lazy(() => import('./pages/GutFeelsOffArticlePage.jsx'));
const MicroencapsulatedTributyrateArticlePage = lazy(() => import('./pages/MicroencapsulatedTributyrateArticlePage.jsx'));
const GutTalksToBrainArticlePage = lazy(() => import('./pages/GutTalksToBrainArticlePage.jsx'));
const GutBrainAxisMoodEnergyArticlePage = lazy(() => import('./pages/GutBrainAxisMoodEnergyArticlePage.jsx'));
const BloatedAfterEveryMealArticlePage = lazy(() => import('./pages/BloatedAfterEveryMealArticlePage.jsx'));
const ProbioticsFailPostbioticFixArticlePage = lazy(() => import('./pages/ProbioticsFailPostbioticFixArticlePage.jsx'));
const WhatIsButyrateArticlePage = lazy(() => import('./pages/WhatIsButyrateArticlePage.jsx'));
const PostbioticsVsProbioticsVsPrebioticsArticlePage = lazy(() => import('./pages/PostbioticsVsProbioticsVsPrebioticsArticlePage.jsx'));
const ThirdBiomeStoryArticlePage = lazy(() => import('./pages/ThirdBiomeStoryArticlePage.jsx'));
const UnderstandingPostbioticsGuideArticlePage = lazy(() => import('./pages/UnderstandingPostbioticsGuideArticlePage.jsx'));
const EvidencePage = lazy(() => import('./pages/EvidencePage.jsx'));
const SciencePage = lazy(() => import('./pages/SciencePage.jsx'));
const ScientificPublicationsPage = lazy(() => import('./pages/ScientificPublicationsPage.jsx'));
const Paper1IbsCaseSeriesPage = lazy(() => import('./pages/Paper1IbsCaseSeriesPage.jsx'));
const Paper2ButyrateGapIndianDietsPage = lazy(() => import('./pages/Paper2ButyrateGapIndianDietsPage.jsx'));
const Paper3GutBladderAxisPage = lazy(() => import('./pages/Paper3GutBladderAxisPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage.jsx'));
const TermsPage = lazy(() => import('./pages/TermsPage.jsx'));
const CareersPage = lazy(() => import('./pages/CareersPage.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage.jsx'));
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'));
const path = window.location.pathname.replace(/\/$/, '');
const isShop = ['/shop', '/products/biome-balance'].includes(path);
const isCheckout = path === '/checkout';
const isAbout = path === '/about';
const isContact = path === '/contact';
const isPrivacyPolicy = path === '/privacy-policy';
const isTerms = path === '/terms-of-service' || path === '/terms';
const isCareers = path === '/careers';
// Retire plaintext demo credentials and the simulated identity only.
try {
  localStorage.removeItem('thirdbiome_users_v1');
  localStorage.removeItem('thirdbiome_session_v1');
} catch { /* Storage may be disabled. */ }

const isSignIn = path === '/sign-in';
const isSignUp = path === '/sign-up';
const isAccount = path === '/account';
const isTrackOrder = path === '/track-order';
const isScience = path === '/science';
const isScientificPublications = path === '/scientific-publications';
const isPaper1IbsCaseSeries = path === '/scientific-publications/microencapsulated-glycerol-tributyrate-ibs-case-series';
const isPaper2ButyrateGap = path === '/scientific-publications/butyrate-gap-indian-diets-narrative-review';
const isPaper3GutBladder = path === '/scientific-publications/postbiotic-strategies-gut-bladder-axis-ruti';
const isJournal = path === '/journal';
const isDigestionArticle = path === '/journal/why-is-my-digestion-not-normal';
const isGutFeelsOffArticle = path === '/journal/why-does-your-gut-feel-off';
const isTributyrateArticle = path === '/journal/how-does-microencapsulated-tributyrate-work';
const isGutTalksToBrainArticle = path === '/journal/how-your-gut-talks-to-your-brain';
const isGutBrainMoodEnergyArticle = path === '/journal/the-gut-brain-axis-mood-focus-energy';
const isBloatedArticle = path === '/journal/feeling-bloated-after-every-meal';
const isProbioticsFailArticle = path === '/journal/why-probiotics-fail-and-the-postbiotic-fix';
const isWhatIsButyrateArticle = path === '/journal/what-is-butyrate';
const isPostbioticsVsArticle = path === '/journal/postbiotics-vs-probiotics-vs-prebiotics';
const isStoryArticle = path === '/journal/third-biome-story';
const isUnderstandingPostbioticsArticle = path === '/journal/understanding-postbiotics';
const isEvidence = path === '/evidence';
const isGutScore = path === '/gut-score';
import './styles/global.css';
import './styles/opening-responsive.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={<div style={{ padding: 40, background: "white" }}>Loading Third Biome…</div>}>
      {isCheckout ? <CheckoutPage /> : isShop ? <ShopPage /> : path === '/reset-password' ? <AuthPage initialMode="reset" /> : isSignIn ? <AuthPage initialMode="signin" /> : isSignUp ? <AuthPage initialMode="signup" /> : isAccount ? <AccountPage /> : isTrackOrder ? <TrackOrderPage /> : isCareers ? <CareersPage /> : isTerms ? <TermsPage /> : isPrivacyPolicy ? <PrivacyPolicyPage /> : isContact ? <ContactPage /> : isAbout ? <AboutPage /> : isPaper3GutBladder ? <Paper3GutBladderAxisPage /> : isPaper2ButyrateGap ? <Paper2ButyrateGapIndianDietsPage /> : isPaper1IbsCaseSeries ? <Paper1IbsCaseSeriesPage /> : isScientificPublications ? <ScientificPublicationsPage /> : isScience ? <SciencePage /> : isDigestionArticle ? <DigestionNormalArticlePage /> : isGutFeelsOffArticle ? <GutFeelsOffArticlePage /> : isTributyrateArticle ? <MicroencapsulatedTributyrateArticlePage /> : isGutTalksToBrainArticle ? <GutTalksToBrainArticlePage /> : isGutBrainMoodEnergyArticle ? <GutBrainAxisMoodEnergyArticlePage /> : isBloatedArticle ? <BloatedAfterEveryMealArticlePage /> : isProbioticsFailArticle ? <ProbioticsFailPostbioticFixArticlePage /> : isWhatIsButyrateArticle ? <WhatIsButyrateArticlePage /> : isPostbioticsVsArticle ? <PostbioticsVsProbioticsVsPrebioticsArticlePage /> : isStoryArticle ? <ThirdBiomeStoryArticlePage /> : isUnderstandingPostbioticsArticle ? <UnderstandingPostbioticsGuideArticlePage /> : isEvidence ? <EvidencePage /> : isJournal ? <JournalPage /> : isGutScore ? <GutScorePage /> : <App />}
    </Suspense>
  </React.StrictMode>,
);
