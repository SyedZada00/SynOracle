import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, Cpu, GitBranch, Layers, Network } from 'lucide-react';
import { STORYTELLING_STAGES, StoryStage } from '../data/landingStoryStatsData';
import { useGlobeViewportZone, useScene } from '../context/SceneContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { AppRoute } from '../hooks/useRouter';
import { RevealBlock } from './MotionPrimitives';
import { SynoracleBrandLockup } from './SynoracleBrandLockup';

gsap.registerPlugin(ScrollTrigger);

interface ScrollStorytellingSectionProps {
  onNavigate: (path: AppRoute) => void;
}

const STAGE_ICONS: Record<StoryStage['id'], typeof Compass> = {
  discover: Compass,
  imagine: Layers,
  build: Cpu,
  transform: GitBranch,
  connect: Network,
};

export function ScrollStorytellingSection({ onNavigate }: ScrollStorytellingSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollTo } = useSmoothScroll();
  const { setEnergyBoost, setStoryState } = useScene();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressBarRef = useRef<HTMLDivElement | null>(null);
  const outerRingRef = useRef<HTMLDivElement | null>(null);
  const innerRingRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  // Keep WebGL Nano-Particle Globe active while Storytelling section is visible
  useGlobeViewportZone('storytelling', containerRef);

  // Synchronized GSAP ScrollTrigger choreography driving right-side Journey Progress, rings, and globe
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      // Initial baseline transforms (no conflicting Tailwind scale-x-* utility classes)
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: 0.04, transformOrigin: '0% 50%' });
      }
      if (mobileProgressBarRef.current) {
        gsap.set(mobileProgressBarRef.current, { scaleX: 0.04, transformOrigin: '0% 50%' });
      }

      const setDesktopBar =
        progressBarRef.current && !prefersReducedMotion
          ? gsap.quickTo(progressBarRef.current, 'scaleX', { duration: 0.16, ease: 'power2.out' })
          : null;
      const setMobileBar =
        mobileProgressBarRef.current && !prefersReducedMotion
          ? gsap.quickTo(mobileProgressBarRef.current, 'scaleX', { duration: 0.16, ease: 'power2.out' })
          : null;
      const setOuterRot =
        outerRingRef.current && !prefersReducedMotion
          ? gsap.quickTo(outerRingRef.current, 'rotation', { duration: 0.22, ease: 'power2.out' })
          : null;
      const setInnerRot =
        innerRingRef.current && !prefersReducedMotion
          ? gsap.quickTo(innerRingRef.current, 'rotation', { duration: 0.22, ease: 'power2.out' })
          : null;
      const setNodesY =
        nodesRef.current && !prefersReducedMotion
          ? gsap.quickTo(nodesRef.current, 'y', { duration: 0.24, ease: 'power2.out' })
          : null;

      const syncFromProgress = (rawProgress: number) => {
        const clamped = Math.max(0, Math.min(1, rawProgress));

        // Read all 5 stage card positions first (zero interleaved layout writes)
        const focusY = window.innerHeight * 0.44;
        let resolvedIdx = Math.min(
          STORYTELLING_STAGES.length - 1,
          Math.floor(Math.min(0.999, clamped) * STORYTELLING_STAGES.length)
        );
        let bestDistance = Infinity;

        for (let i = 0; i < STORYTELLING_STAGES.length; i += 1) {
          const el = chapterRefs.current[i];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= focusY && rect.bottom >= focusY) {
            resolvedIdx = i;
            bestDistance = 0;
            break;
          }
          const midpoint = rect.top + rect.height * 0.5;
          const dist = Math.abs(midpoint - focusY);
          if (dist < bestDistance) {
            bestDistance = dist;
            resolvedIdx = i;
          }
        }

        if (resolvedIdx !== activeIndexRef.current) {
          activeIndexRef.current = resolvedIdx;
          setActiveIndex(resolvedIdx);
        }

        const inRange = clamped > 0.005 && clamped < 0.995;
        setStoryState(resolvedIdx, inRange ? clamped : 0);
        setEnergyBoost(inRange ? 0.2 + resolvedIdx * 0.12 : 0);

        const fillScale = prefersReducedMotion
          ? (resolvedIdx + 1) / STORYTELLING_STAGES.length
          : Math.max(0.04, clamped);

        if (setDesktopBar) {
          setDesktopBar(fillScale);
        } else if (progressBarRef.current) {
          gsap.set(progressBarRef.current, { scaleX: fillScale });
        }

        if (setMobileBar) {
          setMobileBar(fillScale);
        } else if (mobileProgressBarRef.current) {
          gsap.set(mobileProgressBarRef.current, { scaleX: fillScale });
        }

        if (!prefersReducedMotion) {
          setOuterRot?.(clamped * 220);
          setInnerRot?.(-clamped * 165);
          setNodesY?.((0.5 - clamped) * 26);
        }
      };

      ScrollTrigger.create({
        trigger: container,
        start: 'top 52%',
        end: 'bottom 52%',
        invalidateOnRefresh: true,
        onUpdate: (self) => syncFromProgress(self.progress),
        onRefresh: (self) => syncFromProgress(self.progress),
        onLeave: () => {
          activeIndexRef.current = STORYTELLING_STAGES.length - 1;
          setActiveIndex(STORYTELLING_STAGES.length - 1);
          setStoryState(STORYTELLING_STAGES.length - 1, 0);
          setEnergyBoost(0);
          if (setDesktopBar) setDesktopBar(1);
          else if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 1 });
          if (setMobileBar) setMobileBar(1);
          else if (mobileProgressBarRef.current) gsap.set(mobileProgressBarRef.current, { scaleX: 1 });
        },
        onLeaveBack: () => {
          activeIndexRef.current = 0;
          setActiveIndex(0);
          setStoryState(0, 0);
          setEnergyBoost(0);
          if (setDesktopBar) setDesktopBar(0.04);
          else if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 0.04 });
          if (setMobileBar) setMobileBar(0.04);
          else if (mobileProgressBarRef.current) gsap.set(mobileProgressBarRef.current, { scaleX: 0.04 });
        },
      });

      // Reversible staggered card reveals as chapters enter/exit on scroll
      if (!prefersReducedMotion) {
        chapterRefs.current.forEach((chapterEl) => {
          if (!chapterEl) return;
          gsap.fromTo(
            chapterEl,
            { opacity: 0.45, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: chapterEl,
                start: 'top 86%',
                end: 'top 38%',
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }
    }, container);

    const refreshFastId = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    const refreshSettledId = window.setTimeout(() => ScrollTrigger.refresh(), 340);

    return () => {
      window.clearTimeout(refreshFastId);
      window.clearTimeout(refreshSettledId);
      ctx.revert();
      setStoryState(0, 0);
      setEnergyBoost(0);
    };
  }, [prefersReducedMotion, setEnergyBoost, setStoryState]);

  const activeStage = STORYTELLING_STAGES[activeIndex] ?? STORYTELLING_STAGES[0];
  const ActiveStageIcon = STAGE_ICONS[activeStage.id];

  const handleJumpToStage = (index: number) => {
    setActiveIndex(index);
    activeIndexRef.current = index;
    const el = chapterRefs.current[index];
    if (el) {
      scrollTo(el, { offset: -116 });
    }
  };

  return (
    <section
      id="storytelling"
      aria-label="Synoracle platform narrative"
      className="relative border-b border-violet-500/15 py-16 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <RevealBlock className="max-w-3xl">
          <p className="text-sm font-medium text-violet-300">
            Synoracle Operational Narrative
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.75rem,4.5vw,2.85rem)] font-bold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
            Discover, imagine, build, transform, and{' '}
            <span className="syn-gradient-text">connect every branch</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Scroll through the five architectural stages uniting storefront operations, cloud
            accounting, and enterprise integrations under one predictable subscription.
          </p>
        </RevealBlock>

        {/* Interactive Stage Quick-Jump Stepper */}
        <div
          role="tablist"
          aria-label="Storytelling stages"
          className="no-scrollbar mt-8 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
        >
          {STORYTELLING_STAGES.map((stage, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => handleJumpToStage(idx)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  isCurrent
                    ? 'border-violet-400/65 bg-violet-500/20 text-white shadow-[0_0_20px_rgba(124,58,237,0.28)]'
                    : 'border-violet-500/15 bg-[#0A071A]/80 text-slate-400 hover:border-violet-400/40 hover:text-slate-200'
                }`}
              >
                <span className="font-mono-tabular text-violet-300">{stage.number}</span>
                <span>{stage.phase}</span>
              </button>
            );
          })}
        </div>

        {/* Sticky Split Narrative Stage (Right panel pinned for Tablet md+ & Desktop lg+) */}
        <div
          ref={containerRef}
          className="relative mt-10 grid items-start gap-8 md:grid-cols-12 md:gap-8 lg:mt-14 lg:gap-12"
        >
          {/* Mobile (<768px) Compact Synchronized Sticky Journey Progress Bar */}
          <div className="sticky top-[62px] z-20 rounded-xl border border-violet-500/25 bg-[#060412]/94 px-4 py-2.5 shadow-[0_12px_30px_-14px_rgba(3,2,8,0.95)] md:hidden">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
              <span className="font-semibold text-violet-200">
                {activeStage.number}. {activeStage.phase}
              </span>
              <span className="text-cyan-300">
                0{activeIndex + 1} / 0{STORYTELLING_STAGES.length}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0C081E]">
              <div
                ref={mobileProgressBarRef}
                style={{ transform: 'scaleX(0.04)', transformOrigin: '0% 50%' }}
                className="h-full w-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#22D3EE] will-change-transform"
              />
            </div>
          </div>

          {/* Left Column: 5 Staggered Scrolling Storytelling Chapters */}
          <div className="min-w-0 space-y-6 md:col-span-6 lg:space-y-10 lg:py-4">
            {STORYTELLING_STAGES.map((stage, idx) => {
              const Icon = STAGE_ICONS[stage.id];
              const isCurrent = idx === activeIndex;

              return (
                <div
                  key={stage.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                >
                  <article
                    onClick={() => handleJumpToStage(idx)}
                    className={`group relative rounded-3xl border p-6 transition-all duration-300 cursor-pointer sm:p-8 ${
                      isCurrent
                        ? 'syn-glass-featured border-violet-400/60'
                        : 'syn-glass border-violet-500/15 opacity-80 hover:opacity-100 hover:border-violet-400/35'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                            isCurrent
                              ? 'border-violet-300/45 bg-violet-500/25 text-white'
                              : 'border-violet-500/20 bg-[#120D28] text-violet-300'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <div className="font-mono-tabular text-xs font-semibold text-violet-300">
                            {stage.number}. {stage.phase}
                          </div>
                          <div className="text-xs text-slate-400">{stage.deliverable}</div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[11px] text-slate-400">{stage.metricLabel}</div>
                        <div className="font-mono-tabular text-xs font-semibold text-cyan-300">
                          {stage.metricValue}
                        </div>
                      </div>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-bold leading-snug text-white sm:text-2xl [text-wrap:balance]">
                      {stage.headline}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                      {stage.summary}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-violet-500/15 pt-4">
                      <a
                        href={stage.targetRoute}
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          onNavigate(stage.targetRoute);
                        }}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-violet-300 transition-colors hover:text-white sm:text-sm"
                      >
                        <span>{stage.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>

                      <span className="font-mono-tabular text-[11px] text-slate-400">
                        Stage {stage.number} of 05
                      </span>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          {/* Right Column: Sticky Pinned Orbital Frame & Journey Progress (md+ right split) */}
          <div className="hidden min-w-0 md:col-span-6 md:block md:sticky md:top-24">
            <PinnedVisualStage
              activeStage={activeStage}
              activeIndex={activeIndex}
              ActiveStageIcon={ActiveStageIcon}
              prefersReducedMotion={prefersReducedMotion}
              onNavigate={onNavigate}
              onJumpToStage={handleJumpToStage}
              outerRingRef={outerRingRef}
              innerRingRef={innerRingRef}
              nodesRef={nodesRef}
              progressBarRef={progressBarRef}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

interface PinnedVisualStageProps {
  activeStage: StoryStage;
  activeIndex: number;
  ActiveStageIcon: typeof Compass;
  prefersReducedMotion: boolean;
  onNavigate: (path: AppRoute) => void;
  onJumpToStage: (index: number) => void;
  outerRingRef: React.RefObject<HTMLDivElement | null>;
  innerRingRef: React.RefObject<HTMLDivElement | null>;
  nodesRef: React.RefObject<HTMLDivElement | null>;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
}

function PinnedVisualStage({
  activeStage,
  activeIndex,
  ActiveStageIcon,
  prefersReducedMotion,
  onNavigate,
  onJumpToStage,
  outerRingRef,
  innerRingRef,
  nodesRef,
  progressBarRef,
}: PinnedVisualStageProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-violet-400/35 bg-[#060412]/58 p-6 shadow-[0_24px_60px_-18px_rgba(124,58,237,0.3)] sm:p-7 lg:p-9">
      {/* Subtle Radial Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 transition-colors duration-500"
        style={{
          background: `radial-gradient(circle, ${activeStage.glowRgba} 0%, transparent 72%)`,
        }}
      />

      {/* Top Stage Header Bar */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-violet-500/20 pb-4">
        <div className="flex items-center gap-2.5 text-xs font-semibold text-violet-200">
          <ActiveStageIcon className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <span className="font-mono-tabular">
            {activeStage.number}. {activeStage.phase}
          </span>
        </div>

        <span className="font-mono-tabular text-xs text-slate-300">
          {activeStage.metricValue}
        </span>
      </div>

      {/* Central Orbital Aperture (keeps WebGL 3D Nano-Particle Globe visible) + Transparent Unboxed Brand Lockup */}
      <div className="relative z-10 flex min-h-[220px] flex-col items-center justify-end py-5 lg:min-h-[270px]">
        {/* Outer GSAP Scroll-Driven Orbital Ring */}
        <div
          ref={outerRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-[44%] left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/30 will-change-transform lg:h-60 lg:w-60"
        >
          <span
            className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full shadow-[0_0_16px_rgba(34,211,238,0.85)] transition-colors duration-300"
            style={{ backgroundColor: activeStage.accentHex }}
          />
          <span className="absolute bottom-4 left-6 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
        </div>

        {/* Inner Counter-Rotating Dashed Lattice Ring */}
        <div
          ref={innerRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-[44%] left-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-indigo-300/35 will-change-transform lg:h-44 lg:w-44"
        />

        {/* Floating Parallax Node Labels */}
        <div
          ref={nodesRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 will-change-transform"
        >
          <div className="absolute top-2 left-1 text-[11px] font-mono-tabular text-slate-400">
            Stage {activeStage.number}
          </div>
          <div className="absolute top-2 right-1 text-[11px] font-mono-tabular text-cyan-300/90">
            {activeStage.deliverable}
          </div>
        </div>

        {/* Pure Unboxed Transparent Brand Signature floating cleanly without any rectangle wrapper */}
        <div className="relative z-20 mt-auto pt-24 lg:pt-32">
          <SynoracleBrandLockup size="compact" />
        </div>
      </div>

      {/* Stage-Reactive Editorial Summary & Synchronized Journey Progress */}
      <div className="relative z-10 border-t border-violet-500/20 pt-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeStage.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <h4 className="font-display text-lg font-bold text-white lg:text-xl">
              {activeStage.headline}
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 lg:text-sm">
              {activeStage.summary}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Continuous Scroll-Synchronized Journey Progress Track + 5-Stage Step Markers */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
            <span>Journey Progress</span>
            <span className="text-violet-200">
              0{activeIndex + 1} / 0{STORYTELLING_STAGES.length}
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-1 text-[10px] font-mono-tabular">
            {STORYTELLING_STAGES.map((stage, idx) => {
              const reached = idx <= activeIndex;
              const current = idx === activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onJumpToStage(idx)}
                  aria-label={`Jump to stage ${stage.number} ${stage.phase}`}
                  className={`cursor-pointer rounded px-1 py-0.5 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-violet-400 ${
                    current
                      ? 'font-semibold text-cyan-300'
                      : reached
                        ? 'text-violet-300'
                        : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {stage.number}
                </button>
              );
            })}
          </div>

          <div
            role="progressbar"
            aria-label="Journey Progress"
            aria-valuemin={1}
            aria-valuemax={STORYTELLING_STAGES.length}
            aria-valuenow={activeIndex + 1}
            className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#090516] ring-1 ring-inset ring-violet-500/20"
          >
            <div
              ref={progressBarRef}
              style={{ transform: 'scaleX(0.04)', transformOrigin: '0% 50%' }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#22D3EE] will-change-transform"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate(activeStage.targetRoute)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 transition-colors hover:text-white cursor-pointer"
          >
            <span>{activeStage.ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
