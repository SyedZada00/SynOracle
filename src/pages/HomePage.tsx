import { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  Check,
  Store,
  Users,
  Layers,
} from 'lucide-react';
import { HeroSection } from '../components/HeroSection';
import { SynoracleLogoLoader } from '../components/SynoracleLogoLoader';
import { MagneticButton } from '../components/MagneticButton';
import {
  RevealBlock,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  TiltCard3D,
} from '../components/MotionPrimitives';
import { SOLUTIONS_CATALOG } from '../data/pagesData';
import { SUBSCRIPTION_BENEFITS, TESTIMONIALS } from '../data/pricingData';
import { AppRoute } from '../hooks/useRouter';

const ScrollStorytellingSection = lazy(() =>
  import('../components/ScrollStorytellingSection').then((m) => ({
    default: m.ScrollStorytellingSection,
  }))
);

const AnimatedStatisticsSection = lazy(() =>
  import('../components/AnimatedStatisticsSection').then((m) => ({
    default: m.AnimatedStatisticsSection,
  }))
);

interface HomePageProps {
  onNavigate: (path: AppRoute) => void;
}

const SOLUTION_ICONS = {
  'pos-retail-core': Store,
  'finance-e-invoicing': Calculator,
  'hrms-payroll': Users,
  'executive-bi': BarChart3,
} as const;

export function HomePage({ onNavigate }: HomePageProps) {
  const [activeSolutionId, setActiveSolutionId] = useState(SOLUTIONS_CATALOG[0].id);
  const prefersReducedMotion = useReducedMotion();

  const activeSolution =
    SOLUTIONS_CATALOG.find((s) => s.id === activeSolutionId) ?? SOLUTIONS_CATALOG[0];
  const ActiveIcon =
    SOLUTION_ICONS[activeSolution.id as keyof typeof SOLUTION_ICONS] ?? Store;

  return (
    <div className="overflow-x-clip">
      <HeroSection
        onExplorePlans={() => onNavigate('/pricing')}
        onContactSales={() => onNavigate('/contact')}
        onInspectCapability={() => onNavigate('/solutions')}
      />

      {/* Sticky 5-Stage Brand Storytelling: Discover -> Imagine -> Build -> Transform -> Connect */}
      <Suspense fallback={<SynoracleLogoLoader variant="section" label="Loading narrative stage" />}>
        <ScrollStorytellingSection onNavigate={onNavigate} />
      </Suspense>

      {/* Core Subscription Benefits Bento */}
      <section className="relative border-b border-violet-500/15 bg-[#060412]/55 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            <RevealBlock className="min-w-0 lg:col-span-4">
              <p className="text-sm font-medium text-violet-300">Subscription Benefits</p>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,4.5vw,2.5rem)] font-bold tracking-tight text-white [text-wrap:balance]">
                Continuous software value without server overhead
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Focus on branch expansion while Synoracle handles releases, encrypted backups, and
                predictable licensing.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="/features"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/features');
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-violet-200"
                >
                  <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Explore Platform Features</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </RevealBlock>

            <ScrollStaggerGroup className="grid gap-5 sm:grid-cols-2 lg:col-span-8 lg:gap-6">
              {SUBSCRIPTION_BENEFITS.map((item) => (
                <ScrollStaggerItem key={item.id} className="h-full">
                  <TiltCard3D maxTilt={4} className="rounded-2xl">
                    <div className="syn-glass flex h-full min-w-0 flex-col justify-between rounded-2xl p-6 transition-colors hover:border-violet-400/40">
                      <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-mono-tabular text-sm font-semibold text-violet-300">
                            {item.number}.
                          </span>
                          <span className="font-mono-tabular text-xs font-medium text-cyan-300/90">
                            {item.outcome}
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-xl font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </TiltCard3D>
                </ScrollStaggerItem>
              ))}
            </ScrollStaggerGroup>
          </div>
        </div>
      </section>

      {/* Enterprise Animated Statistics Dashboard */}
      <Suspense fallback={<SynoracleLogoLoader variant="section" label="Loading telemetry metrics" />}>
        <AnimatedStatisticsSection onNavigate={onNavigate} />
      </Suspense>

      {/* Interactive Featured Solutions Showcase */}
      <section className="relative border-b border-violet-500/15 bg-[#060412]/45 py-16 lg:py-24">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-violet-300">Featured Solutions</p>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,4.5vw,2.5rem)] font-bold tracking-tight text-white [text-wrap:balance]">
                One unified cloud core for every branch department
              </h2>
              <p className="mt-3 text-sm text-slate-300 sm:text-base">
                Select a module below to inspect how POS, accounting, payroll, and analytics work
                together under one subscription.
              </p>
            </div>

            <a
              href="/solutions"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/solutions');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200 whitespace-nowrap"
            >
              <span>Explore All Solutions</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </RevealBlock>

          <RevealBlock delay={0.08} className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Interactive Module Selector Rail */}
            <div
              role="tablist"
              aria-label="Featured Synoracle modules"
              className="flex flex-col gap-3 lg:col-span-5"
            >
              {SOLUTIONS_CATALOG.map((sol) => {
                const Icon = SOLUTION_ICONS[sol.id as keyof typeof SOLUTION_ICONS] ?? Store;
                const isSelected = sol.id === activeSolution.id;

                return (
                  <button
                    key={sol.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveSolutionId(sol.id)}
                    className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer sm:p-5 ${
                      isSelected
                        ? 'syn-glass-featured border-violet-400/60'
                        : 'border-violet-500/15 bg-[#0A071A]/85 hover:border-violet-400/35 hover:bg-[#0E0922]/95'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                        isSelected
                          ? 'border-violet-300/40 bg-violet-500/25 text-violet-200'
                          : 'border-violet-500/20 bg-[#120D28] text-slate-400 group-hover:text-violet-300'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-violet-300">{sol.category}</span>
                        <span className="font-mono-tabular text-slate-400">
                          From {sol.recommendedTier}
                        </span>
                      </div>
                      <div className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                        {sol.name}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400 line-clamp-2">
                        {sol.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Layered Interactive Showcase Stage */}
            <div className="min-w-0 lg:col-span-7">
              <TiltCard3D maxTilt={3.5} className="rounded-3xl">
                <div className="syn-glass relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeSolution.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="relative"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-violet-500/15 pb-5">
                        <div className="flex items-center gap-3.5">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/40 bg-gradient-to-br from-indigo-600/30 to-violet-600/30 text-violet-200 shadow-inner">
                            <ActiveIcon className="h-6 w-6" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-xs font-medium text-violet-300">
                              {activeSolution.category} · Included from {activeSolution.recommendedTier}
                            </p>
                            <h3 className="mt-0.5 font-display text-2xl font-bold text-white">
                              {activeSolution.name}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <p className="mt-5 text-sm leading-relaxed text-slate-200 sm:text-base">
                        {activeSolution.description}
                      </p>

                      <ul className="mt-6 space-y-3">
                        {activeSolution.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-3 text-sm text-slate-200">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Clean Architectural Sync Node Preview */}
                      <div className="mt-7 grid grid-cols-3 gap-3 rounded-2xl border border-violet-500/20 bg-[#070414]/90 p-4">
                        <div>
                          <div className="text-[11px] text-slate-400">Sync Speed</div>
                          <div className="font-mono-tabular mt-1 text-sm font-semibold text-white sm:text-base">
                            &lt; 180ms
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Tier Entry</div>
                          <div className="font-mono-tabular mt-1 text-sm font-semibold text-violet-300 sm:text-base">
                            {activeSolution.recommendedTier}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Cloud Parity</div>
                          <div className="font-mono-tabular mt-1 text-sm font-semibold text-cyan-300 sm:text-base">
                            Multi-Branch
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="relative mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-violet-500/15 pt-5">
                    <a
                      href="/solutions"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/solutions');
                      }}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-white"
                    >
                      <span>Inspect {activeSolution.name}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                    <MagneticButton
                      variant="primary"
                      href="/pricing"
                      onNavigate={(path) => onNavigate(path as AppRoute)}
                      className="min-h-[42px] px-5 py-2 text-xs"
                    >
                      <span>Compare Plans</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </MagneticButton>
                  </div>
                </div>
              </TiltCard3D>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Customer Outcomes + Closing CTA */}
      <section className="relative py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-violet-300">Customer Outcomes</p>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,4.5vw,2.5rem)] font-bold tracking-tight text-white [text-wrap:balance]">
                Trusted by operations and finance teams
              </h2>
            </div>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/about');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-violet-200 whitespace-nowrap"
            >
              <span>Read About Synoracle</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </RevealBlock>

          <ScrollStaggerGroup className="mt-10 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <ScrollStaggerItem key={t.id} className="h-full">
                <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                  <blockquote className="syn-glass flex h-full min-w-0 flex-col justify-between rounded-2xl p-6 sm:p-7">
                    <div>
                      <p className="font-mono-tabular text-xs font-semibold text-violet-300">
                        {t.impactMetric}
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-slate-200">“{t.quote}”</p>
                    </div>
                    <footer className="mt-6 border-t border-violet-500/15 pt-4">
                      <div className="font-display text-sm font-semibold text-white">{t.name}</div>
                      <div className="mt-0.5 text-xs text-slate-400">
                        {t.role} <span aria-hidden="true">·</span> {t.company}
                      </div>
                    </footer>
                  </blockquote>
                </TiltCard3D>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>

          <RevealBlock delay={0.1} className="mt-12 sm:mt-14">
            <div className="syn-glass-featured relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl p-6 sm:flex-row sm:items-center sm:p-10">
              <div className="relative max-w-xl">
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl [text-wrap:balance]">
                  Ready to choose your Synoracle subscription?
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  Compare Starter, Professional, and Enterprise tiers or save 15% with yearly
                  billing.
                </p>
              </div>
              <div className="relative flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                <MagneticButton
                  variant="primary"
                  href="/pricing"
                  onNavigate={(path) => onNavigate(path as AppRoute)}
                  className="w-full sm:w-auto"
                >
                  <span>View Pricing Plans</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  href="/contact"
                  onNavigate={(path) => onNavigate(path as AppRoute)}
                  className="w-full sm:w-auto"
                >
                  <span>Contact Sales</span>
                </MagneticButton>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}
