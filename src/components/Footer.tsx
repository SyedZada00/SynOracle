import { FormEvent, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Mail, PhoneCall } from 'lucide-react';
import { AppRoute } from '../hooks/useRouter';

interface FooterProps {
  currentPath: AppRoute;
  onNavigate: (path: AppRoute) => void;
}

const FOOTER_COLUMNS: Array<{
  heading: string;
  links: Array<{ label: string; path: AppRoute }>;
}> = [
  {
    heading: 'Platform',
    links: [
      { label: 'Home', path: '/' },
      { label: 'Features', path: '/features' },
      { label: 'Pricing', path: '/pricing' },
      { label: 'Download', path: '/download' },
    ],
  },
  {
    heading: 'Solutions',
    links: [
      { label: 'All Solutions', path: '/solutions' },
      { label: 'POS & Inventory', path: '/solutions' },
      { label: 'Ledger & BI', path: '/features' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About Us', path: '/about' },
      { label: 'FAQ', path: '/faq' },
      { label: 'Contact Us', path: '/contact' },
    ],
  },
];

const UPDATES_STORAGE_KEY = 'synoracle_release_updates_email_v1';

export function Footer({ currentPath, onNavigate }: FooterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(UPDATES_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const handleNav = (e: React.MouseEvent, path: AppRoute) => {
    e.preventDefault();
    onNavigate(path);
  };

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEmailError('Please enter a valid work email.');
      return;
    }
    try {
      localStorage.setItem(UPDATES_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage quota errors
    }
    setSubscribedEmail(cleaned);
    setEmail('');
  };

  return (
    <footer className="relative z-10 overflow-hidden border-t border-violet-500/15 bg-[#020106]/95 pt-14 pb-8 sm:pt-16 sm:pb-10">
      {/* Subtle atmospheric indigo-violet floor radiance (pure radial falloff, zero CSS blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-1/2 h-64 w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.2)_0%,rgba(79,70,229,0.1)_46%,transparent_72%)] opacity-60"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Reference-3 3-Column Navigation Directory + Release Updates Form */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7"
          >
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-xs font-semibold tracking-wider text-slate-400">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {col.links.map((link) => {
                    const isActive = currentPath === link.path && link.label !== 'POS & Inventory' && link.label !== 'Ledger & BI';
                    return (
                      <li key={link.label}>
                        <a
                          href={link.path}
                          onClick={(e) => handleNav(e, link.path)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`inline-block transition-colors whitespace-nowrap ${
                            isActive
                              ? 'font-semibold text-violet-300'
                              : 'text-slate-200/90 hover:text-violet-300'
                          }`}
                        >
                          {link.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* Right Column: Reference-3 Newsletter / Product Updates Capture */}
          <div className="min-w-0 lg:col-span-5">
            <h3 className="font-display text-lg font-semibold text-white sm:text-xl">
              Stay Ahead With Synoracle Updates
            </h3>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
              Subscribe for cloud release highlights, multi-branch capability notes, and quarterly
              architecture briefings.
            </p>

            {subscribedEmail ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-400/35 bg-[#0A071A]/90 px-4 py-3 text-xs text-violet-200">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                  <span className="truncate">
                    Subscribed with <strong className="text-white">{subscribedEmail}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSubscribedEmail(null)}
                  className="text-[11px] font-medium text-violet-300 underline underline-offset-4 hover:text-white cursor-pointer shrink-0"
                >
                  Change
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="mt-5">
                <div className="flex flex-col gap-2 rounded-2xl border border-violet-500/25 bg-[#070513]/95 p-1.5 min-[420px]:flex-row min-[420px]:items-center min-[420px]:rounded-full">
                  <label htmlFor="footer-updates-email" className="sr-only">
                    Work email address
                  </label>
                  <input
                    id="footer-updates-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your work email"
                    className="min-w-0 flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="syn-btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer min-[420px]:rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                {emailError && (
                  <p role="alert" className="mt-2 pl-2 text-xs text-rose-300">
                    {emailError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Centerpiece Reference-3 Monumental Genuine Synoracle Trademark Showcase */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-12 border-t border-violet-500/10 pt-10 pb-6 sm:mt-16 sm:pt-14 sm:pb-8"
        >
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            aria-label="Synoracle Technologies trademark — return to home"
            className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-2xl"
          >
            <div
              className="mx-auto w-full max-w-[320px] transition-all duration-500 group-hover:brightness-110 sm:max-w-2xl md:max-w-4xl lg:max-w-5xl"
              style={{
                WebkitMaskImage:
                  'linear-gradient(180deg, rgba(0,0,0,1) 30%, rgba(0,0,0,0.6) 72%, rgba(0,0,0,0.08) 100%)',
                maskImage:
                  'linear-gradient(180deg, rgba(0,0,0,1) 30%, rgba(0,0,0,0.6) 72%, rgba(0,0,0,0.08) 100%)',
              }}
            >
              {imgError ? (
                <div className="text-center font-display text-[clamp(2.4rem,11vw,7.5rem)] font-bold tracking-[0.16em] text-white select-none">
                  SYNOR<span className="text-violet-400">Λ</span>CLE
                </div>
              ) : (
                <picture className="block w-full">
                  <source srcSet="/assets/synoracle-logo.webp" type="image/webp" />
                  <img
                    src="/assets/synoracle-logo.png"
                    alt="Synoracle Technologies Trademark"
                    width={680}
                    height={144}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="mx-auto h-auto w-full object-contain select-none mix-blend-lighten drop-shadow-[0_0_40px_rgba(124,58,237,0.28)]"
                  />
                </picture>
              )}
            </div>
          </a>
        </motion.div>

        {/* Bottom Copyright & Contact Bar */}
        <div className="flex flex-col justify-between gap-4 border-t border-violet-500/15 pt-6 text-xs text-slate-400 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} Synoracle Technologies. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <a
              href="mailto:enterprise@synoracle.example"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-violet-300"
            >
              <Mail className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
              <span>enterprise@synoracle.example</span>
            </a>
            <span className="inline-flex items-center gap-1.5">
              <PhoneCall className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
              <span>+1 (800) 555-0194</span>
            </span>
            <span className="text-slate-500">Recurring SaaS Subscriptions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
