import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Search, ArrowRight } from 'lucide-react';
import { CATEGORIZED_FAQS, CategorizedFaqItem } from '../data/pagesData';
import { useGlobeViewportZone } from '../context/SceneContext';
import { MagneticButton } from '../components/MagneticButton';
import { RevealBlock } from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface FaqPageProps {
  onNavigate: (path: AppRoute) => void;
}

const FAQ_CATEGORIES: Array<'All' | CategorizedFaqItem['category']> = [
  'All',
  'Billing & Plans',
  'Scaling & Migration',
  'Security & Gateway',
];

export function FaqPage({ onNavigate }: FaqPageProps) {
  const [category, setCategory] = useState<'All' | CategorizedFaqItem['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string>(CATEGORIZED_FAQS[0].id);
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement | null>(null);
  useGlobeViewportZone('faq-hero', heroRef);

  const filtered = CATEGORIZED_FAQS.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="relative overflow-x-clip">
      <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div ref={heroRef}>
            <RevealBlock className="text-center">
            <p className="text-sm font-medium text-violet-300">Help &amp; Frequently Asked Questions</p>
            <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
              Everything about Synoracle{' '}
              <span className="syn-gradient-text">subscriptions &amp; billing</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-300 sm:text-base">
              Quick answers on monthly and yearly billing, branch onboarding, and gateway security.
            </p>
            </RevealBlock>
          </div>

          {/* Search & Category Filter */}
          <RevealBlock delay={0.05} className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
              {FAQ_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border border-violet-400/55 bg-violet-500/20 text-violet-200'
                        : 'border border-violet-500/15 bg-[#0A0718]/85 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions..."
                aria-label="Search FAQs"
                className="min-h-[40px] w-full rounded-lg border border-violet-500/25 bg-[#0B0719]/90 py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none sm:w-56"
              />
            </div>
          </RevealBlock>

          {/* Accordion */}
          <RevealBlock delay={0.08}>
            <div className="mt-6 divide-y divide-violet-500/15 rounded-2xl border border-violet-500/20 bg-[#0A071A]/90">
              {filtered.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-slate-400">
                  No questions match your search. Try another term or contact our team directly.
                </div>
              ) : (
                filtered.map((item) => {
                  const isOpen = openId === item.id;
                  return (
                    <div key={item.id} className="px-5 py-4 sm:px-6 sm:py-5">
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? '' : item.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 rounded-md text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      >
                        <div>
                          <span className="text-[11px] font-medium text-violet-300">
                            {item.category}
                          </span>
                          <div className="mt-0.5 font-display text-base font-semibold text-white sm:text-lg">
                            {item.question}
                          </div>
                        </div>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-violet-300 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="answer"
                            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="mt-3 pr-6 text-sm leading-relaxed text-slate-300">
                              {item.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>
          </RevealBlock>

          {/* Bottom CTA */}
          <RevealBlock delay={0.1}>
            <div className="syn-glass mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Need help scoping Enterprise seats or branch migration?
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  Our solutions team responds within one business day.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/pricing');
                  }}
                  className="rounded-xl border border-violet-500/30 bg-[#0D0920] px-4 py-2.5 text-xs font-semibold text-white hover:border-violet-400/60 whitespace-nowrap"
                >
                  View Pricing
                </a>
                <MagneticButton
                  variant="primary"
                  href="/contact"
                  onNavigate={(path) => onNavigate(path as AppRoute)}
                  className="min-h-[38px] px-4 py-2 text-xs"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </MagneticButton>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}
