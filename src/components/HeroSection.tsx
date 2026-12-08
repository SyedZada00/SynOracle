import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useGlobeViewportZone, useScene } from '../context/SceneContext';
import { MagneticButton } from './MagneticButton';
import { SynoracleBrandLockup } from './SynoracleBrandLockup';
import { useCanHoverTilt, useIsMobileViewport } from './MotionPrimitives';

interface HeroSectionProps {
  onExplorePlans: () => void;
  onContactSales: () => void;
  onInspectCapability?: () => void;
}

const HERO_CAPABILITY_CARDS = [
  {
    title: 'Retail & POS Core',
    description:
      'Sub-second counter checkouts synced continuously with multi-branch warehouse stock.',
  },
  {
    title: 'Ledger & Tax',
    description:
      'Double-entry accounting, payables, and automated e-invoicing built into one ledger.',
  },
  {
    title: 'Branch Sync',
    description:
      'Real-time cross-location inventory transfers, shift rosters, and unified margin telemetry.',
  },
  {
    title: '3D Cloud Core',
    description:
      'Encrypted vaults, zero-downtime updates, and 99.98% regional cluster uptime.',
  },
];

export function HeroSection({
  onExplorePlans,
  onContactSales,
  onInspectCapability,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const touchLastRef = useRef<{ x: number; y: number } | null>(null);

  const isCompact = useIsMobileViewport();
  const canHoverTilt = useCanHoverTilt();
  const { setEnergyBoost, pushTouchImpulse } = useScene();

  // Keep WebGL 3D Nano-Particle Globe active whenever Hero is in the viewport
  useGlobeViewportZone('hero', sectionRef);

  useEffect(() => {
    return () => setEnergyBoost(0);
  }, [setEnergyBoost]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchLastRef.current = { x: t.clientX, y: t.clientY };
    pushTouchImpulse(0, 0, true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1 || !touchLastRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - touchLastRef.current.x;
    const dy = t.clientY - touchLastRef.current.y;
    touchLastRef.current = { x: t.clientX, y: t.clientY };
    pushTouchImpulse(dx, dy, true);
  };

  const handleTouchEnd = () => {
    touchLastRef.current = null;
    pushTouchImpulse(0, 0, false);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-x-clip border-b border-violet-500/15 pt-8 pb-14 sm:pt-12 sm:pb-18 lg:pt-16 lg:pb-22"
    >
      {/* Pure radial aurora accent harmonizing behind the globe (zero blur rasterization) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 bottom-0 overflow-hidden"
      >
        <div className="absolute top-[8%] left-1/2 h-[380px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_50%_45%,rgba(124,58,237,0.22)_0%,rgba(79,70,229,0.16)_36%,rgba(34,211,238,0.06)_56%,transparent_72%)] sm:h-[520px] sm:w-[1140px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Hero Value Proposition + Open Interactive 3D Nano-Particle Globe Viewport */}
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Core Copy & Actions */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0 lg:col-span-6"
          >
            <p className="mb-3 text-xs font-medium tracking-wide text-violet-300 sm:mb-4 sm:text-sm">
              Synoracle Cloud Subscriptions · Monthly &amp; Yearly · 15% Annual Savings
            </p>

            <h1 className="font-display text-[clamp(1.95rem,5vw,3.45rem)] font-bold leading-[1.08] tracking-tight text-white syn-text-glow [text-wrap:balance]">
              Transparent cloud pricing built to{' '}
              <span className="syn-gradient-text">scale every branch</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:mt-5 sm:text-lg">
              Unify point-of-sale, warehouse stock, payroll, and double-entry accounting on one
              predictable recurring platform.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <MagneticButton
                variant="primary"
                onClick={onExplorePlans}
                className="w-full sm:w-auto"
              >
                <span>Explore Subscription Plans</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                variant="secondary"
                onClick={onContactSales}
                className="w-full sm:w-auto"
              >
                <span>Talk to Sales</span>
              </MagneticButton>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-violet-500/15 pt-6 sm:mt-9 sm:gap-6 sm:pt-7">
              <div>
                <div className="font-mono-tabular text-lg font-semibold text-white sm:text-2xl">
                  15% Off
                </div>
                <div className="mt-1 text-[11px] text-slate-400 sm:text-xs">
                  Yearly billing savings
                </div>
              </div>
              <div>
                <div className="font-mono-tabular text-lg font-semibold text-violet-300 sm:text-2xl">
                  99.98%
                </div>
                <div className="mt-1 text-[11px] text-slate-400 sm:text-xs">
                  Cluster uptime SLA
                </div>
              </div>
              <div>
                <div className="font-mono-tabular text-lg font-semibold text-white sm:text-2xl">
                  &lt; 2 Hours
                </div>
                <div className="mt-1 text-[11px] text-slate-400 sm:text-xs">
                  Priority response
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Open Interactive Nano-Particle 3D Globe Window + Brand Signature */}
          <motion.div
            ref={stageRef}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            onPointerEnter={() => {
              if (canHoverTilt && !prefersReducedMotion) setEnergyBoost(0.45);
            }}
            onPointerLeave={() => {
              setEnergyBoost(0);
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            className="relative flex min-h-[290px] flex-col items-center justify-end touch-pan-y select-none sm:min-h-[360px] lg:col-span-6 lg:min-h-[430px]"
          >
            {/* Subtle architectural target brackets framing the live WebGL Nano-Particle Globe */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-full border border-violet-400/12 sm:inset-6"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-6 h-4 w-4 border-t border-l border-violet-400/35 sm:top-6 sm:left-8"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 right-6 h-4 w-4 border-t border-r border-cyan-300/35 sm:top-6 sm:right-8"
            />

            {/* Unboxed Transparent Synoracle Brand Signature floating naturally below open 3D globe */}
            <div className="relative z-10 mt-auto flex flex-col items-center pb-2 text-center">
              <SynoracleBrandLockup size="hero" animateLetters />

              <div className="mt-3 flex items-center justify-center gap-2.5 text-[11px] text-slate-300/90">
                <span>
                  <span className="lg:hidden">Swipe to rotate globe</span>
                  <span className="hidden lg:inline">Interactive cloud network</span>
                </span>
                <span aria-hidden="true" className="text-violet-400/70">·</span>
                <span className="font-mono-tabular text-cyan-300">&lt; 180ms Sync</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Signature 4-Card Glass Horizon Strip + Bottom Centered CTA */}
        <div className="relative z-20 mt-10 sm:mt-12 lg:mt-14">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {HERO_CAPABILITY_CARDS.map((card, idx) => (
              <motion.button
                key={card.title}
                type="button"
                onClick={onInspectCapability ?? onExplorePlans}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.44,
                  delay: prefersReducedMotion ? 0 : 0.1 + idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={
                  prefersReducedMotion || isCompact
                    ? undefined
                    : { y: -4, transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] } }
                }
                className="group relative flex min-h-[164px] flex-col justify-end overflow-hidden rounded-2xl border border-violet-300/25 bg-[#060412]/78 p-5 text-left shadow-[inset_0_1px_0_0_rgba(226,232,240,0.16),0_18px_40px_-24px_rgba(3,2,8,0.9)] transition-colors hover:border-cyan-300/60 hover:bg-[#0B071C]/90 cursor-pointer sm:min-h-[184px] sm:p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-14 -left-14 h-36 w-44 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.30)_0%,rgba(79,70,229,0.10)_48%,transparent_72%)] opacity-60 transition-opacity duration-300 group-hover:opacity-95"
                />

                <div className="relative z-10">
                  <h2 className="font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300/90 sm:text-[13px]">
                    {card.description}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>

          <div className="mt-8 flex justify-center sm:mt-10">
            <button
              type="button"
              onClick={onExplorePlans}
              className="group inline-flex min-h-[40px] items-center gap-2.5 rounded-lg border border-violet-300/35 bg-[#070514]/88 px-5 py-2 text-xs font-medium text-slate-100 transition-all hover:border-cyan-300/70 hover:bg-[#0E0922] hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <span>View Subscription Plans</span>
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-violet-300/50 transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
