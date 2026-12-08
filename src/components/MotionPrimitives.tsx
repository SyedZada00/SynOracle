import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

// Shared media-query subscriptions so dozens of animated cards do not attach duplicate listeners
type Listener = (matches: boolean) => void;

function createSharedMediaQuery(query: string) {
  let mq: MediaQueryList | null = null;
  const listeners = new Set<Listener>();

  const handleChange = () => {
    const val = mq ? mq.matches : false;
    listeners.forEach((cb) => cb(val));
  };

  return {
    getSnapshot(): boolean {
      if (typeof window === 'undefined') return false;
      if (!mq) mq = window.matchMedia(query);
      return mq.matches;
    },
    subscribe(cb: Listener): () => void {
      if (typeof window === 'undefined') return () => {};
      if (!mq) mq = window.matchMedia(query);
      if (listeners.size === 0) {
        mq.addEventListener('change', handleChange);
      }
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
        if (listeners.size === 0 && mq) {
          mq.removeEventListener('change', handleChange);
        }
      };
    },
  };
}

const mobileMedia = createSharedMediaQuery('(max-width: 767px)');
const hoverTiltMedia = createSharedMediaQuery(
  '(hover: hover) and (pointer: fine) and (min-width: 768px)'
);

export function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() => mobileMedia.getSnapshot());
  useEffect(() => mobileMedia.subscribe(setIsMobile), []);
  return isMobile;
}

export function useCanHoverTilt(): boolean {
  const [canHover, setCanHover] = useState(() => hoverTiltMedia.getSnapshot());
  useEffect(() => hoverTiltMedia.subscribe(setCanHover), []);
  return canHover;
}

interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  bidirectional?: boolean;
}

/**
 * Smooth GPU-composited fade + upward entrance when entering the viewport.
 */
export function RevealBlock({
  children,
  className = '',
  delay = 0,
  yOffset = 22,
  bidirectional = false,
}: RevealBlockProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const effectiveY = isMobile ? Math.min(12, yOffset) : yOffset;

  return (
    <motion.div
      initial={{ opacity: 0, y: effectiveY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{
        once: isMobile ? true : !bidirectional,
        amount: 0.12,
      }}
      transition={{
        duration: isMobile ? 0.32 : 0.44,
        delay: isMobile ? Math.min(delay, 0.08) : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
}

/**
 * Lightweight GPU-accelerated 3D pointer tilt card:
 * - Caches bounding rect on mouse enter (zero layout reads during move)
 * - Uses composited sheen translation instead of dynamic CSS gradient string creation per frame
 * - Automatically disables on touch devices and reduced-motion preferences
 */
export function TiltCard3D({
  children,
  className = '',
  maxTilt = 4.5,
  glowColor = 'rgba(139, 92, 246, 0.16)',
}: TiltCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const canHoverTilt = useCanHoverTilt();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const sheenOffsetX = useMotionValue(0);
  const sheenOffsetY = useMotionValue(0);
  const [isHovering, setIsHovering] = useState(false);

  const rotateX = useSpring(rawX, { stiffness: 250, damping: 24 });
  const rotateY = useSpring(rawY, { stiffness: 250, damping: 24 });

  const handleMouseEnter = () => {
    if (!canHoverTilt || prefersReducedMotion) return;
    setIsHovering(true);
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverTilt || prefersReducedMotion || !cardRef.current) return;
    const rect = rectRef.current ?? cardRef.current.getBoundingClientRect();
    rectRef.current = rect;
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawY.set((px - 0.5) * maxTilt * 2);
    rawX.set((0.5 - py) * maxTilt * 2);
    sheenOffsetX.set((px - 0.5) * rect.width * 0.65);
    sheenOffsetY.set((py - 0.5) * rect.height * 0.65);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    rectRef.current = null;
    rawX.set(0);
    rawY.set(0);
  };

  if (!canHoverTilt || prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className="h-full w-full [perspective:1000px]">
      <motion.div
        ref={cardRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
        }}
        className={`relative h-full w-full overflow-hidden ${className}`}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-200"
          style={{
            opacity: isHovering ? 1 : 0,
            x: sheenOffsetX,
            y: sheenOffsetY,
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
          }}
        />
        {children}
      </motion.div>
    </div>
  );
}

interface ParallaxGlowProps {
  className?: string;
  style?: React.CSSProperties;
  range?: number;
}

export function ParallaxGlow({ className = '', style, range = 36 }: ParallaxGlowProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-range, range]);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      style={prefersReducedMotion ? style : { ...style, y }}
      className={className}
    />
  );
}

interface ScrollStaggerGroupProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function ScrollStaggerGroup({
  children,
  className = '',
  staggerDelay = 0.06,
}: ScrollStaggerGroupProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.42,
            ease: [0.16, 1, 0.3, 1],
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
