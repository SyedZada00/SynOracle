import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { SynoracleBrandLockup } from './SynoracleBrandLockup';

interface RainGlyph {
  x: number;
  y: number;
  speed: number;
  text: string;
  alpha: number;
  color: string;
  size: number;
}

const CODE_TOKENS = ['01', '0x4F', 'SYNC', 'NODE', 'API', 'Λ', 'TLS', 'AES', '0x7C', 'ERP'];
const GLYPH_COLORS = ['#8B5CF6', '#4F46E5', '#A78BFA', '#22D3EE', '#C4B5FD'];

/**
 * Code-constructed top-to-bottom reveal showcase for the official Synoracle logo asset
 * and company identity ("SYNORACLE TECHNOLOGIES") on the About Us page.
 */
export function CodeIdentityReveal() {
  const prefersReducedMotion = useReducedMotion();
  const [sequenceKey, setSequenceKey] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isInView = true;
    let width = Math.max(240, container.clientWidth);
    let height = Math.max(200, container.clientHeight);
    const isSmall = window.innerWidth < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.5);

    const resize = () => {
      if (!container || !canvas) return;
      width = Math.max(240, container.clientWidth);
      height = Math.max(200, container.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const makeGlyph = (startAtTop: boolean): RainGlyph => ({
      x: 12 + Math.random() * Math.max(40, width - 24),
      y: startAtTop ? -Math.random() * 70 : Math.random() * height,
      speed: 0.55 + Math.random() * 1.15,
      text: CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)],
      alpha: 0.14 + Math.random() * 0.34,
      color: GLYPH_COLORS[Math.floor(Math.random() * GLYPH_COLORS.length)],
      size: isSmall ? 9 : 10.5,
    });

    const glyphCount = isSmall ? 12 : 20;
    const glyphs: RainGlyph[] = Array.from({ length: glyphCount }, () => makeGlyph(false));
    const startTime = performance.now();

    const tick = (now: number) => {
      rafId = 0;
      if (!isInView || document.hidden) return;

      const elapsed = now - startTime;
      const intensity = elapsed < 2400 ? 1 : 0.42;

      ctx.clearRect(0, 0, width, height);
      ctx.textBaseline = 'top';
      ctx.font = `600 ${isSmall ? 9 : 10.5}px "JetBrains Mono", ui-monospace, monospace`;

      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        g.y += g.speed * (elapsed < 2200 ? 1.25 : 0.72);
        if (g.y > height + 16) {
          glyphs[i] = makeGlyph(true);
          continue;
        }

        const edgeFade =
          g.y < 24 ? Math.max(0, g.y / 24) : g.y > height - 32 ? Math.max(0, (height - g.y) / 32) : 1;

        ctx.globalAlpha = g.alpha * edgeFade * intensity;
        ctx.fillStyle = g.color;
        ctx.fillText(g.text, g.x, g.y);
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === 0 && isInView && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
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
        { rootMargin: '100px' }
      );
      io.observe(container);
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
      ro.observe(container);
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
  }, [prefersReducedMotion, sequenceKey]);

  return (
    <div
      ref={containerRef}
      className="syn-glass-featured relative overflow-hidden rounded-3xl p-5 sm:p-7"
    >
      {/* Subtle falling code-fragment matrix canvas */}
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}

      {/* Architectural circuit grid subtle background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(167,139,250,0.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(79,70,229,0.35)_1px,transparent_1px)] bg-[length:28px_28px] opacity-[0.08]"
      />

      {/* Top bar with terminal metadata & replay control */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-violet-500/20 pb-3 text-[11px]">
        <span className="font-mono-tabular text-violet-300">
          synoracle.identity // 0x4F46E5
        </span>
        {!prefersReducedMotion && (
          <button
            type="button"
            onClick={() => setSequenceKey((prev) => prev + 1)}
            className="inline-flex items-center gap-1.5 rounded-md border border-violet-400/25 bg-[#0B071C]/90 px-2.5 py-1 text-[11px] font-medium text-violet-200 transition-colors hover:border-violet-400/60 hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Replay Reveal</span>
          </button>
        )}
      </div>

      {/* Top-to-bottom animated logo + wordmark reveal stage */}
      <div
        key={sequenceKey}
        className="relative z-10 flex min-h-[190px] flex-col items-center justify-center py-6 text-center sm:min-h-[225px]"
      >
        {/* Pure Transparent Vector Synoracle Emblem & Wordmark revealed cleanly top-to-bottom */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
              : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.35 }
          }
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          transition={{ duration: 1.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto flex w-full items-center justify-center"
        >
          <SynoracleBrandLockup size="showcase" />
        </motion.div>

        {/* Descending luminous scanline bar synchronized with top-to-bottom logo reveal */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            initial={{ top: '14%', opacity: 0.95 }}
            animate={{ top: '86%', opacity: 0 }}
            transition={{ duration: 1.9, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute right-4 left-4 h-[2px] bg-gradient-to-r from-transparent via-[#22D3EE] to-transparent shadow-[0_0_16px_rgba(34,211,238,0.85)]"
          />
        )}

        {/* Full official company name revealed in staggered top-to-bottom sweep */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 }
              : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0, y: -6 }
          }
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: prefersReducedMotion ? 0 : 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5"
        >
          <div className="font-display text-sm font-bold tracking-[0.22em] text-white sm:text-base">
            SYNORACLE <span className="syn-gradient-text">TECHNOLOGIES</span>
          </div>
          <p className="font-mono-tabular mt-1.5 text-[11px] tracking-wider text-violet-300/90">
            UNIFIED CLOUD OPERATIONS ARCHITECTURE
          </p>
        </motion.div>
      </div>
    </div>
  );
}
