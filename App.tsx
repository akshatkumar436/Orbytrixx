import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import IntroSplash from './components/IntroSplash';
import PageCurtain from './components/PageCurtain';
import OrbitField from './components/OrbitField';
import PageField, { notFoundPreset, presets } from './components/scene/PageField';
import { usePageMeta } from './components/usePageMeta';
import Home from './pages/Home';

// Every page except Home is loaded on demand to keep the first download small,
// then fetched in the background so page switches never wait on the network.
const pageImports = {
  about: () => import('./pages/About'),
  services: () => import('./pages/Services'),
  why: () => import('./pages/WhyOrbytrixx'),
  contact: () => import('./pages/Contact'),
  careers: () => import('./pages/Careers'),
  privacy: () => import('./pages/Privacy'),
  notFound: () => import('./pages/NotFound'),
};
type PageModule = { default: React.ComponentType };

/**
 * A lazily loaded page that renders straight away once its code is loaded.
 * Every page's HTML is pre-rendered at build time, so the browser preloads the
 * current page's code before React starts (see preloadRoute) and React never
 * replaces that HTML with a blank loading state.
 */
function lazyPage(load: () => Promise<PageModule>) {
  let Loaded: React.ComponentType | null = null;
  const preload = () => load().then((m) => { Loaded = m.default; return m; });
  const Lazy = lazy(preload);
  const Page: React.FC = () => (Loaded ? <Loaded /> : <Lazy />);
  return { Page, preload };
}

const pages = {
  '/about': lazyPage(pageImports.about),
  '/services': lazyPage(pageImports.services),
  '/why-us': lazyPage(pageImports.why),
  '/contact': lazyPage(pageImports.contact),
  '/careers': lazyPage(pageImports.careers),
  '/privacy': lazyPage(pageImports.privacy),
  notFound: lazyPage(pageImports.notFound),
};
const About = pages['/about'].Page;
const Services = pages['/services'].Page;
const WhyOrbytrixx = pages['/why-us'].Page;
const Contact = pages['/contact'].Page;
const Careers = pages['/careers'].Page;
const Privacy = pages['/privacy'].Page;
const NotFound = pages.notFound.Page;

/** Loads the code for the page at `pathname` (Home is already in the main bundle). */
export function preloadRoute(pathname: string): Promise<unknown> {
  if (pathname === '/') return Promise.resolve();
  const page = pages[pathname as keyof typeof pages] ?? pages.notFound;
  return page.preload().catch(() => undefined);
}

const INTRO_SEEN_KEY = 'orbytrixx:intro-seen';

function shouldShowIntro(pathname: string): boolean {
  // Show the brand intro once per browser session, and only on the home page.
  // Visitors arriving on an inner page (from Google, an ad or a shared link)
  // go straight to the content.
  if (pathname !== '/' || typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
  } catch {
    return false;
  }
}

/** The particle scene for the current page (home has its own story). */
const SceneLayer: React.FC<{ pathname: string }> = ({ pathname }) => {
  if (pathname === '/') return <OrbitField />;
  if (pathname === '/privacy') return null; // a reading page stays still
  return <PageField preset={presets[pathname] ?? notFoundPreset} />;
};

// Full screen tall, so the footer never flashes into view while a page loads (no layout shift)
const PageFallback = () => <div className="min-h-[100svh]" aria-busy="true" />;

export const AppContent = () => {
  const location = useLocation();
  const [showIntro, setShowIntro] = useState(() => shouldShowIntro(location.pathname));
  usePageMeta(location.pathname);

  // index.html hides the pre-rendered page on a first visit to Home so it
  // doesn't flash before the intro covers it. React has now drawn the intro.
  useLayoutEffect(() => {
    document.documentElement.classList.remove('intro-pending');
  }, []);

  // Warm up the other pages on the visitor's first interaction (or after 5 s),
  // so page switches never wait and the first load isn't slowed down.
  useEffect(() => {
    let done = false;
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'] as const;
    const load = () => {
      if (done) return;
      done = true;
      events.forEach((e) => window.removeEventListener(e, load));
      Object.values(pages).forEach((p) => p.preload());
    };
    events.forEach((e) => window.addEventListener(e, load, { passive: true, once: true }));
    const t = window.setTimeout(load, 5000);
    return () => {
      window.clearTimeout(t);
      events.forEach((e) => window.removeEventListener(e, load));
    };
  }, []);

  const handleLaunch = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      /* storage unavailable (private mode) — ignore */
    }
    setShowIntro(false);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text selection:bg-brand-primary/20 overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:bg-brand-action focus:text-white focus:px-4 focus:py-2 focus:rounded-full"
      >
        Skip to content
      </a>
      <AnimatePresence>{showIntro && <IntroSplash key="intro" onLaunch={handleLaunch} />}</AnimatePresence>

      <motion.div
        initial={false}
        animate={{ opacity: showIntro ? 0 : 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col min-h-screen"
      >
        <Navbar />
        <main id="main" className="flex-grow pt-[4.5rem]">
          {/* Page switch: the old page leaves under the curtain, the window
              returns to the top while covered, then the new page is revealed. */}
          <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
            <motion.div key={location.pathname}>
              <SceneLayer pathname={location.pathname} />
              <div className="relative z-10">
                <Suspense fallback={<PageFallback />}>
                  <Routes location={location}>
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/services" element={<Services />} />
                    <Route path="/why-us" element={<WhyOrbytrixx />} />
                    <Route path="/careers" element={<Careers />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </div>
              <PageCurtain />
            </motion.div>
          </AnimatePresence>
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
      </motion.div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </MotionConfig>
  );
};

export default App;
