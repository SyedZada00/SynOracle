import React, { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useScene } from '../context/SceneContext';
import { useCanHoverTilt } from './MotionPrimitives';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  onNavigate?: (href: string) => void;
  variant?: 'primary' | 'secondary';
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  onClick,
  href,
  onNavigate,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled = false,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const prefersReduced = useReducedMotion();
  const canHoverTilt = useCanHoverTilt();
  const { setEnergyBoost } = useScene();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 22 });
  const springY = useSpring(y, { stiffness: 320, damping: 22 });

  const handleEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType === 'touch') return;
    setEnergyBoost(0.75);
    if (canHoverTilt && !prefersReduced && ref.current) {
      rectRef.current = ref.current.getBoundingClientRect();
    }
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canHoverTilt || prefersReduced || disabled || e.pointerType === 'touch' || !ref.current) {
      return;
    }
    const rect = rectRef.current ?? ref.current.getBoundingClientRect();
    rectRef.current = rect;
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
    x.set(dx);
    y.set(dy);
  };

  const handleLeave = () => {
    rectRef.current = null;
    x.set(0);
    y.set(0);
    setEnergyBoost(0);
  };

  const baseStyles =
    variant === 'primary'
      ? 'syn-btn-primary relative inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:opacity-50 disabled:cursor-not-allowed'
      : 'relative inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-[#0B0719]/85 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-violet-400/60 hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      style={prefersReduced || !canHoverTilt ? undefined : { x: springX, y: springY }}
      className="inline-block"
    >
      {href ? (
        <a
          href={href}
          aria-label={ariaLabel}
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate(href);
            }
          }}
          className={`${baseStyles} ${className}`}
        >
          {children}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          aria-label={ariaLabel}
          className={`${baseStyles} ${className}`}
        >
          {children}
        </button>
      )}
    </motion.div>
  );
}
