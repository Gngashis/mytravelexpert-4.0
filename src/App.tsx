import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AtlasNavbar } from './components/layout/AtlasNavbar';
import { MonolithFooter } from './components/layout/MonolithFooter';
import { Seo } from './components/seo/Seo';
import { NotFoundPage } from './pages/NotFoundPage';
import { QuickEnquiryModal } from './components/booking/QuickEnquiryModal';
import { LiveChatWidget } from './components/LiveChatWidget';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { HorizonSeal } from './components/brand/HorizonSeal';
import { AmbientDesktopCursor } from './components/motion/AmbientDesktopCursor';
import { RouteTransitionStage } from './components/motion/MonasteryMotion';
import { CmsProvider, useCms } from './cms/CmsContext';

import { HomePage } from './pages/HomePage';

const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const CustomCmsPage = lazy(() => import('./pages/CustomCmsPage').then((m) => ({ default: m.CustomCmsPage })));
const VisualEditorOverlay = lazy(() =>
  import('./cms/VisualEditorOverlay').then((m) => ({ default: m.VisualEditorOverlay }))
);

const UnderDevelopmentPage = lazy(() =>
  import('./pages/UnderDevelopmentPage').then((m) => ({ default: m.UnderDevelopmentPage }))
);

/**
 * UNDER DEVELOPMENT SWITCH:
 * Set to false for live production deployment.
 */
export const IS_UNDER_DEVELOPMENT = false;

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
  <div
    className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F4F0E8] text-[#162620]"
    role="status"
    aria-label="Loading Himalayan Experience"
  >
    <HorizonSeal size={48} variant="dark" animated />
    <span className="font-mono-tech text-xs uppercase tracking-[0.24em] text-[#4E5A55]">
      Ascending to the Cloudline…
    </span>
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="cc-route-enter">
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/home-preview" element={<Navigate to="/" replace />} />
        <Route
          path="/destinations/zuluk-silk-route-advanture-amp-himalayan-views"
          element={<Navigate to="/destinations/zuluk-silk-route-adventure-himalayan-views" replace />}
        />
        <Route path="/destinations" element={<DestinationsIndexPage />} />
        <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
        <Route
          path="/packages/darjeeling-sikkim-via-peeling"
          element={<Navigate to="/packages/darjeeling-sikkim-via-pelling" replace />}
        />
        <Route path="/packages" element={<PackagesIndexPage />} />
        <Route path="/packages/:slug" element={<PackageDetailPage />} />
        <Route
          path="/hotels/divine-peeling-veg-viewpoint"
          element={<Navigate to="/hotels/divine-pelling-veg-viewpoint" replace />}
        />
        <Route path="/hotels" element={<HotelsPage />} />
        <Route path="/hotels/:slug" element={<HotelsPage />} />
        <Route path="/taxi" element={<TaxiPage />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/travel-studio" element={<Navigate to="/planner" replace />} />
        <Route path="/magazine" element={<MagazineIndexPage />} />
        <Route path="/magazine/:slug" element={<MagazineDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/under-development" element={<UnderDevelopmentPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<CustomCmsPage />} />
      </Routes>
    </div>
  );
};

const VisualEditorLoader: React.FC = () => {
  const { isAuthenticated } = useCms();
  if (!isAuthenticated) return null;
  return (
    <Suspense fallback={null}>
      <VisualEditorOverlay />
    </Suspense>
  );
};

const AppShell: React.FC = () => {
  const { config } = useCms();
  return (
    <div className="mte-app min-h-screen flex flex-col bg-[#F4F0E8] text-[#162620] selection:bg-[#C85A32] selection:text-[#FAF8F3]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#162620] focus:text-[#FAF8F3] focus:px-4 focus:py-2 focus:rounded-lg shadow-lg"
      >
        Skip to content
      </a>
      <AtlasNavbar />
      <main id="main" className="flex-1 min-h-screen">
        <ErrorBoundary>
          <Suspense fallback={<Loading />}>
            <RouteTransitionStage>
              <AnimatedRoutes />
            </RouteTransitionStage>
          </Suspense>
        </ErrorBoundary>
      </main>
      <MonolithFooter />
      <QuickEnquiryModal />
      <LiveChatWidget />
      {config.effects.ambientCursorEnabled && <AmbientDesktopCursor />}
      <VisualEditorLoader />
    </div>
  );
};

export const App: React.FC = () => {
  if (IS_UNDER_DEVELOPMENT) {
    return (
      <BrowserRouter>
        <Seo />
        <ScrollToTop />
        <ErrorBoundary>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<UnderDevelopmentPage />} />
              <Route path="*" element={<UnderDevelopmentPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <CmsProvider>
        <Seo />
        <ScrollToTop />
        <AppShell />
      </CmsProvider>
    </BrowserRouter>
  );
};

export default App;
