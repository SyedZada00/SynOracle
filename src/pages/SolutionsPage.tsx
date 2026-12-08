import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, BarChart3, Calculator, Check, Store, Users } from 'lucide-react';
import { SOLUTIONS_CATALOG, SolutionProduct } from '../data/pagesData';
import { useGlobeViewportZone } from '../context/SceneContext';
import { MagneticButton } from '../components/MagneticButton';
import { RevealBlock, TiltCard3D } from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface SolutionsPageProps {
  onNavigate: (path: AppRoute) => void;
}

const CATEGORIES: Array<'All' | SolutionProduct['category']> = [
  'All',
  'Operations',
  'Finance',
  'Workforce',
  'Intelligence',
];

const SOLUTION_ICONS = {
  'pos-retail-core': Store,
  'finance-e-invoicing': Calculator,
  'hrms-payroll': Users,
  'executive-bi': BarChart3,
} as const;

export function SolutionsPage({ onNavigate }: SolutionsPageProps) {
  const [filter, setFilter] = useState<'All' | SolutionProduct['category']>('All');
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('solutions-hero', heroRef);

  const items =
    filter === 'All'
      ? SOLUTIONS_CATALOG
      : SOLUTIONS_CATALOG.filter((s) => s.category === filter);

  return (
    <div className="relative overflow-x-clip">
      <section
        ref={heroRef}
        className="relative border-b border-violet-500/15 pt-12 pb-12 sm:pt-16 sm:pb-14 lg:pt-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-3xl">
            <p className="text-sm font-medium text-violet-300">Products &amp; Solutions</p>
            <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
              Modular cloud software built as one{' '}
              <span className="syn-gradient-text">connected operational suite</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Deploy individual modules or unify retail POS, stock control, accounting, payroll, and
              BI under one Synoracle plan.
            </p>
          </RevealBlock>

          {/* Category Filter */}
          <div
            role="tablist"
            aria-label="Filter software solutions"
            className="mt-8 flex flex-wrap gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border border-violet-400/55 bg-violet-500/20 text-violet-200'
                      : 'border border-violet-500/15 bg-[#0A0718]/85 text-slate-400 hover:border-violet-400/35 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 lg:grid-cols-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {items.map((solution, idx) => {
                const Icon =
                  SOLUTION_ICONS[solution.id as keyof typeof SOLUTION_ICONS] ?? Store;

                return (
                  <motion.div
                    key={solution.id}
                    layout={!prefersReducedMotion}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
                    transition={{
                      duration: 0.28,
                      delay: prefersReducedMotion ? 0 : idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full"
                  >
                    <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                      <article className="syn-glass flex h-full flex-col justify-between rounded-2xl p-6 transition-colors hover:border-violet-400/40 sm:p-7">
                        <div>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/35 bg-violet-500/15 text-violet-200">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </div>
                              <div>
                                <span className="text-xs font-medium text-violet-300">
                                  {solution.category}
                                </span>
                                <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                                  {solution.name}
                                </h2>
                              </div>
                            </div>

                            <span className="font-mono-tabular text-xs text-slate-400 shrink-0">
                              From {solution.recommendedTier}
                            </span>
                          </div>

                          <p className="mt-4 text-sm font-medium text-violet-200">
                            {solution.tagline}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-slate-300">
                            {solution.description}
                          </p>

                          <ul className="mt-5 space-y-2.5 border-t border-violet-500/15 pt-5">
                            {solution.highlights.map((h) => (
                              <li key={h} className="flex items-start gap-2.5 text-sm text-slate-200">
                                <Check
                                  className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                                  aria-hidden="true"
                                />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-violet-500/15 pt-5">
                          <MagneticButton
                            variant="primary"
                            href="/pricing"
                            onNavigate={(path) => onNavigate(path as AppRoute)}
                            className="min-h-[42px] px-5 py-2 text-sm"
                          >
                            <span>See {solution.recommendedTier} Pricing</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </MagneticButton>
                          <a
                            href="/contact"
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate('/contact');
                            }}
                            className="text-sm font-medium text-violet-300 hover:text-violet-200 underline decoration-violet-400/40 underline-offset-4 whitespace-nowrap"
                          >
                            Request demo
                          </a>
                        </div>
                      </article>
                    </TiltCard3D>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
}
