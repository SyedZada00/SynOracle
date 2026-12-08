import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { SynoracleLogoLoader } from './components/SynoracleLogoLoader';
import { SceneProvider } from './context/SceneContext';
import { SmoothScrollProvider, useSmoothScroll } from './context/SmoothScrollContext';
import { HomePage } from './pages/HomePage';
import { AppRoute, useRouter } from './hooks/useRouter';
import { BillingCycle, PlanId, PlanTier } from './types/subscription';

// Asynchronous lazy load for persistent WebGL NeuralCore scene
const SceneCanvas = lazy(() =>
  import('./components/3d/SceneCanvas').then((m) => ({ default: m.SceneCanvas }))
);

// Route-level code splitting for faster initial page load across devices
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const SolutionsPage = lazy(() =>
  import('./pages/SolutionsPage').then((m) => ({ default: m.SolutionsPage }))
);
const FeaturesPage = lazy(() =>
  import('./pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage }))
);
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const FaqPage = lazy(() =>
  import('./pages/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const DownloadPage = lazy(() =>
  import('./pages/DownloadPage').then((m) => ({ default: m.DownloadPage }))
);

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'SYNORACLE — Unified Cloud Operations & Subscriptions',
  '/about': 'About Us — SYNORACLE Technologies',
  '/solutions': 'Products & Solutions — SYNORACLE',
  '/features': 'Platform Features — SYNORACLE',
  '/pricing': 'Subscription & Pricing Plans — SYNORACLE',
  '/download': 'Download Synoracle POS — SYNORACLE',
  '/faq': 'Frequently Asked Questions — SYNORACLE',
  '/contact': 'Contact Sales — SYNORACLE',
};

function AppContent() {
  const { currentPath, searchParams, navigate, clearSearch } = useRouter();
  const { resize } = useSmoothScroll();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('yearly');

  // Sync browser document title and recalculate Lenis height after route switches
  useEffect(() => {
    document.title = ROUTE_TITLES[currentPath] ?? ROUTE_TITLES['/'];
    const timerId = window.setTimeout(() => resize(), 280);
    return () => window.clearTimeout(timerId);
  }, [currentPath, resize]);

  const handleSelectPlanFromPricing = useCallback(
    (plan: PlanTier) => {
      if (plan.id === 'enterprise') {
        navigate('/contact?plan=enterprise');
        return;
      }
      navigate(`/contact?plan=${plan.id}&cycle=${billingCycle}`);
    },
    [billingCycle, navigate]
  );

  const rawPlan = searchParams.get('plan');
  const preselectedPlanParam: PlanId | null =
    rawPlan === 'starter' || rawPlan === 'professional' || rawPlan === 'enterprise'
      ? rawPlan
      : null;

  const rawCycle = searchParams.get('cycle');
  const preselectedCycleParam: BillingCycle | null =
    rawCycle === 'monthly' || rawCycle === 'yearly' ? rawCycle : null;

  return (
    <SceneProvider currentPath={currentPath}>
      {/* Persistent root 3D NeuralCore globe across every route */}
      <Suspense fallback={null}>
        <SceneCanvas />
      </Suspense>

      <div className="relative z-10 flex min-h-screen flex-col overflow-x-clip text-slate-100">
        <Navbar currentPath={currentPath} onNavigate={navigate} />

        <main className="flex-1 min-w-0">
          <AnimatePresence
            mode="wait"
            initial={false}
            onExitComplete={() => resize()}
          >
            <motion.div
              key={currentPath}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0"
            >
              {currentPath === '/' ? (
                <HomePage onNavigate={navigate} />
              ) : (
                <Suspense fallback={<SynoracleLogoLoader variant="route" />}>
                  {currentPath === '/about' && <AboutPage onNavigate={navigate} />}

                  {currentPath === '/solutions' && <SolutionsPage onNavigate={navigate} />}

                  {currentPath === '/features' && <FeaturesPage onNavigate={navigate} />}

                  {currentPath === '/pricing' && (
                    <PricingPage
                      billingCycle={billingCycle}
                      onChangeBillingCycle={setBillingCycle}
                      onSelectPlan={handleSelectPlanFromPricing}
                      onContactSales={() => navigate('/contact')}
                    />
                  )}

                  {currentPath === '/download' && <DownloadPage onNavigate={navigate} />}

                  {currentPath === '/faq' && <FaqPage onNavigate={navigate} />}

                  {currentPath === '/contact' && (
                    <ContactPage
                      defaultBillingCycle={billingCycle}
                      selectedPlanId={preselectedPlanParam}
                      selectedCycle={preselectedCycleParam}
                      onClearSelectedPlan={clearSearch}
                    />
                  )}
                </Suspense>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer currentPath={currentPath} onNavigate={navigate} />
        <ScrollToTopButton />
      </div>
    </SceneProvider>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <AppContent />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
