import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AtlasNavbar } from './components/layout/AtlasNavbar';
import { MonolithFooter } from './components/layout/MonolithFooter';
import { Seo } from './components/seo/Seo';
import { NotFoundPage } from './pages/NotFoundPage';
import { QuickEnquiryModal } from './components/booking/QuickEnquiryModal';
import { LiveChatWidget } from './components/LiveChatWidget';

import { HomePage } from './pages/HomePage';
import { UnderDevelopmentPage } from './pages/UnderDevelopmentPage';

/**
 * UNDER DEVELOPMENT SWITCH:
 * When set to `true`, the public homepage renders the cinematic Under Development experience.
 * All underlying routes (/destinations, /packages, /hotels, /taxi, /planner, /magazine, /contact, etc.)
 * remain 100% intact and functional.
 * To restore full public website instantly, set this flag to `false`.
 */
export const IS_UNDER_DEVELOPMENT = true;

// Route-level code splitting: secondary pages load on demand.
const DestinationsIndexPage = lazy(() => import('./pages/DestinationsPage').then((m) => ({ default: m.DestinationsIndexPage })));
const DestinationDetailPage = lazy(() => import('./pages/DestinationsPage').then((m) => ({ default: m.DestinationDetailPage })));
const PackagesIndexPage = lazy(() => import('./pages/PackagesPage').then((m) => ({ default: m.PackagesIndexPage })));
const PackageDetailPage = lazy(() => import('./pages/PackagesPage').then((m) => ({ default: m.PackageDetailPage })));
const HotelsPage = lazy(() => import('./pages/HotelsPage').then((m) => ({ default: m.HotelsPage })));
const TaxiPage = lazy(() => import('./pages/TaxiPage').then((m) => ({ default: m.TaxiPage })));
const PlannerPage = lazy(() => import('./pages/PlannerPage').then((m) => ({ default: m.PlannerPage })));
const MagazineIndexPage = lazy(() => import('./pages/MagazinePage').then((m) => ({ default: m.MagazineIndexPage })));
const MagazineDetailPage = lazy(() => import('./pages/MagazinePage').then((m) => ({ default: m.MagazineDetailPage })));
const ContactPage = lazy(() => import('./pages/ContactAndLegalPages').then((m) => ({ default: m.ContactPage })));
const AboutPage = lazy(() => import('./pages/ContactAndLegalPages').then((m) => ({ default: m.AboutPage })));
const TermsPage = lazy(() => import('./pages/ContactAndLegalPages').then((m) => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('./pages/ContactAndLegalPages').then((m) => ({ default: m.PrivacyPage })));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const Loading: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center font-mono text-xs uppercase tracking-[0.25em] text-[#0F2922]/70 bg-[#FBF9F4]" role="status" aria-label="Loading Himalayan Experience">
    <span className="inline-block animate-pulse">Loading Himalayan Experience…</span>
  </div>
);

export const App: React.FC = () => {
  if (IS_UNDER_DEVELOPMENT) {
    return (
      <BrowserRouter>
        <Seo />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<UnderDevelopmentPage />} />
          <Route path="/home-preview" element={
            <div className="mte-app min-h-screen flex flex-col bg-[#FBF9F4] text-[#0F2922] selection:bg-[#0D7A6F] selection:text-[#FBF9F4]">
              <AtlasNavbar />
              <main id="main" className="flex-1 min-h-screen">
                <HomePage />
              </main>
              <MonolithFooter />
              <QuickEnquiryModal />
              <LiveChatWidget />
            </div>
          } />
          {/* All underlying routes remain 100% accessible for internal inspection & staging */}
          <Route path="/destinations" element={<DestinationsIndexPage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
          <Route path="/packages" element={<PackagesIndexPage />} />
          <Route path="/packages/:slug" element={<PackageDetailPage />} />
          <Route path="/hotels" element={<HotelsPage />} />
          <Route path="/hotels/:slug" element={<HotelsPage />} />
          <Route path="/taxi" element={<TaxiPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/magazine" element={<MagazineIndexPage />} />
          <Route path="/magazine/:slug" element={<MagazineDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<UnderDevelopmentPage />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <Seo />
      <ScrollToTop />
      <div className="mte-app min-h-screen flex flex-col bg-[#FBF9F4] text-[#0F2922] selection:bg-[#0D7A6F] selection:text-[#FBF9F4]">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#153D35] focus:text-[#FFFDF7] focus:px-4 focus:py-2 focus:rounded-lg"
        >
          Skip to content
        </a>
        <AtlasNavbar />
        <main id="main" className="flex-1 min-h-screen">
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/destinations" element={<DestinationsIndexPage />} />
              <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
              <Route path="/packages" element={<PackagesIndexPage />} />
              <Route path="/packages/:slug" element={<PackageDetailPage />} />
              <Route path="/hotels" element={<HotelsPage />} />
              <Route path="/hotels/:slug" element={<HotelsPage />} />
              <Route path="/taxi" element={<TaxiPage />} />
              <Route path="/planner" element={<PlannerPage />} />
              <Route path="/magazine" element={<MagazineIndexPage />} />
              <Route path="/magazine/:slug" element={<MagazineDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <MonolithFooter />
        <QuickEnquiryModal />
        <LiveChatWidget />
      </div>
    </BrowserRouter>
  );
};

export default App;
