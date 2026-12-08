import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, Eye, ShieldCheck, Sparkles } from 'lucide-react';
import { ABOUT_VALUES, STORY_MILESTONES } from '../data/pagesData';
import { WHY_SYNORACLE_ITEMS } from '../data/pricingData';
import { useGlobeViewportZone } from '../context/SceneContext';
import { CodeIdentityReveal } from '../components/CodeIdentityReveal';
import { MagneticButton } from '../components/MagneticButton';
import {
  RevealBlock,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  TiltCard3D,
} from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface AboutPageProps {
  onNavigate: (path: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('about-hero', heroRef);

  return (
    <div className="relative overflow-x-clip">
      {/* Company Introduction + Code-Constructed Official Identity Reveal */}
      <section
        ref={heroRef}
        className="relative border-b border-violet-500/15 pt-10 pb-14 sm:pt-14 sm:pb-16 lg:pt-18 lg:pb-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0 lg:col-span-7"
            >
              <p className="text-sm font-medium text-violet-300">About Synoracle Technologies</p>
              <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3.15rem)] font-bold leading-[1.1] tracking-tight text-white syn-text-glow [text-wrap:balance]">
                Engineering unified cloud software for{' '}
                <span className="syn-gradient-text">modern multi-branch businesses</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Synoracle replaces fragmented legacy systems with one resilient cloud operational
                core delivered on transparent recurring subscriptions.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <MagneticButton variant="primary" onClick={() => onNavigate('/pricing')}>
                  <span>Explore Subscription Plans</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </MagneticButton>
                <MagneticButton variant="secondary" onClick={() => onNavigate('/solutions')}>
                  <span>View Platform Modules</span>
                </MagneticButton>
              </div>
            </motion.div>

            {/* Animated Code-Revealed Logo & Company Name Showcase */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0 lg:col-span-5"
            >
              <CodeIdentityReveal />
            </motion.div>
          </div>

          {/* Architectural Performance Readouts */}
          <ScrollStaggerGroup className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ScrollStaggerItem>
              <div className="syn-glass rounded-2xl p-5">
                <div className="font-mono-tabular text-2xl font-bold text-white sm:text-3xl">
                  99.98%
                </div>
                <div className="mt-1 text-xs text-slate-400">Regional cloud uptime</div>
              </div>
            </ScrollStaggerItem>
            <ScrollStaggerItem>
              <div className="syn-glass rounded-2xl p-5">
                <div className="font-mono-tabular text-2xl font-bold text-violet-300 sm:text-3xl">
                  &lt; 180ms
                </div>
                <div className="mt-1 text-xs text-slate-400">Cross-branch ledger sync</div>
              </div>
            </ScrollStaggerItem>
            <ScrollStaggerItem>
              <div className="syn-glass rounded-2xl p-5">
                <div className="font-mono-tabular text-2xl font-bold text-white sm:text-3xl">
                  42% Faster
                </div>
                <div className="mt-1 text-xs text-slate-400">Month-end close speed</div>
              </div>
            </ScrollStaggerItem>
            <ScrollStaggerItem>
              <div className="syn-glass rounded-2xl p-5">
                <div className="font-mono-tabular text-2xl font-bold text-cyan-300 sm:text-3xl">
                  24/7 Care
                </div>
                <div className="mt-1 text-xs text-slate-400">Priority &amp; Enterprise SLA</div>
              </div>
            </ScrollStaggerItem>
          </ScrollStaggerGroup>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-b border-violet-500/15 bg-[#060412]/55 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <RevealBlock>
              <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                <article className="syn-glass h-full rounded-2xl p-7 sm:p-8">
                  <div className="flex items-center gap-3">
                    <Compass className="h-5 w-5 text-violet-400" aria-hidden="true" />
                    <h2 className="font-display text-2xl font-bold text-white">Our Mission</h2>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Unite POS, warehouse logistics, payroll, and double-entry accounting inside one
                    fast subscription platform—eliminating hardware lock-in and operational blind
                    spots.
                  </p>
                </article>
              </TiltCard3D>
            </RevealBlock>

            <RevealBlock delay={0.08}>
              <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                <article className="syn-glass-featured h-full rounded-2xl p-7 sm:p-8">
                  <div className="flex items-center gap-3">
                    <Eye className="h-5 w-5 text-violet-300" aria-hidden="true" />
                    <h2 className="font-display text-2xl font-bold text-white">Our Vision</h2>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base">
                    Serve as the operational backbone for multi-branch enterprises worldwide—where
                    launching a new store or subsidiary takes minutes with live financial truth.
                  </p>
                </article>
              </TiltCard3D>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* Our Story Timeline */}
      <section className="border-b border-violet-500/15 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-2xl">
            <p className="text-sm font-medium text-violet-300">Our Story</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              Built from real operational bottlenecks
            </h2>
          </RevealBlock>

          <div className="relative mt-10">
            {/* Desktop connecting timeline rail */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-6 right-8 left-8 hidden h-[1px] bg-gradient-to-r from-indigo-500/20 via-violet-400/50 to-cyan-400/25 lg:block"
            />

            <ScrollStaggerGroup className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {STORY_MILESTONES.map((item) => (
                <ScrollStaggerItem key={item.year} className="h-full">
                  <TiltCard3D maxTilt={3} className="rounded-2xl">
                    <div className="syn-glass relative flex h-full flex-col justify-between rounded-2xl p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tabular text-lg font-bold text-violet-300">
                            {item.year}
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rotate-45 rounded-xs border border-violet-300/60 bg-violet-500/30"
                          />
                        </div>
                        <h3 className="mt-3 font-display text-lg font-semibold text-white">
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

      {/* Core Values */}
      <section className="border-b border-violet-500/15 bg-[#060412]/55 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-2xl">
            <p className="text-sm font-medium text-violet-300">Core Values</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              Principles guiding every release
            </h2>
          </RevealBlock>

          <ScrollStaggerGroup className="mt-10 grid gap-6 sm:grid-cols-2">
            {ABOUT_VALUES.map((val) => (
              <ScrollStaggerItem key={val.id} className="h-full">
                <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                  <div className="syn-glass h-full rounded-2xl p-7">
                    <span className="font-mono-tabular text-sm font-semibold text-violet-300">
                      {val.number}.
                    </span>
                    <h3 className="mt-2 font-display text-xl font-semibold text-white">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {val.description}
                    </p>
                  </div>
                </TiltCard3D>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        </div>
      </section>

      {/* What Makes Synoracle Different */}
      <section className="border-b border-violet-500/15 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <RevealBlock className="lg:col-span-5">
              <p className="text-sm font-medium text-violet-300">Why Customers Trust Us</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                What makes Synoracle different
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                No surprise fees for branch patches, server migrations, or API webhooks—every
                capability ships under one predictable plan.
              </p>

              <div className="syn-glass mt-6 rounded-2xl p-6">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <ShieldCheck className="h-5 w-5 text-violet-400 shrink-0" aria-hidden="true" />
                  <span>Commitment to Customer Success</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Weekly automated improvements, encrypted cloud vaults, and transparent renewal
                  controls backed by real engineers.
                </p>
              </div>
            </RevealBlock>

            <ScrollStaggerGroup className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {WHY_SYNORACLE_ITEMS.map((item) => (
                <ScrollStaggerItem key={item.id} className="h-full">
                  <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                    <div className="syn-glass h-full rounded-2xl p-6">
                      <div className="font-mono-tabular text-2xl font-bold text-violet-300">
                        {item.metric}
                      </div>
                      <div className="mt-1 text-xs text-slate-400">{item.metricContext}</div>
                      <h3 className="mt-3 font-display text-lg font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {item.description}
                      </p>
                    </div>
                  </TiltCard3D>
                </ScrollStaggerItem>
              ))}
            </ScrollStaggerGroup>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="syn-glass-featured rounded-3xl p-8 text-center sm:p-12">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-violet-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Ready to Modernize Your Operations</span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl [text-wrap:balance]">
                Compare subscription tiers or schedule a walkthrough
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
                Pick Starter or Professional online, or connect with our engineers for Enterprise
                scoping.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <MagneticButton variant="primary" onClick={() => onNavigate('/pricing')}>
                  <span>View Subscription Plans</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
                <MagneticButton variant="secondary" onClick={() => onNavigate('/contact')}>
                  <span>Contact Sales Team</span>
                </MagneticButton>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}
