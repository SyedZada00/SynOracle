import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { SynoracleLogo } from './SynoracleLogo';
import { AppRoute } from '../hooks/useRouter';

interface NavbarProps {
  currentPath: AppRoute;
  onNavigate: (path: AppRoute) => void;
}

const NAV_LINKS: Array<{ label: string; path: AppRoute }> = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Solutions', path: '/solutions' },
  { label: 'Features', path: '/features' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Download', path: '/download' },
  { label: 'FAQ', path: '/faq' },
];

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const handleNav = (e: React.MouseEvent, path: AppRoute) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const isContactActive = currentPath === '/contact';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-violet-500/15 bg-[#030208]/95">
      <div className="relative mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-5 sm:px-6 lg:px-8">
        {/* Zone 1: Official Synoracle Logo */}
        <a
          href="/"
          aria-label="Synoracle Technologies home"
          onClick={(e) => handleNav(e, '/')}
          className="inline-flex min-w-0 items-center whitespace-nowrap shrink-0 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <SynoracleLogo size="header" />
        </a>

        {/* Zone 2: Desktop Multi-page Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-slate-300 hover:text-violet-300'
                }`}
              >
                <span>{item.label}</span>
                {isActive &&
                  (prefersReducedMotion ? (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#22D3EE]"
                    />
                  ) : (
                    <motion.span
                      layoutId="nav-active-glow"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#22D3EE] shadow-[0_0_10px_rgba(124,58,237,0.7)]"
                    />
                  ))}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Contact Sales CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href="/contact"
            onClick={(e) => handleNav(e, '/contact')}
            aria-current={isContactActive ? 'page' : undefined}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all sm:min-h-[40px] sm:gap-2 sm:px-4 sm:py-2 sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${
              isContactActive
                ? 'border border-cyan-400/60 bg-violet-600/35 text-white shadow-[0_0_20px_rgba(124,58,237,0.35)]'
                : 'syn-btn-primary text-white'
            }`}
          >
            <span className="min-[400px]:hidden">Contact</span>
            <span className="hidden min-[400px]:inline">Contact Sales</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-violet-500/25 bg-[#0B0818] text-slate-200 lg:hidden hover:border-violet-400/50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        data-lenis-prevent
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out lg:hidden ${
          mobileOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div className="overflow-hidden">
          <div className="border-t border-violet-500/15 bg-[#060412]/98 px-4 py-4">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => {
                const isActive = currentPath === item.path;
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={(e) => handleNav(e, item.path)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border border-violet-400/40 bg-violet-500/20 text-white'
                        : 'text-slate-200 hover:bg-violet-500/10 hover:text-violet-200'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-[11px] font-semibold text-violet-300">Active</span>
                    )}
                  </a>
                );
              })}

              <div className="mt-2 border-t border-violet-500/15 pt-3">
                <a
                  href="/contact"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={(e) => handleNav(e, '/contact')}
                  aria-current={isContactActive ? 'page' : undefined}
                  className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                    isContactActive
                      ? 'border border-cyan-400/60 bg-violet-600/35 text-white'
                      : 'syn-btn-primary text-white'
                  }`}
                >
                  <span>Contact Sales</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
