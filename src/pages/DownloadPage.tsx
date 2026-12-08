import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Calendar,
  ChevronDown,
  Download,
  ExternalLink,
  FileCheck2,
  HardDrive,
  History,
  Monitor,
  Package,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  POS_RELEASES_HTML_URL,
  POS_REPO_URL,
  PosRelease,
  PosReleaseAsset,
  PosReleaseFetchError,
  PosReleasesPayload,
  fetchPosReleases,
} from '../services/posReleasesService';
import { useGlobeViewportZone } from '../context/SceneContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { MagneticButton } from '../components/MagneticButton';
import {
  RevealBlock,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  TiltCard3D,
} from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface DownloadPageProps {
  onNavigate: (path: AppRoute) => void;
}

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded border border-violet-500/25 bg-violet-950/50 px-1.5 py-0.5 font-mono text-[11px] text-violet-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return token;
  });
}

function ReleaseNotesContent({ body }: { body: string | null }) {
  if (!body) {
    return (
      <p className="text-sm leading-relaxed text-slate-400">
        No release notes were published on GitHub for this tag. Inspect the tag details directly on
        GitHub Releases for full commit metadata.
      </p>
    );
  }

  const lines = body.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`list-${keyPrefix}`} className="space-y-1.5 pl-4 text-sm text-slate-300">
        {listItems.map((item, idx) => (
          <li key={idx} className="relative pl-3 leading-relaxed">
            <span
              aria-hidden="true"
              className="absolute top-2.5 left-0 h-1.5 w-1.5 rounded-full bg-violet-400"
            />
            {renderInlineFormatting(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(index);
      return;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      listItems.push(trimmed.replace(/^[-*]\s+/, ''));
      return;
    }

    flushList(index);

    if (/^#{1,4}\s+/.test(trimmed)) {
      const heading = trimmed.replace(/^#{1,4}\s+/, '');
      blocks.push(
        <h4 key={`h-${index}`} className="pt-2 font-display text-sm font-semibold text-violet-200">
          {renderInlineFormatting(heading)}
        </h4>
      );
      return;
    }

    if (trimmed === '---' || trimmed === '***') {
      blocks.push(<hr key={`hr-${index}`} className="border-violet-500/15" />);
      return;
    }

    blocks.push(
      <p key={`p-${index}`} className="text-sm leading-relaxed text-slate-300">
        {renderInlineFormatting(trimmed)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="space-y-2.5">{blocks}</div>;
}

function AssetPlatformIcon({ asset }: { asset: PosReleaseAsset }) {
  const lower = asset.name.toLowerCase();
  if (lower.endsWith('.apk')) {
    return <Smartphone className="h-5 w-5" aria-hidden="true" />;
  }
  if (lower.endsWith('.exe') || lower.endsWith('.msi') || lower.endsWith('.dmg')) {
    return <Monitor className="h-5 w-5" aria-hidden="true" />;
  }
  return <Package className="h-5 w-5" aria-hidden="true" />;
}

function getEditionSubtitle(asset: PosReleaseAsset): string {
  const lower = asset.name.toLowerCase();
  if (lower.includes('pos-desktop')) {
    return 'Full cashier checkout, offline queue resilience, barcode scanning, and thermal receipt printing.';
  }
  if (lower.includes('pos-manager')) {
    return 'Back-office inventory control, stock transfers, branch pricing, and shift settlement console.';
  }
  if (lower.includes('pos-owner')) {
    return 'Mobile companion for real-time store telemetry, daily net sales summaries, and alerts.';
  }
  return 'Official Synoracle POS distribution package published in POS-Releases.';
}

export function DownloadPage({ onNavigate }: DownloadPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('download-hero', heroRef);

  const [payload, setPayload] = useState<PosReleasesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showFeaturedNotes, setShowFeaturedNotes] = useState(false);
  const [showVerificationFiles, setShowVerificationFiles] = useState(false);
  const [openReleaseId, setOpenReleaseId] = useState<number | null>(null);

  const loadReleases = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg(null);

    try {
      const data = await fetchPosReleases({ forceRefresh });
      setPayload(data);
      setOpenReleaseId((prev) => {
        if (prev !== null) return prev;
        return data.previousReleases[0]?.id ?? null;
      });
    } catch (err) {
      if (err instanceof PosReleaseFetchError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(
          'Unable to connect to GitHub Releases right now. Check your network connection or open the repository directly.'
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadReleases(false);
  }, [loadReleases]);

  const recommended: PosRelease | null = payload?.recommendedRelease ?? null;
  const primaryAsset = recommended?.primaryAsset ?? null;
  const installerAssets = recommended?.installerAssets ?? [];
  const verificationAssets = recommended?.verificationAssets ?? [];
  const previousReleases = payload?.previousReleases ?? [];

  return (
    <div className="relative overflow-x-clip">
      {/* Top Hero & Featured Official Release */}
      <section
        ref={heroRef}
        className="relative border-b border-violet-500/15 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-medium text-violet-300">Official POS Distribution</p>
              <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3.1rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
                Download{' '}
                <span className="syn-gradient-text">Synoracle POS</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                Retrieve verified installers directly from our public release channel for desktop
                registers, branch manager workstations, and owner mobile companions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void loadReleases(true)}
                disabled={loading || refreshing}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-violet-500/30 bg-[#0B0719]/85 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-violet-400/60 hover:text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-violet-300 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{refreshing ? 'Checking Releases…' : 'Refresh Releases'}</span>
              </button>

              <a
                href={POS_RELEASES_HTML_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-violet-500/25 bg-[#0A0718]/85 px-4 py-2 text-xs font-semibold text-violet-200 transition-colors hover:border-violet-400/55 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <span>View All Releases</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </RevealBlock>

          {/* Non-blocking warning if refresh failed while cached/previous payload exists */}
          {errorMsg && payload && (
            <div
              role="status"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-950/30 px-4 py-3 text-xs text-amber-200"
            >
              <span>{errorMsg} Showing previously loaded release metadata.</span>
              <a
                href={POS_RELEASES_HTML_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline underline-offset-4 hover:text-violet-200"
              >
                Open GitHub Releases
              </a>
            </div>
          )}

          {/* Loading State */}
          {loading && !payload && (
            <div className="syn-glass-featured mt-10 rounded-3xl p-6 sm:p-8 lg:p-10">
              <div className="flex items-center gap-3 text-sm font-medium text-violet-200">
                <RefreshCw className="h-4 w-4 animate-spin text-cyan-300" aria-hidden="true" />
                <span>Connecting to ayanisrar12/POS-Releases…</span>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <div className="h-24 rounded-2xl border border-violet-500/15 bg-[#0D0920]/70" />
                <div className="h-24 rounded-2xl border border-violet-500/15 bg-[#0D0920]/70" />
                <div className="h-24 rounded-2xl border border-violet-500/15 bg-[#0D0920]/70" />
              </div>
            </div>
          )}

          {/* Error State (no cached data) */}
          {!loading && errorMsg && !payload && (
            <RevealBlock className="syn-glass mt-10 rounded-3xl p-6 sm:p-8 lg:p-10">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-400/35 bg-rose-500/15 text-rose-200">
                    <AlertCircle className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Could not load POS release feed
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-300">
                      {errorMsg}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => void loadReleases(true)}
                    className="syn-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                  <a
                    href={POS_RELEASES_HTML_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-[#0B0719]/85 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-violet-400/60 hover:text-white"
                  >
                    <span>GitHub Releases</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </RevealBlock>
          )}

          {/* Empty Published Release State */}
          {!loading && !errorMsg && payload && !recommended && (
            <RevealBlock className="syn-glass mt-10 rounded-3xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-white">
                No published POS releases available yet
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                No public non-draft releases were found in{' '}
                <span className="font-mono-tabular text-violet-200">{payload.repoFullName}</span>.
                Check the repository releases page for upcoming builds.
              </p>
              <div className="mt-5">
                <a
                  href={POS_RELEASES_HTML_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="syn-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <span>Inspect Releases on GitHub</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </RevealBlock>
          )}

          {/* Featured Premium Release Card */}
          {recommended && (
            <RevealBlock delay={0.05} className="mt-10">
              <div className="syn-glass-featured relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.28)_0%,transparent_70%)]"
                />

                <div className="relative flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    {/* Metadata line — clean editorial text + middots, zero pill-badge clutter */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-violet-300">
                      <span className="inline-flex items-center gap-1.5 text-cyan-300">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {payload?.isRecommendedPrerelease
                            ? 'Latest Pre-release Build'
                            : 'Latest Stable Release'}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-violet-500/60">
                        ·
                      </span>
                      <span className="font-mono-tabular text-white">{recommended.tagName}</span>
                      <span aria-hidden="true" className="text-violet-500/60">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
                        <span>{recommended.formattedDate}</span>
                      </span>
                      {primaryAsset?.platform && (
                        <>
                          <span aria-hidden="true" className="text-violet-500/60">
                            ·
                          </span>
                          <span className="text-slate-300">{primaryAsset.platform}</span>
                        </>
                      )}
                    </div>

                    <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      Synoracle POS{' '}
                      <span className="font-mono-tabular text-violet-300">
                        {recommended.tagName}
                      </span>
                    </h2>

                    <p className="mt-1.5 text-xs font-medium text-slate-400">
                      Release build: <span className="text-slate-200">{recommended.name}</span>
                      {' · '}
                      Source:{' '}
                      <a
                        href={POS_REPO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-violet-300 underline decoration-violet-400/40 underline-offset-4 hover:text-white"
                      >
                        {payload?.repoFullName ?? 'ayanisrar12/POS-Releases'}
                      </a>
                    </p>

                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                      {primaryAsset
                        ? `Ready to deploy across retail registers and companion devices. Primary desktop terminal installer (${primaryAsset.name}) is verified and hosted directly via GitHub Releases.`
                        : 'This published release tag currently contains no attached installer binaries. Open the release tag on GitHub to inspect source artifacts.'}
                    </p>

                    {/* Primary CTA Row */}
                    <div className="mt-7 flex flex-wrap items-center gap-3.5">
                      {primaryAsset ? (
                        <a
                          href={primaryAsset.browserDownloadUrl}
                          rel="noopener noreferrer"
                          className="syn-btn-primary inline-flex min-h-[48px] max-w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                        >
                          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            Download {primaryAsset.editionName} ({recommended.tagName})
                          </span>
                        </a>
                      ) : (
                        <a
                          href={recommended.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="syn-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-semibold text-white"
                        >
                          <span>View Release on GitHub</span>
                          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => setShowFeaturedNotes((prev) => !prev)}
                        aria-expanded={showFeaturedNotes}
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-violet-500/35 bg-[#0B0719]/90 px-5 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-violet-400/65 hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      >
                        <span>Release Notes</span>
                        <ChevronDown
                          className={`h-4 w-4 text-violet-300 transition-transform duration-200 ${
                            showFeaturedNotes ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {previousReleases.length > 0 && (
                        <button
                          type="button"
                          onClick={() => scrollTo('#previous-releases', { offset: -88 })}
                          className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-medium text-violet-300 underline decoration-violet-400/40 underline-offset-4 transition-colors hover:text-white cursor-pointer"
                        >
                          <span>Previous Versions ({previousReleases.length})</span>
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right Telemetry Specification Block */}
                  <div className="w-full shrink-0 rounded-2xl border border-violet-500/25 bg-[#070514]/90 p-5 lg:w-80">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Primary Package</span>
                      <span className="font-mono-tabular text-cyan-300">
                        {recommended.tagName}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2.5 border-t border-violet-500/15 pt-3 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-slate-400 shrink-0">File</span>
                        <span className="font-mono-tabular text-right text-slate-200 break-all">
                          {primaryAsset?.name ?? 'No asset attached'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-400">Size</span>
                        <span className="font-mono-tabular text-white">
                          {primaryAsset?.formattedSize ?? '—'}
                        </span>
                      </div>
                      {primaryAsset?.platform && (
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-slate-400">Platform</span>
                          <span className="text-slate-200">{primaryAsset.platform}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-400">Installers</span>
                        <span className="font-mono-tabular text-slate-200">
                          {installerAssets.length} packages
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-violet-500/15 pt-3">
                      <a
                        href={recommended.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-white"
                      >
                        <span>Inspect {recommended.tagName} on GitHub</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Collapsible Featured Release Notes */}
                <AnimatePresence initial={false}>
                  {showFeaturedNotes && (
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="mt-6 rounded-2xl border border-violet-500/20 bg-[#070514]/90 p-5 sm:p-6">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-violet-500/15 pb-3">
                          <h3 className="font-display text-sm font-semibold text-white">
                            Changelog &amp; Release Notes ({recommended.tagName})
                          </h3>
                          <a
                            href={recommended.htmlUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-white"
                          >
                            <span>Open GitHub Tag</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                        <ReleaseNotesContent body={recommended.body} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </RevealBlock>
          )}
        </div>
      </section>

      {/* All Platform / Edition Installers for the Recommended Release */}
      {recommended && (
        <section className="border-b border-violet-500/15 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-violet-300">
                  Available Packages · {recommended.tagName}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  Installers for every terminal &amp; role
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
                Every binary link below points directly to the official asset hosted on GitHub
                Releases.
              </p>
            </RevealBlock>

            {installerAssets.length === 0 ? (
              <div className="syn-glass mt-8 rounded-2xl p-6 text-sm text-slate-300">
                No downloadable installer files were attached to {recommended.tagName}. Check
                previous releases below or view the repository on GitHub.
              </div>
            ) : (
              <ScrollStaggerGroup className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {installerAssets.map((asset) => {
                  const isPrimary = primaryAsset?.id === asset.id;
                  return (
                    <ScrollStaggerItem key={asset.id} className="h-full">
                      <TiltCard3D maxTilt={3.5} className="rounded-2xl">
                        <article
                          className={`flex h-full flex-col justify-between rounded-2xl p-6 transition-colors hover:border-violet-400/45 ${
                            isPrimary ? 'syn-glass-featured' : 'syn-glass'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/35 bg-violet-500/15 text-violet-200">
                                <AssetPlatformIcon asset={asset} />
                              </div>

                              <span className="font-mono-tabular text-xs font-medium text-cyan-300 shrink-0">
                                {asset.formattedSize}
                              </span>
                            </div>

                            <h3 className="mt-4 font-display text-lg font-bold text-white sm:text-xl">
                              {asset.editionName}
                            </h3>

                            {asset.platform && (
                              <p className="mt-1 text-xs font-semibold text-violet-300">
                                {asset.platform}
                              </p>
                            )}

                            <p className="mt-3 text-sm leading-relaxed text-slate-300">
                              {getEditionSubtitle(asset)}
                            </p>

                            <div className="mt-4 rounded-xl border border-violet-500/15 bg-[#070514]/85 px-3.5 py-2.5 text-xs">
                              <div className="flex items-start gap-2 text-slate-300">
                                <HardDrive
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400"
                                  aria-hidden="true"
                                />
                                <span className="font-mono-tabular break-all">{asset.name}</span>
                              </div>
                              {asset.sha256Digest && (
                                <p className="mt-1.5 font-mono-tabular text-[11px] text-slate-500 break-all">
                                  {asset.sha256Digest}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-6 border-t border-violet-500/15 pt-4">
                            <a
                              href={asset.browserDownloadUrl}
                              rel="noopener noreferrer"
                              className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${
                                isPrimary
                                  ? 'syn-btn-primary text-white'
                                  : 'border border-violet-500/35 bg-[#0D0920] text-white hover:border-violet-400/65 hover:bg-violet-500/15'
                              }`}
                            >
                              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>Download Package</span>
                            </a>
                          </div>
                        </article>
                      </TiltCard3D>
                    </ScrollStaggerItem>
                  );
                })}
              </ScrollStaggerGroup>
            )}

            {/* Verification Signatures & Auto-Updater Manifests */}
            {verificationAssets.length > 0 && (
              <RevealBlock delay={0.08} className="mt-8">
                <div className="rounded-2xl border border-violet-500/20 bg-[#080614]/90">
                  <button
                    type="button"
                    onClick={() => setShowVerificationFiles((prev) => !prev)}
                    aria-expanded={showVerificationFiles}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ShieldCheck
                        className="h-5 w-5 shrink-0 text-cyan-300"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <span className="block font-display text-sm font-semibold text-white">
                          Verification Signatures &amp; Updater Manifests ({verificationAssets.length})
                        </span>
                        <span className="block text-xs text-slate-400">
                          Cryptographic .sig signatures and desktop updater manifests attached to{' '}
                          {recommended.tagName}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-violet-300 transition-transform duration-200 ${
                        showVerificationFiles ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {showVerificationFiles && (
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden border-t border-violet-500/15"
                      >
                        <div className="divide-y divide-violet-500/10 px-5 py-2">
                          {verificationAssets.map((file) => (
                            <div
                              key={file.id}
                              className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs font-medium text-white">
                                  <FileCheck2
                                    className="h-4 w-4 shrink-0 text-violet-300"
                                    aria-hidden="true"
                                  />
                                  <span className="font-mono-tabular break-all">{file.name}</span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                  {file.editionName} · {file.formattedSize}
                                </p>
                              </div>
                              <a
                                href={file.browserDownloadUrl}
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-violet-500/25 bg-[#0D0920] px-3.5 py-1.5 text-xs font-semibold text-violet-200 hover:border-violet-400/55 hover:text-white shrink-0"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Download</span>
                              </a>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </RevealBlock>
            )}
          </div>
        </section>
      )}

      {/* Previous Releases Archive */}
      {previousReleases.length > 0 && (
        <section id="previous-releases" className="py-16 lg:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-300">
                  <History className="h-4 w-4" aria-hidden="true" />
                  <span>Release History</span>
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  Previous versions
                </h2>
              </div>
              <a
                href={POS_RELEASES_HTML_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-violet-300 underline decoration-violet-400/40 underline-offset-4 hover:text-white"
              >
                <span>View Full GitHub Release Archive</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </RevealBlock>

            <RevealBlock delay={0.06}>
              <div className="mt-8 divide-y divide-violet-500/15 rounded-2xl border border-violet-500/20 bg-[#0A071A]/90">
                {previousReleases.map((rel) => {
                  const isOpen = openReleaseId === rel.id;
                  return (
                    <div key={rel.id} className="px-5 py-4 sm:px-6 sm:py-5">
                      <button
                        type="button"
                        onClick={() => setOpenReleaseId(isOpen ? null : rel.id)}
                        aria-expanded={isOpen}
                        className="flex min-h-[44px] w-full items-center justify-between gap-4 rounded-md text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-violet-300">
                            <span className="font-mono-tabular font-semibold text-white">
                              {rel.tagName}
                            </span>
                            <span aria-hidden="true" className="text-violet-500/60">
                              ·
                            </span>
                            <span className="text-slate-400">{rel.formattedDate}</span>
                            <span aria-hidden="true" className="text-violet-500/60">
                              ·
                            </span>
                            <span className="text-slate-400">
                              {rel.installerAssets.length}{' '}
                              {rel.installerAssets.length === 1 ? 'installer' : 'installers'}
                            </span>
                            {rel.prerelease && (
                              <>
                                <span aria-hidden="true" className="text-violet-500/60">
                                  ·
                                </span>
                                <span className="text-amber-300">Pre-release</span>
                              </>
                            )}
                          </div>
                          <div className="mt-1 font-display text-base font-semibold text-white sm:text-lg">
                            {rel.name}
                          </div>
                        </div>

                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-violet-300 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 space-y-4 border-t border-violet-500/15 pt-4">
                              {rel.body && (
                                <div className="rounded-xl border border-violet-500/15 bg-[#070514]/80 p-4">
                                  <ReleaseNotesContent body={rel.body} />
                                </div>
                              )}

                              {rel.installerAssets.length > 0 ? (
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                  {rel.installerAssets.map((asset) => (
                                    <a
                                      key={asset.id}
                                      href={asset.browserDownloadUrl}
                                      rel="noopener noreferrer"
                                      className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-violet-500/20 bg-[#0D0920]/85 px-4 py-3 text-left transition-colors hover:border-violet-400/55"
                                    >
                                      <div className="min-w-0">
                                        <span className="block truncate text-xs font-semibold text-white">
                                          {asset.editionName}
                                        </span>
                                        <span className="mt-0.5 block truncate font-mono-tabular text-[11px] text-slate-400">
                                          {asset.platform ? `${asset.platform} · ` : ''}
                                          {asset.formattedSize}
                                        </span>
                                      </div>
                                      <Download
                                        className="h-4 w-4 shrink-0 text-violet-300"
                                        aria-hidden="true"
                                      />
                                    </a>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs text-slate-400">
                                  No installer files attached to this release tag.
                                </p>
                              )}

                              <div>
                                <a
                                  href={rel.htmlUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-white"
                                >
                                  <span>Open {rel.tagName} release notes on GitHub</span>
                                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </RevealBlock>
          </div>
        </section>
      )}

      {/* Bottom Onboarding / Support CTA */}
      <section className="pb-16 lg:pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="syn-glass flex flex-col items-start justify-between gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-7">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Deploying Synoracle POS across multiple retail branches?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Connect your terminals to an active Synoracle cloud subscription or book guided
                  rollout support.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href="/solutions"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/solutions');
                  }}
                  className="inline-flex min-h-[42px] items-center rounded-xl border border-violet-500/30 bg-[#0D0920] px-4 py-2 text-xs font-semibold text-white hover:border-violet-400/60 whitespace-nowrap"
                >
                  Explore POS Suite
                </a>
                <MagneticButton
                  variant="primary"
                  href="/contact"
                  onNavigate={(path) => onNavigate(path as AppRoute)}
                  className="min-h-[42px] px-4 py-2 text-xs"
                >
                  <span>Contact Sales</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </MagneticButton>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}
