import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { COMPARISON_ROWS } from '../data/pricingData';
import { ComparisonRow } from '../types/subscription';
import { RevealBlock } from './MotionPrimitives';

const CATEGORY_FILTERS: Array<'All' | ComparisonRow['category']> = [
  'All',
  'Number of users',
  'Number of branches',
  'Software features',
  'Reports and analytics',
  'Customer support',
  'Integrations',
  'Data backup',
];

export function ComparisonTable() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ComparisonRow['category']>(
    'All'
  );
  const prefersReducedMotion = useReducedMotion();

  const visibleRows =
    selectedCategory === 'All'
      ? COMPARISON_ROWS
      : COMPARISON_ROWS.filter((row) => row.category === selectedCategory);

  return (
    <section id="comparison" className="overflow-x-clip border-t border-violet-500/15 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(1.6rem,4.5vw,2.5rem)] font-bold tracking-tight text-white [text-wrap:balance]">
              Side-by-side plan comparison
            </h2>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              Compare user seats, branch allowances, analytics, integrations, and backup retention.
            </p>
          </div>
        </RevealBlock>

        {/* Interactive Category Filter Bar */}
        <RevealBlock delay={0.05}>
          <div
            role="tablist"
            aria-label="Filter comparison categories"
            className="mt-7 flex flex-wrap gap-2 sm:mt-8"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer sm:min-h-[40px] sm:px-3.5 sm:py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    active
                      ? 'bg-violet-500/20 text-violet-200 border border-violet-400/55'
                      : 'border border-violet-500/15 bg-[#0A0718]/75 text-slate-400 hover:border-violet-400/35 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </RevealBlock>

        {/* Desktop & Tablet Comparison Table */}
        <RevealBlock delay={0.08} className="syn-glass mt-6 hidden overflow-hidden rounded-2xl md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-violet-500/20 bg-[#0D0920]/85">
                  <th
                    scope="col"
                    className="w-[31%] px-6 py-4 text-xs font-semibold tracking-wider text-slate-400"
                  >
                    Capability &amp; Specification
                  </th>
                  <th scope="col" className="w-[23%] px-6 py-4 text-sm font-bold text-white">
                    Starter
                  </th>
                  <th
                    scope="col"
                    className="w-[23%] bg-violet-500/[0.08] px-6 py-4 text-sm font-bold text-violet-300"
                  >
                    Professional · Most Popular
                  </th>
                  <th scope="col" className="w-[23%] px-6 py-4 text-sm font-bold text-white">
                    Enterprise
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-500/15 text-sm">
                <AnimatePresence mode="popLayout" initial={false}>
                  {visibleRows.map((row) => (
                    <motion.tr
                      key={row.id}
                      layout={!prefersReducedMotion}
                      initial={prefersReducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="transition-colors hover:bg-violet-500/[0.04]"
                    >
                      <td className="px-6 py-4 align-top">
                        <div className="font-semibold text-white">{row.category}</div>
                        <div className="mt-0.5 text-xs text-slate-400">{row.metric}</div>
                      </td>
                      <td className="font-mono-tabular px-6 py-4 align-top text-slate-300">
                        {row.starter}
                      </td>
                      <td className="font-mono-tabular bg-violet-500/[0.05] px-6 py-4 align-top font-medium text-violet-200">
                        {row.professional}
                      </td>
                      <td className="font-mono-tabular px-6 py-4 align-top text-slate-200">
                        {row.enterprise}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </RevealBlock>

        {/* Mobile Card View for Comparison Matrix */}
        <div className="mt-6 space-y-4 md:hidden">
          {visibleRows.map((row) => (
            <div key={row.id} className="syn-glass rounded-xl p-4 sm:p-5">
              <div className="font-semibold text-white">{row.category}</div>
              <div className="mt-0.5 text-xs text-slate-400">{row.metric}</div>
              <div className="mt-4 space-y-2.5 border-t border-violet-500/15 pt-3 text-xs sm:text-sm">
                <div className="flex flex-col gap-0.5 min-[360px]:flex-row min-[360px]:items-start min-[360px]:justify-between min-[360px]:gap-4">
                  <span className="text-slate-400 shrink-0">Starter</span>
                  <span className="font-mono-tabular text-slate-200 min-[360px]:text-right break-words">
                    {row.starter}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-[360px]:flex-row min-[360px]:items-start min-[360px]:justify-between min-[360px]:gap-4">
                  <span className="font-medium text-violet-300 shrink-0">Professional</span>
                  <span className="font-mono-tabular font-medium text-violet-200 min-[360px]:text-right break-words">
                    {row.professional}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-[360px]:flex-row min-[360px]:items-start min-[360px]:justify-between min-[360px]:gap-4">
                  <span className="text-slate-400 shrink-0">Enterprise</span>
                  <span className="font-mono-tabular text-slate-200 min-[360px]:text-right break-words">
                    {row.enterprise}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
