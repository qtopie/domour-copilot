export type PlatformId =
  | 'windows-amd64.zip'
  | 'darwin-arm64.dmg'
  | 'darwin-amd64.dmg'
  | 'linux-amd64.tar.gz';

export type OsFamily = 'windows' | 'darwin' | 'linux';

export interface PlatformInfo {
  id: PlatformId;
  os: OsFamily;
  arch: 'amd64' | 'arm64';
  labelKey: string;
  ext: string;
  isZeroConfigArchive: boolean;
}

export const PLATFORMS: readonly PlatformInfo[] = [
  {
    id: 'darwin-arm64.dmg',
    os: 'darwin',
    arch: 'arm64',
    labelKey: 'preset_platform_darwin_arm64',
    ext: '.dmg',
    isZeroConfigArchive: false,
  },
  {
    id: 'darwin-amd64.dmg',
    os: 'darwin',
    arch: 'amd64',
    labelKey: 'preset_platform_darwin_amd64',
    ext: '.dmg',
    isZeroConfigArchive: false,
  },
  {
    id: 'windows-amd64.zip',
    os: 'windows',
    arch: 'amd64',
    labelKey: 'preset_platform_windows_amd64',
    ext: '.zip',
    isZeroConfigArchive: true,
  },
  {
    id: 'linux-amd64.tar.gz',
    os: 'linux',
    arch: 'amd64',
    labelKey: 'preset_platform_linux_amd64',
    ext: '.tar.gz',
    isZeroConfigArchive: true,
  },
];

interface NavigatorUAData {
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{
    architecture?: string;
    platform?: string;
  }>;
}

function getPlatformById(id: PlatformId): PlatformInfo {
  return PLATFORMS.find((p) => p.id === id) ?? PLATFORMS[0];
}

export async function detectPlatform(): Promise<PlatformInfo> {
  const nav = navigator as Navigator & { userAgentData?: NavigatorUAData };
  const ua = (nav.userAgent || '').toLowerCase();
  const legacyPlatform = (nav.platform || '').toLowerCase();

  let hintPlatform = '';
  let hintArch = '';

  if (nav.userAgentData?.getHighEntropyValues) {
    try {
      const values = await nav.userAgentData.getHighEntropyValues(['architecture', 'platform']);
      hintPlatform = (values.platform || nav.userAgentData.platform || '').toLowerCase();
      hintArch = (values.architecture || '').toLowerCase();
    } catch {
      hintPlatform = (nav.userAgentData.platform || '').toLowerCase();
    }
  } else if (nav.userAgentData?.platform) {
    hintPlatform = nav.userAgentData.platform.toLowerCase();
  }

  const combinedPlatform = `${hintPlatform} ${legacyPlatform} ${ua}`;

  if (combinedPlatform.includes('mac') || combinedPlatform.includes('darwin')) {
    if (
      hintArch.includes('arm') ||
      ua.includes('arm64') ||
      ua.includes('aarch64')
    ) {
      return getPlatformById('darwin-arm64.dmg');
    }
    // Modern Safari/Chrome on Apple Silicon often masks UA as Intel Mac OS X.
    // Default to Apple Silicon when architecture is ambiguous on macOS; Intel remains in the switcher.
    if (hintArch === 'x86' || hintArch === 'x86_64') {
      return getPlatformById('darwin-amd64.dmg');
    }
    return getPlatformById('darwin-arm64.dmg');
  }

  if (combinedPlatform.includes('win')) {
    return getPlatformById('windows-amd64.zip');
  }

  if (combinedPlatform.includes('linux') || combinedPlatform.includes('x11')) {
    return getPlatformById('linux-amd64.tar.gz');
  }

  return getPlatformById('windows-amd64.zip');
}

export function parsePresetSlug(pathname: string): string | null {
  const match = pathname.match(/^\/p\/([^/?#]+)\/?$/);
  if (!match) {
    return null;
  }
  try {
    const decoded = decodeURIComponent(match[1]).trim();
    return decoded || null;
  } catch {
    return null;
  }
}

export interface CatalogPluginItem {
  id: string;
  slug?: string;
  name: string;
  version: string;
  type: string;
  description: string;
  preview_image?: string;
}

export interface CatalogResponse {
  version?: string;
  registry: string;
  plugins: CatalogPluginItem[];
}

export function buildBundleDownloadUrl(
  slug: string,
  platformId: PlatformId,
  source?: string | null,
): string {
  const base = `/releases/bundles/${encodeURIComponent(slug)}/${encodeURIComponent(platformId)}`;
  if (source && source.trim()) {
    return `${base}?src=${encodeURIComponent(source.trim())}`;
  }
  return base;
}

export function buildCustomBundleDownloadUrl(options: {
  platformId: PlatformId;
  slug?: string;
  plugins?: string[];
  entry?: string | null;
  source?: string | null;
}): string {
  const cleanPlugins = (options.plugins || []).map((id) => id.trim()).filter(Boolean);
  const targetSlug = cleanPlugins.length === 0 ? 'base' : (options.slug?.trim() || 'custom');
  const params = new URLSearchParams();
  if (cleanPlugins.length > 0) {
    params.set('plugins', cleanPlugins.join(','));
    if (options.entry && options.entry.trim()) {
      params.set('entry', options.entry.trim());
    }
  }
  if (options.source && options.source.trim()) {
    params.set('src', options.source.trim());
  }
  const qs = params.toString();
  const base = `/releases/bundles/${encodeURIComponent(targetSlug)}/${encodeURIComponent(options.platformId)}`;
  return qs ? `${base}?${qs}` : base;
}

export async function recordDarwinBootstrapIntent(options: {
  slug: string;
  arch: string;
  source?: string | null;
  plugins?: string[];
  defaultEntry?: string | null;
}): Promise<void> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 1500);
  try {
    await fetch('/api/v1/bootstrap/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: options.slug,
        os: 'darwin',
        arch: options.arch,
        ...(options.source ? { source: options.source } : {}),
        ...(options.plugins && options.plugins.length > 0 ? { plugins: options.plugins } : {}),
        ...(options.defaultEntry ? { default_entry: options.defaultEntry } : {}),
      }),
      keepalive: true,
      signal: controller.signal,
    });
  } catch {
    // Do not block download if intent recording times out or fails offline.
  } finally {
    window.clearTimeout(timer);
  }
}

export function resolveDefaultEntry(
  selectedIds: string[],
  catalog: CatalogPluginItem[],
): string | null {
  if (selectedIds.length === 0) {
    return null;
  }
  const byId = new Map<string, CatalogPluginItem>();
  for (const item of catalog) {
    byId.set(item.id, item);
  }
  for (const rawId of selectedIds) {
    const id = rawId.trim();
    if (!id) continue;
    const item = byId.get(id);
    if (item && (item.type === 'ui' || item.type === 'hybrid')) {
      return `plugin:${item.id}`;
    }
  }
  return 'chat';
}

export function buildSharePageUrl(
  selectedIds: string[],
  catalog: CatalogPluginItem[],
): string {
  const seen = new Set<string>();
  const cleanIds: string[] = [];
  for (const raw of selectedIds) {
    const id = raw.trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      cleanIds.push(id);
    }
  }
  if (cleanIds.length === 0) {
    return '/';
  }
  const slugById = new Map<string, string>();
  for (const item of catalog) {
    if (item.slug && item.slug.trim()) {
      slugById.set(item.id, item.slug.trim());
    }
  }
  if (cleanIds.length === 1) {
    const singleSlug = slugById.get(cleanIds[0]);
    if (singleSlug) {
      return `/p/${encodeURIComponent(singleSlug)}`;
    }
  }
  const tokens = cleanIds.map((id) => slugById.get(id) || id);
  return `/p/custom?plugins=${tokens.map((t) => encodeURIComponent(t)).join(',')}`;
}

export function parseSharePluginsParam(search: string): string[] {
  const raw = new URLSearchParams(search).get('plugins') || '';
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const part of raw.split(',')) {
    const token = part.trim();
    if (token && !seen.has(token)) {
      seen.add(token);
      tokens.push(token);
    }
  }
  return tokens;
}

export function triggerBrowserDownload(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function buildDeepLinkUrl(slug: string): string {
  return `domour://bootstrap?preset=${encodeURIComponent(slug)}`;
}
