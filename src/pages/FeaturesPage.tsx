import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Cpu, Database, Layers, Lock, ShieldCheck, Webhook } from 'lucide-react';
import { PLATFORM_FEATURES, FeatureDetail } from '../data/pagesData';
import { SUBSCRIPTION_BENEFITS } from '../data/pricingData';
import { useGlobeViewportZone } from '../context/SceneContext';
import { MagneticButton } from '../components/MagneticButton';
import {
  RevealBlock,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  TiltCard3D,
} from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface FeaturesPageProps {
  onNavigate: (path: AppRoute) => void;
}

const GROUPS: Array<'All' | FeatureDetail['group']> = [
  'All',
  'Core Platform',
  'Integrations',
  'Security & Continuity',
];

const FEATURE_ICONS = {
  'multi-branch-sync': Layers,
  'granular-rbac': ShieldCheck,
  'rest-webhooks': Webhook,
  'erp-bridges': Cpu,
  'encrypted-backups': Database,
  'sso-compliance': Lock,
} as const;

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  const [group, setGroup] = useState<'All' | FeatureDetail['group']>('All');
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('features-hero', heroRef);

  const visibleFeatures =
    group === 'All'
      ? PLATFORM_FEATURES
      : PLATFORM_FEATURES.filter((f) => f.group === group);

  return (
    <div className="relative overflow-x-clip">
      <section
        ref={heroRef}
        className="relative border-b border-violet-500/15 pt-12 pb-12 sm:pt-16 sm:pb-14 lg:pt-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-3xl">
            <p className="text-sm font-medium text-violet-300">Platform Capabilities</p>
            <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
              Enterprise architecture, open APIs, and{' '}
              <span className="syn-gradient-text">automated continuity</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Core synchronization, webhook integrations, and security safeguards included across
              Synoracle plans.
            </p>
          </RevealBlock>

          <div
            role="tablist"
            aria-label="Filter features by group"
            className="mt-8 flex flex-wrap gap-2"
          >
            {GROUPS.map((g) => {
              const active = group === g;
              return (
                <button
                  key={g}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setGroup(g)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border border-violet-400/55 bg-violet-500/20 text-violet-200'
                      : 'border border-violet-500/15 bg-[#0A0718]/85 text-slate-400 hover:border-violet-400/35 hover:text-slate-200'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Feature Grid */}
      <section className="border-b border-violet-500/15 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visibleFeatures.map((feat, idx) => {
                const Icon =
                  FEATURE_ICONS[feat.id as keyof typeof FEATURE_ICONS] ?? Layers;

                return (
                  <motion.div
                    key={feat.id}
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
                    <TiltCard3D maxTilt={4} className="rounded-2xl">
                      <article className="syn-glass flex h-full flex-col justify-between rounded-2xl p-6 transition-colors hover:border-violet-400/40">
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15 text-violet-200">
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <span className="text-xs text-slate-400">{feat.group}</span>
                          </div>
                          <h2 className="mt-4 font-display text-xl font-semibold text-white">
                            {feat.title}
                          </h2>
                          <p className="mt-2 text-sm leading-relaxed text-slate-300">
                            {feat.description}
                          </p>
                        </div>
                        <div className="font-mono-tabular mt-5 border-t border-violet-500/15 pt-4 text-xs font-semibold text-cyan-300">
                          {feat.metric}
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

      {/* Architecture & Integration Flow Visual */}
      <section className="border-b border-violet-500/15 bg-[#060412]/55 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="syn-glass relative overflow-hidden rounded-3xl p-6 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-sm font-medium text-violet-300">Cloud Topology</p>
                <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl [text-wrap:balance]">
                  Built to bridge storefronts, ledgers, and external ERPs
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Every branch transaction routes through Synoracle Core with cryptographic audit
                  logging, webhook dispatch, and encrypted cloud replication.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
                <div className="rounded-2xl border border-violet-500/20 bg-[#0A0618]/90 p-5">
                  <div className="text-xs font-medium text-slate-400">Edge Inputs</div>
                  <div className="mt-2 font-display text-base font-semibold text-white">
                    POS &amp; Branches
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Counter checkouts &amp; stock transfers
                  </div>
                </div>

                <div className="syn-glass-featured rounded-2xl p-5">
                  <div className="font-mono-tabular text-xs font-medium text-cyan-300">
                    &lt; 180ms Engine
                  </div>
                  <div className="mt-2 font-display text-base font-bold text-white">
                    Synoracle Core
                  </div>
                  <div className="mt-1 text-xs text-violet-200">
                    Ledger parity &amp; RBAC validation
                  </div>
                </div>

                <div className="rounded-2xl border border-indigo-500/25 bg-[#0A0618]/90 p-5">
                  <div className="text-xs font-medium text-slate-400">Connected Outputs</div>
                  <div className="mt-2 font-display text-base font-semibold text-white">
                    API &amp; Vaults
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Webhooks, SAML SSO &amp; 365d backups
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Subscription Benefits Summary */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-violet-300">Included Benefits</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                Built into every recurring plan
              </h2>
            </div>
            <MagneticButton
              variant="primary"
              href="/pricing"
              onNavigate={(path) => onNavigate(path as AppRoute)}
              className="min-h-[44px] px-5 py-2.5 text-sm"
            >
              <span>Compare Plans &amp; Pricing</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>
          </RevealBlock>

          <ScrollStaggerGroup className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SUBSCRIPTION_BENEFITS.map((b) => (
              <ScrollStaggerItem key={b.id} className="h-full">
                <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                  <div className="syn-glass h-full rounded-2xl p-6">
                    <div className="font-mono-tabular text-sm font-semibold text-violet-300">
                      {b.number}.
                    </div>
                    <h3 className="mt-2.5 font-display text-lg font-semibold text-white">{b.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{b.description}</p>
                    <div className="mt-4 font-mono-tabular text-xs font-medium text-cyan-300/90">
                      {b.outcome}
                    </div>
                  </div>
                </TiltCard3D>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        </div>
      </section>
    </div>
  );
}
