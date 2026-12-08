import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ENTERPRISE_STATISTICS, EnterpriseStatItem } from '../data/landingStoryStatsData';
import { RevealBlock, ScrollStaggerGroup, ScrollStaggerItem, TiltCard3D } from './MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedStatisticsSectionProps {
  onNavigate: (path: AppRoute) => void;
}

function formatMetricValue(value: number, decimals = 0): string {
  if (decimals > 0) {
    return value.toFixed(decimals);
  }
  return Math.round(value).toLocaleString('en-US');
}

function StatValueDisplay({
  item,
  registerRef,
  reducedMotion,
}: {
  item: EnterpriseStatItem;
  registerRef: (id: string, el: HTMLSpanElement | null) => void;
  reducedMotion: boolean;
}) {
  return (
    <div className="font-mono-tabular flex items-baseline gap-0.5 tracking-tight">
      {item.prefix && <span className="text-violet-300">{item.prefix}</span>}
      <span ref={(el) => registerRef(item.id, el)}>
        {formatMetricValue(reducedMotion ? item.numericValue : 0, item.decimals)}
      </span>
      {item.suffix && (
        <span className="text-[0.68em] font-semibold text-violet-300">{item.suffix}</span>
      )}
    </div>
  );
}

export function AnimatedStatisticsSection({ onNavigate }: AnimatedStatisticsSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const gridRef = useRef<HTMLDivElement | null>(null);
  const valueRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const registerValueRef = (id: string, el: HTMLSpanElement | null) => {
    valueRefs.current[id] = el;
  };

  useEffect(() => {
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 60);

    const gridEl = gridRef.current;

    const setAllToFinal = () => {
      for (const stat of ENTERPRISE_STATISTICS) {
        const span = valueRefs.current[stat.id];
        if (span) {
          span.textContent = formatMetricValue(stat.numericValue, stat.decimals);
        }
      }
    };

    if (prefersReducedMotion || !gridEl || typeof IntersectionObserver === 'undefined') {
      setAllToFinal();
      return () => {
        window.clearTimeout(refreshId);
      };
    }

    let rafId = 0;
    let hasTriggered = false;

    const startUnifiedCount = () => {
      if (hasTriggered) return;
      hasTriggered = true;

      const duration = 1150;
      const startTime = performance.now();

      const step = (now: number) => {
        if (document.hidden) {
          setAllToFinal();
          rafId = 0;
          return;
        }

        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        // Smooth cubic settle curve across all 6 cards inside one shared rAF frame
        const eased = 1 - Math.pow(1 - t, 3);

        for (let i = 0; i < ENTERPRISE_STATISTICS.length; i += 1) {
          const stat = ENTERPRISE_STATISTICS[i];
          const span = valueRefs.current[stat.id];
          if (span) {
            span.textContent = formatMetricValue(stat.numericValue * eased, stat.decimals);
          }
        }

        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setAllToFinal();
          rafId = 0;
        }
      };

      rafId = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          observer.disconnect();
          startUnifiedCount();
        }
      },
      { threshold: 0.16 }
    );

    observer.observe(gridEl);

    return () => {
      window.clearTimeout(refreshId);
      observer.disconnect();
      if (rafId !== 0) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  const heroStat = ENTERPRISE_STATISTICS[0];
  const secondaryHeroStat = ENTERPRISE_STATISTICS[1];
  const standardStats = ENTERPRISE_STATISTICS.slice(2);

  return (
    <section
      id="statistics"
      aria-label="Synoracle enterprise statistics and service telemetry"
      className="relative overflow-x-clip border-b border-violet-500/15 py-16 lg:py-24"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-violet-300">Enterprise Telemetry</p>
            <h2 className="mt-2 font-display text-[clamp(1.65rem,4.5vw,2.65rem)] font-bold tracking-tight text-white [text-wrap:balance]">
              Measurable reliability built into{' '}
              <span className="syn-gradient-text">every recurring plan</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Verified cloud SLAs alongside modular platform specifications designed to scale cleanly
              from single storefronts to regional multi-branch networks.
            </p>
          </div>

          <a
            href="/pricing"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/pricing');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            <span>Inspect Plan Specifications</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </RevealBlock>

        {/* Asymmetric Enterprise Bento with Fine Telemetry Grid Connectors */}
        <div ref={gridRef} className="relative mt-10 sm:mt-12">
          {/* Lightweight static SVG telemetry circuit traces behind cards */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 420"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full opacity-50 lg:block"
          >
            <path
              d="M 40 210 H 1160 M 695 20 V 400 M 300 210 V 400 M 900 210 V 400"
              stroke="rgba(167, 139, 250, 0.14)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle cx="695" cy="210" r="3.5" fill="#7C3AED" fillOpacity="0.65" />
            <circle cx="300" cy="210" r="3" fill="#22D3EE" fillOpacity="0.55" />
            <circle cx="900" cy="210" r="3" fill="#4F46E5" fillOpacity="0.6" />
          </svg>

          {/* Top Asymmetric Tier: 7-col Hero SLA + 5-col Latency Counter */}
          <div className="relative grid gap-5 lg:grid-cols-12 lg:gap-6">
            {heroStat && (
              <RevealBlock className="min-w-0 lg:col-span-7">
                <TiltCard3D maxTilt={3} className="rounded-3xl">
                  <article className="syn-glass-featured relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-9">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.28)_0%,rgba(79,70,229,0.12)_48%,transparent_72%)] opacity-65"
                    />

                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-violet-300">
                        {heroStat.number}. {heroStat.category}
                      </span>
                      <span className="text-slate-400">{heroStat.unitContext}</span>
                    </div>

                    <div className="relative z-10 mt-6 text-[clamp(2.5rem,6vw,3.9rem)] font-bold leading-none text-white syn-text-glow">
                      <StatValueDisplay
                        item={heroStat}
                        registerRef={registerValueRef}
                        reducedMotion={prefersReducedMotion}
                      />
                    </div>

                    <div className="relative z-10 mt-5 border-t border-violet-500/20 pt-4">
                      <h3 className="font-display text-lg font-semibold text-white sm:text-xl">
                        {heroStat.label}
                      </h3>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">
                        {heroStat.description}
                      </p>
                    </div>
                  </article>
                </TiltCard3D>
              </RevealBlock>
            )}

            {secondaryHeroStat && (
              <RevealBlock delay={0.07} className="min-w-0 lg:col-span-5">
                <TiltCard3D maxTilt={3.5} className="rounded-3xl">
                  <article className="syn-glass relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-cyan-300">
                        {secondaryHeroStat.number}. {secondaryHeroStat.category}
                      </span>
                      <span className="text-slate-400">{secondaryHeroStat.unitContext}</span>
                    </div>

                    <div className="mt-6 text-[clamp(2.2rem,5vw,3.3rem)] font-bold leading-none text-white">
                      <StatValueDisplay
                        item={secondaryHeroStat}
                        registerRef={registerValueRef}
                        reducedMotion={prefersReducedMotion}
                      />
                    </div>

                    <div className="mt-5 border-t border-violet-500/15 pt-4">
                      <h3 className="font-display text-lg font-semibold text-white sm:text-xl">
                        {secondaryHeroStat.label}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                        {secondaryHeroStat.description}
                      </p>
                    </div>
                  </article>
                </TiltCard3D>
              </RevealBlock>
            )}
          </div>

          {/* Lower Asymmetric 4-Card Telemetry Row */}
          <ScrollStaggerGroup className="relative mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-6 lg:grid-cols-4 lg:gap-6">
            {standardStats.map((stat) => (
              <ScrollStaggerItem key={stat.id} className="min-w-0">
                <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                  <article className="syn-glass flex h-full min-w-0 flex-col justify-between rounded-2xl p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono-tabular font-semibold text-violet-300">
                          {stat.number}.
                        </span>
                        <span className="truncate text-slate-400">{stat.category}</span>
                      </div>

                      <div className="mt-4 text-3xl font-bold text-white sm:text-[2.1rem]">
                        <StatValueDisplay
                          item={stat}
                          registerRef={registerValueRef}
                          reducedMotion={prefersReducedMotion}
                        />
                      </div>

                      <h3 className="mt-2.5 font-display text-base font-semibold text-white">
                        {stat.label}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                        {stat.description}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-violet-500/15 pt-3 text-[11px] text-slate-400">
                      {stat.unitContext}
                    </div>
                  </article>
                </TiltCard3D>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        </div>
      </div>
    </section>
  );
}
