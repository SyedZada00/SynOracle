import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextValue {
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { immediate?: boolean; offset?: number }
  ) => void;
  scrollToTop: (immediate?: boolean) => void;
  resize: () => void;
  getScrollY: () => number;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

function shouldUseDesktopLenis(): boolean {
  if (typeof window === 'undefined') return false;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia?.('(pointer: fine)').matches;
  const isDesktopWidth = window.innerWidth >= 1024;
  return Boolean(!reducedMotion && finePointer && isDesktopWidth);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    let resizeObserver: ResizeObserver | null = null;
    let currentLenis: Lenis | null = null;
    let tickerAttached = false;
    let refreshTimer = 0;

    gsap.ticker.lagSmoothing(0);

    const tickerCallback = (timeSec: number) => {
      if (!currentLenis || document.hidden) return;
      currentLenis.raf(timeSec * 1000);
    };

    const attachTicker = () => {
      if (!tickerAttached && currentLenis && !document.hidden) {
        gsap.ticker.add(tickerCallback);
        tickerAttached = true;
      }
    };

    const detachTicker = () => {
      if (tickerAttached) {
        gsap.ticker.remove(tickerCallback);
        tickerAttached = false;
      }
    };

    const mountLenis = () => {
      if (currentLenis) return;
      const lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.92,
        autoRaf: false,
      });

      lenis.on('scroll', ScrollTrigger.update);
      currentLenis = lenis;
      lenisRef.current = lenis;
      attachTicker();
      ScrollTrigger.refresh();
    };

    const unmountLenis = () => {
      detachTicker();
      if (currentLenis) {
        currentLenis.off('scroll', ScrollTrigger.update);
        currentLenis.destroy();
        currentLenis = null;
        lenisRef.current = null;
      }
    };

    const syncEnvironment = () => {
      if (shouldUseDesktopLenis()) {
        mountLenis();
      } else {
        unmountLenis();
        ScrollTrigger.refresh();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        detachTicker();
      } else if (currentLenis) {
        attachTicker();
      }
    };

    syncEnvironment();

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqPointer = window.matchMedia('(pointer: fine)');
    const mqDesktop = window.matchMedia('(min-width: 1024px)');

    mqReduced.addEventListener('change', syncEnvironment);
    mqPointer.addEventListener('change', syncEnvironment);
    mqDesktop.addEventListener('change', syncEnvironment);
    document.addEventListener('visibilitychange', handleVisibility);

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        currentLenis?.resize();
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => {
          ScrollTrigger.refresh();
        }, 120);
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      window.clearTimeout(refreshTimer);
      unmountLenis();
      resizeObserver?.disconnect();
      mqReduced.removeEventListener('change', syncEnvironment);
      mqPointer.removeEventListener('change', syncEnvironment);
      mqDesktop.removeEventListener('change', syncEnvironment);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { immediate?: boolean; offset?: number }
    ) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          immediate: options?.immediate ?? false,
          offset: options?.offset ?? 0,
        });
        return;
      }
      const offset = options?.offset ?? 0;
      const behavior: ScrollBehavior = options?.immediate ? 'auto' : 'smooth';
      if (typeof target === 'number') {
        window.scrollTo({ top: Math.max(0, target + offset), behavior });
      } else {
        const el =
          typeof target === 'string'
            ? (document.querySelector(target) as HTMLElement | null)
            : target;
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top: Math.max(0, top), behavior });
        }
      }
    },
    []
  );

  const scrollToTop = useCallback(
    (immediate = false) => {
      scrollTo(0, { immediate });
    },
    [scrollTo]
  );

  const resize = useCallback(() => {
    lenisRef.current?.resize();
    ScrollTrigger.refresh();
  }, []);

  const getScrollY = useCallback(() => {
    return lenisRef.current?.scroll ?? window.scrollY;
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, scrollToTop, resize, getScrollY }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) {
    return {
      scrollTo: (target, options) => {
        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: options?.immediate ? 'auto' : 'smooth' });
        }
      },
      scrollToTop: (immediate = false) => {
        window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
      },
      resize: () => {},
      getScrollY: () => window.scrollY,
    };
  }
  return ctx;
}
