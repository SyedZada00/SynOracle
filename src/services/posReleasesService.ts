export interface PosReleaseAsset {
  id: number;
  name: string;
  sizeBytes: number;
  formattedSize: string;
  contentType: string;
  downloadCount: number;
  browserDownloadUrl: string;
  platform: string | null;
  editionName: string;
  kind: 'installer' | 'signature' | 'manifest' | 'other';
  sha256Digest: string | null;
}

export interface PosRelease {
  id: number;
  tagName: string;
  version: string;
  name: string;
  publishedAt: string | null;
  formattedDate: string;
  htmlUrl: string;
  body: string | null;
  prerelease: boolean;
  primaryAsset: PosReleaseAsset | null;
  installerAssets: PosReleaseAsset[];
  verificationAssets: PosReleaseAsset[];
}

export interface PosReleasesPayload {
  repoFullName: string;
  repoUrl: string;
  allReleasesUrl: string;
  recommendedRelease: PosRelease | null;
  isRecommendedPrerelease: boolean;
  previousReleases: PosRelease[];
  totalPublishedCount: number;
  fetchedAt: number;
  fromCache: boolean;
}

const GITHUB_OWNER = 'ayanisrar12';
const GITHUB_REPO = 'POS-Releases';
export const POS_REPO_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;
export const POS_RELEASES_HTML_URL = `${POS_REPO_URL}/releases`;
const POS_RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=15`;

const CACHE_KEY = 'synoracle_pos_releases_v1';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

let memoryCache: PosReleasesPayload | null = null;
let inFlightRequest: Promise<PosReleasesPayload> | null = null;

interface GitHubApiAsset {
  id: number;
  name: string;
  size: number;
  content_type?: string;
  download_count?: number;
  browser_download_url: string;
  digest?: string | null;
}

interface GitHubApiRelease {
  id: number;
  tag_name: string;
  name: string | null;
  published_at: string | null;
  created_at: string | null;
  html_url: string;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  assets?: GitHubApiAsset[];
}

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export function formatReleaseDate(isoDate: string | null): string {
  if (!isoDate) return 'Date unavailable';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Date unavailable';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function classifyAsset(raw: GitHubApiAsset): PosReleaseAsset {
  const lower = raw.name.toLowerCase();

  let kind: PosReleaseAsset['kind'] = 'other';
  if (lower.endsWith('.sig') || lower.endsWith('.asc') || lower.includes('sha256')) {
    kind = 'signature';
  } else if (lower.endsWith('.json')) {
    kind = 'manifest';
  } else if (
    lower.endsWith('.exe') ||
    lower.endsWith('.msi') ||
    lower.endsWith('.apk') ||
    lower.endsWith('.dmg') ||
    lower.endsWith('.pkg') ||
    lower.endsWith('.appimage') ||
    lower.endsWith('.deb') ||
    lower.endsWith('.rpm') ||
    lower.endsWith('.zip')
  ) {
    kind = 'installer';
  }

  let platform: string | null = null;
  if (lower.endsWith('.exe') || lower.endsWith('.msi')) {
    platform = lower.includes('x64') || lower.includes('x86_64') ? 'Windows (x64)' : 'Windows';
  } else if (lower.endsWith('.apk')) {
    platform = 'Android (.apk)';
  } else if (lower.endsWith('.dmg') || lower.endsWith('.pkg')) {
    platform = lower.includes('arm64') || lower.includes('aarch64') ? 'macOS (Apple Silicon)' : 'macOS';
  } else if (lower.endsWith('.appimage') || lower.endsWith('.deb') || lower.endsWith('.rpm')) {
    platform = 'Linux';
  }

  let editionName = raw.name;
  if (lower.includes('pos-desktop')) {
    editionName = 'POS Desktop Terminal';
  } else if (lower.includes('pos-manager')) {
    editionName = 'POS Store Manager';
  } else if (lower.includes('pos-owner')) {
    editionName = 'POS Owner Companion';
  } else if (lower.endsWith('.sig')) {
    editionName = raw.name.replace(/\.sig$/i, '') + ' Signature';
  } else if (lower.endsWith('.json')) {
    editionName = 'Auto-Updater Manifest';
  }

  return {
    id: raw.id,
    name: raw.name,
    sizeBytes: raw.size,
    formattedSize: formatByteSize(raw.size),
    contentType: raw.content_type || 'application/octet-stream',
    downloadCount: raw.download_count ?? 0,
    browserDownloadUrl: raw.browser_download_url,
    platform,
    editionName,
    kind,
    sha256Digest: raw.digest ?? null,
  };
}

function normalizeRelease(raw: GitHubApiRelease): PosRelease {
  const assets = (raw.assets ?? []).map(classifyAsset);
  const installerAssets = assets.filter((a) => a.kind === 'installer' || a.kind === 'other');
  const verificationAssets = assets.filter((a) => a.kind === 'signature' || a.kind === 'manifest');

  // Prefer Desktop Windows installer as default primary action, then any installer asset
  const primaryAsset =
    installerAssets.find((a) => a.name.toLowerCase().includes('pos-desktop')) ??
    installerAssets[0] ??
    null;

  const isoDate = raw.published_at || raw.created_at;
  const cleanedVersion = raw.tag_name.replace(/^v/i, '');

  return {
    id: raw.id,
    tagName: raw.tag_name,
    version: cleanedVersion,
    name: raw.name?.trim() || `Synoracle POS ${raw.tag_name}`,
    publishedAt: isoDate,
    formattedDate: formatReleaseDate(isoDate),
    htmlUrl: raw.html_url,
    body: raw.body?.trim() ? raw.body.trim() : null,
    prerelease: raw.prerelease,
    primaryAsset,
    installerAssets,
    verificationAssets,
  };
}

function readCachedPayload(): PosReleasesPayload | null {
  const now = Date.now();
  if (memoryCache && now - memoryCache.fetchedAt < CACHE_TTL_MS) {
    return { ...memoryCache, fromCache: true };
  }
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PosReleasesPayload;
    if (parsed && typeof parsed.fetchedAt === 'number' && now - parsed.fetchedAt < CACHE_TTL_MS) {
      memoryCache = parsed;
      return { ...parsed, fromCache: true };
    }
  } catch {
    // Ignore storage access restrictions
  }
  return null;
}

function writeCachedPayload(payload: PosReleasesPayload): void {
  memoryCache = payload;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export class PosReleaseFetchError extends Error {
  readonly status?: number;
  readonly isRateLimited: boolean;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'PosReleaseFetchError';
    this.status = status;
    this.isRateLimited = status === 403 || status === 429;
  }
}

export async function fetchPosReleases(options?: {
  forceRefresh?: boolean;
}): Promise<PosReleasesPayload> {
  const forceRefresh = options?.forceRefresh ?? false;

  if (!forceRefresh) {
    const cached = readCachedPayload();
    if (cached) return cached;
  }

  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = (async () => {
    const response = await fetch(POS_RELEASES_API_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new PosReleaseFetchError(
          'GitHub API rate limit temporarily reached. You can view and download builds directly on GitHub Releases.',
          response.status
        );
      }
      if (response.status === 404) {
        throw new PosReleaseFetchError(
          'The POS-Releases repository is currently unavailable or private.',
          response.status
        );
      }
      throw new PosReleaseFetchError(
        `Unable to retrieve release metadata (HTTP ${response.status}).`,
        response.status
      );
    }

    const rawList = (await response.json()) as GitHubApiRelease[];
    const published = rawList
      .filter((r) => !r.draft)
      .map(normalizeRelease);

    const latestStable = published.find((r) => !r.prerelease) ?? null;
    const recommendedRelease = latestStable ?? published[0] ?? null;
    const isRecommendedPrerelease = Boolean(recommendedRelease && recommendedRelease.prerelease);
    const previousReleases = recommendedRelease
      ? published.filter((r) => r.id !== recommendedRelease.id)
      : [];

    const payload: PosReleasesPayload = {
      repoFullName: `${GITHUB_OWNER}/${GITHUB_REPO}`,
      repoUrl: POS_REPO_URL,
      allReleasesUrl: POS_RELEASES_HTML_URL,
      recommendedRelease,
      isRecommendedPrerelease,
      previousReleases,
      totalPublishedCount: published.length,
      fetchedAt: Date.now(),
      fromCache: false,
    };

    writeCachedPayload(payload);
    return payload;
  })();

  try {
    return await inFlightRequest;
  } finally {
    inFlightRequest = null;
  }
}
