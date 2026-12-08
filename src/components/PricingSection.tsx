import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ArrowRight, Sparkles, Layers, ShieldCheck } from 'lucide-react';
import { PLAN_TIERS, YEARLY_DISCOUNT_PERCENT } from '../data/pricingData';
import { BillingCycle, PlanId, PlanTier } from '../types/subscription';
import { TiltCard3D, RevealBlock, useIsMobileViewport } from './MotionPrimitives';

interface PricingSectionProps {
  billingCycle: BillingCycle;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
  onSelectPlan: (plan: PlanTier) => void;
  onContactSales: () => void;
}

interface CardEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
  kind: 'ash' | 'blue' | 'cyan' | 'glow';
  phase: number;
  phaseSpeed: number;
}

const STAGE_VISUALS: Record<
  PlanId,
  {
    backdrop: string;
    hexOuter: string;
    hexInner: string;
    hexGlow: string;
    rayTint: string;
    Icon: typeof Layers;
  }
> = {
  starter: {
    backdrop:
      'linear-gradient(145deg, rgba(67, 56, 202, 0.34) 0%, rgba(30, 27, 75, 0.55) 48%, rgba(9, 7, 22, 0.92) 100%)',
    hexOuter: 'linear-gradient(150deg, rgba(165, 180, 252, 0.42), rgba(49, 46, 129, 0.72))',
    hexInner: 'linear-gradient(150deg, rgba(30, 27, 75, 0.92), rgba(15, 12, 36, 0.96))',
    hexGlow: '0 14px 36px -6px rgba(79, 70, 229, 0.45)',
    rayTint: 'rgba(165, 180, 252, 0.14)',
    Icon: Layers,
  },
  professional: {
    backdrop:
      'linear-gradient(145deg, rgba(167, 139, 250, 0.52) 0%, rgba(99, 102, 241, 0.46) 44%, rgba(24, 15, 58, 0.94) 100%)',
    hexOuter: 'linear-gradient(150deg, rgba(237, 233, 254, 0.72), rgba(124, 58, 237, 0.85))',
    hexInner: 'linear-gradient(150deg, rgba(79, 70, 229, 0.65), rgba(34, 21, 84, 0.92))',
    hexGlow: '0 18px 46px -6px rgba(139, 92, 246, 0.65)',
    rayTint: 'rgba(224, 231, 255, 0.22)',
    Icon: Sparkles,
  },
  enterprise: {
    backdrop:
      'linear-gradient(145deg, rgba(124, 58, 237, 0.42) 0%, rgba(46, 16, 101, 0.54) 50%, rgba(10, 7, 24, 0.92) 100%)',
    hexOuter: 'linear-gradient(150deg, rgba(196, 181, 253, 0.48), rgba(76, 29, 149, 0.76))',
    hexInner: 'linear-gradient(150deg, rgba(46, 16, 101, 0.92), rgba(16, 9, 36, 0.96))',
    hexGlow: '0 14px 36px -6px rgba(124, 58, 237, 0.48)',
    rayTint: 'rgba(196, 181, 253, 0.16)',
    Icon: ShieldCheck,
  },
};

function createGlowSprite(coreColor: string, haloColor: string, dim = 28): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = dim;
  sprite.height = dim;
  const sctx = sprite.getContext('2d');
  if (sctx) {
    const half = dim / 2;
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, coreColor);
    grad.addColorStop(0.28, haloColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, dim, dim);
  }
  return sprite;
}

function createCardEmber(width: number, height: number, initial = false): CardEmber {
  const roll = Math.random();
  let kind: CardEmber['kind'] = 'ash';
  if (roll > 0.85) {
    kind = 'glow';
  } else if (roll > 0.56) {
    kind = 'cyan';
  } else if (roll > 0.3) {
    kind = 'blue';
  }

  const angle = Math.random() * Math.PI * 2;
  const speed = 0.16 + Math.random() * 0.28;
  const maxLife = 160 + Math.random() * 180;

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: Math.cos(angle) * speed * 0.85,
    vy: Math.sin(angle) * speed * 0.65 - 0.15,
    size: kind === 'glow' ? 14 + Math.random() * 6 : 8 + Math.random() * 6,
    alpha: initial ? Math.random() * 0.45 : 0,
    maxAlpha: kind === 'glow' ? 0.82 : kind === 'ash' ? 0.42 : 0.65,
    life: initial ? Math.random() * maxLife : 0,
    maxLife,
    kind,
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: 0.014 + Math.random() * 0.02,
  };
}

export function PricingSection({
  billingCycle,
  onChangeBillingCycle,
  onSelectPlan,
  onContactSales,
}: PricingSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const gridWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Viewport-gated & tab-paused 2D sprite ember system (zero shadowBlur / save / restore per frame)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    const wrapper = gridWrapperRef.current;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId = 0;
    let isInView = true;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
    const padX = isMobile ? 0 : 40;
    const padY = isMobile ? 10 : 32;

    let width = Math.max(100, wrapper.offsetWidth + padX * 2);
    let height = Math.max(100, wrapper.offsetHeight + padY * 2);

    const sprites: Record<CardEmber['kind'], HTMLCanvasElement> = {
      ash: createGlowSprite('rgba(226, 232, 240, 0.95)', 'rgba(148, 163, 184, 0.25)', 20),
      blue: createGlowSprite('rgba(96, 165, 250, 1)', 'rgba(59, 130, 246, 0.45)', 26),
      cyan: createGlowSprite('rgba(103, 232, 249, 1)', 'rgba(34, 211, 238, 0.48)', 28),
      glow: createGlowSprite('rgba(224, 242, 254, 1)', 'rgba(34, 211, 238, 0.58)', 34),
    };

    const resize = () => {
      if (!wrapper || !canvas) return;
      width = Math.max(100, wrapper.offsetWidth + padX * 2);
      height = Math.max(100, wrapper.offsetHeight + padY * 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = isMobile ? 10 : 24;
    const particles: CardEmber[] = Array.from({ length: count }, () =>
      createCardEmber(width, height, true)
    );

    const tick = () => {
      frameId = 0;
      if (!isInView || document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.life += 1;
        p.phase += p.phaseSpeed;
        p.x += p.vx + Math.sin(p.phase) * 0.14;
        p.y += p.vy + Math.cos(p.phase * 0.85) * 0.09;

        const progress = p.life / p.maxLife;
        if (progress < 0.2) {
          p.alpha = (progress / 0.2) * p.maxAlpha;
        } else if (progress > 0.72) {
          p.alpha = Math.max(0, ((1 - progress) / 0.28) * p.maxAlpha);
        } else {
          p.alpha = p.maxAlpha;
        }

        if (p.life >= p.maxLife || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
          particles[i] = createCardEmber(width, height, false);
          continue;
        }

        ctx.globalAlpha = p.alpha;
        const halfSize = p.size * 0.5;
        ctx.drawImage(sprites[p.kind], p.x - halfSize, p.y - halfSize, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      frameId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (frameId === 0 && isInView && !document.hidden) {
        frameId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (frameId !== 0) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          isInView = Boolean(entries[0]?.isIntersecting);
          if (isInView && !document.hidden) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: '120px' }
      );
      io.observe(wrapper);
    }

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(wrapper);
    } else {
      window.addEventListener('resize', resize);
    }

    document.addEventListener('visibilitychange', handleVisibility);
    startLoop();

    return () => {
      stopLoop();
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (!ro) window.removeEventListener('resize', resize);
    };
  }, [isMobile, prefersReducedMotion]);

  return (
    <section id="pricing" className="relative overflow-x-clip py-12 sm:py-16 lg:py-20">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Monthly/Yearly Billing Toggle */}
        <RevealBlock className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-[clamp(1.6rem,4.5vw,2.5rem)] font-bold tracking-tight text-white [text-wrap:balance]">
            Flexible plans for every growth stage
          </h2>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">
            Managed cloud hosting, automated backups, and security updates included on every tier.
          </p>

          <div className="mt-7 flex flex-col items-center gap-3 sm:mt-8">
            <div
              role="group"
              aria-label="Billing frequency"
              className="flex w-full max-w-[332px] items-center gap-1 rounded-xl border border-violet-500/25 bg-[#090616] p-1 shadow-inner sm:inline-flex sm:w-auto sm:max-w-none sm:p-1.5"
            >
              <button
                type="button"
                onClick={() => onChangeBillingCycle('monthly')}
                aria-pressed={billingCycle === 'monthly'}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer sm:flex-initial sm:px-5 sm:py-2.5 sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  billingCycle === 'monthly'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <span className="sm:hidden">Monthly</span>
                <span className="hidden sm:inline">Monthly Subscription</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeBillingCycle('yearly')}
                aria-pressed={billingCycle === 'yearly'}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer sm:flex-initial sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  billingCycle === 'yearly'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <span className="sm:hidden">Yearly</span>
                <span className="hidden sm:inline">Yearly Subscription</span>
                <span className="font-mono-tabular text-[11px] font-semibold text-violet-200 sm:text-xs">
                  Save {YEARLY_DISCOUNT_PERCENT}%
                </span>
              </button>
            </div>

            <p className="text-xs text-violet-300/95">
              {billingCycle === 'yearly'
                ? `Yearly active — ${YEARLY_DISCOUNT_PERCENT}% discount applied to Starter and Professional.`
                : `Switch to Yearly Subscription to save ${YEARLY_DISCOUNT_PERCENT}% annually.`}
            </p>
          </div>
        </RevealBlock>

        {/* Reference-2 Elevated 3-Card Composition with Hexagonal Crystal Stages & Underglow */}
        <div ref={gridWrapperRef} className="relative mt-12 sm:mt-16">
          {!prefersReducedMotion && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2"
            />
          )}

          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3 lg:items-center lg:gap-4 xl:gap-6">
            {PLAN_TIERS.map((plan, index) => {
              const isEnterprise = plan.id === 'enterprise';
              const isHighlighted = Boolean(plan.highlighted);
              const stage = STAGE_VISUALS[plan.id];
              const StageIcon = stage.Icon;

              const displayedMonthly =
                billingCycle === 'yearly' ? plan.yearlyMonthlyEquivalent : plan.monthlyPrice;

              return (
                <motion.div
                  key={plan.id}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 0,
                          y: isMobile ? 28 : 50,
                          scale: isMobile ? 0.99 : 0.97,
                        }
                  }
                  whileInView={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                        }
                  }
                  viewport={{ once: true, amount: 0.14 }}
                  transition={{
                    duration: isMobile ? 0.45 : 0.65,
                    delay: prefersReducedMotion ? 0 : index * (isMobile ? 0.08 : 0.13),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`relative flex min-w-0 ${
                    isHighlighted
                      ? 'z-20 lg:-my-4 lg:scale-[1.03]'
                      : 'z-10 lg:my-2'
                  }`}
                >
                  <TiltCard3D
                    maxTilt={4}
                    glowColor={
                      isHighlighted ? 'rgba(139, 92, 246, 0.22)' : 'rgba(79, 70, 229, 0.14)'
                    }
                    className="rounded-3xl"
                  >
                    <motion.article
                      whileHover={
                        prefersReducedMotion || isMobile
                          ? undefined
                          : { y: -6, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } }
                      }
                      className={`group relative flex h-full w-full min-w-0 flex-col justify-between overflow-hidden rounded-3xl p-3.5 transition-[border-color,box-shadow] duration-200 sm:p-4 ${
                        isHighlighted
                          ? 'syn-glass-featured border-violet-400/65 shadow-[0_32px_80px_-18px_rgba(124,58,237,0.52)] hover:border-violet-300/85'
                          : 'syn-glass border-violet-500/20 hover:border-violet-400/50 hover:shadow-[0_24px_60px_-18px_rgba(79,70,229,0.34)]'
                      }`}
                    >
                      {/* Reference-2 Radiant Bottom Underglow Bloom on Center Featured Card */}
                      {isHighlighted && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 -bottom-8 h-48 opacity-85 transition-opacity duration-300 group-hover:opacity-100"
                          style={{
                            background:
                              'radial-gradient(ellipse at 50% 95%, rgba(139, 92, 246, 0.62) 0%, rgba(79, 70, 229, 0.32) 45%, transparent 76%)',
                          }}
                        />
                      )}

                      <div>
                        {/* Reference-2 Top Frosted Visual Stage with Volumetric Beams & Hexagonal Crystal Emblem */}
                        <div
                          className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border border-violet-300/15 sm:h-44"
                          style={{ background: stage.backdrop }}
                        >
                          {/* Volumetric diagonal sunbeams (soft gradient falloff, zero CSS blur) */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-12 -left-8 h-56 w-24 rotate-[24deg] transition-transform duration-500 group-hover:translate-x-2"
                            style={{
                              background: `linear-gradient(90deg, transparent 0%, ${stage.rayTint} 50%, transparent 100%)`,
                            }}
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-12 left-10 h-56 w-14 rotate-[24deg] transition-transform duration-500 group-hover:translate-x-3"
                            style={{
                              background: `linear-gradient(90deg, transparent 0%, ${stage.rayTint} 50%, transparent 100%)`,
                            }}
                          />

                          {/* Popular tier label anchored subtly inside stage top-right */}
                          {isHighlighted && plan.highlightLabel && (
                            <span className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 rounded-md border border-violet-200/35 bg-[#0B071E]/80 px-2.5 py-1 text-[11px] font-semibold text-violet-100 shadow-sm">
                              <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                              {plan.highlightLabel}
                            </span>
                          )}

                          {/* Faceted Hexagonal Crystal Emblem matching Reference 2 */}
                          <div
                            className="relative z-10 flex h-20 w-20 items-center justify-center transition-transform duration-300 group-hover:scale-105 sm:h-24 sm:w-24"
                            style={{
                              clipPath:
                                'polygon(50% 2%, 94% 26%, 94% 74%, 50% 98%, 6% 74%, 6% 26%)',
                              background: stage.hexOuter,
                              boxShadow: stage.hexGlow,
                            }}
                          >
                            <div
                              className="flex h-[88%] w-[88%] items-center justify-center"
                              style={{
                                clipPath:
                                  'polygon(50% 2%, 94% 26%, 94% 74%, 50% 98%, 6% 74%, 6% 26%)',
                                background: stage.hexInner,
                              }}
                            >
                              <StageIcon
                                className={`h-7 w-7 sm:h-8 sm:w-8 ${
                                  isHighlighted ? 'text-violet-100' : 'text-violet-300'
                                }`}
                                aria-hidden="true"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Reference-2 Subtle Halftone Dot-Matrix Fade beneath Featured Top Stage */}
                        {isHighlighted && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none -mt-1 h-9 w-full opacity-60"
                            style={{
                              backgroundImage:
                                'radial-gradient(rgba(196, 181, 253, 0.34) 1px, transparent 1px)',
                              backgroundSize: '8px 8px',
                              WebkitMaskImage:
                                'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, transparent 100%)',
                              maskImage:
                                'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, transparent 100%)',
                            }}
                          />
                        )}

                        {/* Card Copy & Pricing Body */}
                        <div className={`px-2.5 sm:px-3.5 ${isHighlighted ? 'pt-1' : 'pt-5'}`}>
                          <p className="text-xs font-medium text-violet-300">{plan.audience}</p>
                          <h3 className="mt-1 font-display text-2xl font-bold text-white sm:text-[1.65rem]">
                            {plan.name}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-slate-300">
                            {plan.tagline}
                          </p>

                          {/* Dynamic Pricing Display with Smooth Crossfade */}
                          <div className="mt-5 border-y border-violet-500/15 py-4">
                            {!isEnterprise && displayedMonthly !== null ? (
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                  key={`${plan.id}-${billingCycle}`}
                                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                >
                                  <div className="flex flex-wrap items-baseline gap-2">
                                    <span className="font-mono-tabular text-3xl font-bold tracking-tight text-white sm:text-4xl">
                                      ${displayedMonthly}
                                    </span>
                                    <span className="text-sm text-slate-400">/ month</span>
                                    {billingCycle === 'yearly' && plan.monthlyPrice !== null && (
                                      <span className="font-mono-tabular ml-1 text-sm text-slate-500 line-through">
                                        ${plan.monthlyPrice}
                                      </span>
                                    )}
                                  </div>

                                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300">
                                    {billingCycle === 'yearly' && plan.yearlyTotal !== null ? (
                                      <>
                                        <span className="font-mono-tabular font-medium text-violet-300">
                                          ${plan.yearlyTotal.toLocaleString('en-US')}/yr billed annually
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span className="text-slate-300">
                                          Save ${plan.annualSavingsAmount}/yr
                                        </span>
                                      </>
                                    ) : (
                                      <span>Billed monthly · Cancel anytime</span>
                                    )}
                                  </div>
                                </motion.div>
                              </AnimatePresence>
                            ) : (
                              <div>
                                <div className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                  Custom Quote
                                </div>
                                <p className="mt-1.5 text-xs text-slate-300">
                                  Scoped monthly or yearly contract by seats &amp; branches
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Key Limits Summary */}
                          <div className="mt-4 space-y-2 text-xs text-slate-300">
                            <div className="flex items-start justify-between gap-3">
                              <span className="text-slate-400 shrink-0">Users</span>
                              <span className="font-medium text-white text-right">
                                {plan.limits.users}
                              </span>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                              <span className="text-slate-400 shrink-0">Branches</span>
                              <span className="font-medium text-white text-right">
                                {plan.limits.branches}
                              </span>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                              <span className="text-slate-400 shrink-0">Support</span>
                              <span className="font-medium text-violet-200 text-right">
                                {plan.limits.supportSla}
                              </span>
                            </div>
                          </div>

                          {/* Feature List */}
                          <ul className="mt-5 space-y-2.5 border-t border-violet-500/15 pt-4">
                            {plan.features.map((feat) => (
                              <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-200">
                                <Check
                                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                                    isHighlighted ? 'text-cyan-300' : 'text-violet-400'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span className="min-w-0 break-words">{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Reference-2 Pill Action Button */}
                      <div className="relative z-10 mt-7 px-2.5 pb-2 sm:px-3.5">
                        {isEnterprise ? (
                          <button
                            type="button"
                            onClick={onContactSales}
                            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-violet-400/30 bg-[#0D0920]/95 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:border-violet-300/70 hover:bg-[#171135] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                          >
                            <span>{plan.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectPlan(plan)}
                            className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${
                              isHighlighted
                                ? 'bg-gradient-to-r from-[#F8FAFC] via-[#EDE9FE] to-[#DDD6FE] text-[#09051A] shadow-[0_12px_30px_-6px_rgba(167,139,250,0.65)] hover:brightness-105'
                                : 'border border-violet-400/25 bg-[#0D0920]/95 text-white hover:border-violet-300/65 hover:bg-[#171135]'
                            }`}
                          >
                            <span>{plan.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </motion.article>
                  </TiltCard3D>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
