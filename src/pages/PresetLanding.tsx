import React, { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Body1,
  Button,
  Caption1,
  Card,
  Divider,
  makeStyles,
  shorthands,
  Spinner,
  Title1,
  Title3,
  tokens,
  Tooltip,
} from '@fluentui/react-components';
import {
  Apple,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Laptop,
  Monitor,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from '../components/BrandLogo';
import { DomourAccountMenu } from '../components/DomourAccountMenu';
import { useDomourSession } from '../hooks/useDomourSession';
import { PluginPickerGrid } from '../components/PluginPickerGrid';
import {
  buildBundleDownloadUrl,
  buildCustomBundleDownloadUrl,
  buildDeepLinkUrl,
  buildSharePageUrl,
  detectPlatform,
  parseSharePluginsParam,
  PLATFORMS,
  recordDarwinBootstrapIntent,
  resolveDefaultEntry,
  triggerBrowserDownload,
  type CatalogPluginItem,
  type CatalogResponse,
  type OsFamily,
  type PlatformInfo,
} from '../utils/platform';

interface PresetPluginItem {
  id: string;
  min_version?: string;
  auto_enable?: boolean;
}

interface PresetBootstrapPayload {
  version: number;
  preset_id: string;
  slug: string;
  display_name: string;
  plugins: PresetPluginItem[];
  ui?: {
    default_entry?: string;
    simple_mode?: boolean;
    fullscreen?: boolean;
  };
  registry?: string;
}

interface PresetApiResponse {
  slug: string;
  title: string;
  summary: string;
  preview_image?: string;
  bootstrap: PresetBootstrapPayload;
}

interface PresetLandingProps {
  slug: string;
}

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: tokens.colorNeutralBackground2,
    color: tokens.colorNeutralForeground1,
    fontFamily: tokens.fontFamilyBase,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 20px',
    borderBottom: '1px solid #e6ebf2',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    '@media (min-width: 768px)': {
      padding: '16px 40px',
    },
  },
  logoLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    fontWeight: tokens.fontWeightBold,
    fontSize: '18px',
    color: tokens.colorNeutralForeground1,
    textDecoration: 'none',
    ':hover': {
      color: tokens.colorBrandForeground1,
    },
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 16px 56px',
    '@media (min-width: 768px)': {
      padding: '48px 24px 72px',
    },
  },
  card: {
    width: '100%',
    maxWidth: '640px',
    ...shorthands.padding('28px', '22px'),
    ...shorthands.borderRadius(tokens.borderRadiusXLarge),
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow16,
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    '@media (min-width: 768px)': {
      ...shorthands.padding('40px', '38px'),
    },
  },
  topMeta: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '8px',
  },
  heroBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  presetTitle: {
    fontSize: '28px',
    lineHeight: '1.25',
    '@media (min-width: 768px)': {
      fontSize: '34px',
    },
  },
  summaryText: {
    color: tokens.colorNeutralForeground2,
    fontSize: '16px',
    lineHeight: '1.6',
  },
  pillRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '4px',
  },
  previewImage: {
    width: '100%',
    maxHeight: '300px',
    objectFit: 'cover',
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  ctaSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  primaryButton: {
    width: '100%',
    minHeight: '48px',
    height: 'auto',
    padding: '11px 16px',
    whiteSpace: 'normal',
    textAlign: 'center',
    lineHeight: '1.35',
    fontSize: '15px',
    fontWeight: tokens.fontWeightSemibold,
    ...shorthands.borderRadius('8px'),
  },
  secondaryRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '8px',
  },
  platformList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    ...shorthands.padding('12px'),
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  platformItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '8px',
    ...shorthands.padding('10px', '12px'),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  platformItemActive: {
    border: `1px solid ${tokens.colorBrandStroke1}`,
  },
  platformLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    flex: 1,
    textAlign: 'left',
    background: 'transparent',
    border: 'none',
    color: tokens.colorNeutralForeground1,
    padding: 0,
    fontFamily: 'inherit',
    fontSize: '14px',
  },
  guideBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    ...shorthands.padding('16px'),
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  stepList: {
    margin: 0,
    paddingLeft: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '14px',
    lineHeight: '1.5',
    color: tokens.colorNeutralForeground2,
  },
  codeBlock: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.padding('8px', '10px'),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  codeText: {
    flex: 1,
    minWidth: 0,
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: '12px',
    overflowX: 'auto',
    whiteSpace: 'nowrap',
    WebkitOverflowScrolling: 'touch',
  },
  centerState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '16px',
    ...shorthands.padding('24px', '12px'),
  },
  footer: {
    padding: '24px 20px',
    textAlign: 'center',
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground4,
    fontSize: '13px',
  },
  footerContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
  },
  footerLinks: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  footerLink: {
    color: tokens.colorNeutralForeground3,
    textDecoration: 'none',
    ':hover': {
      color: tokens.colorNeutralForeground1,
      textDecoration: 'underline',
    },
  },
});

function renderOsIcon(os: OsFamily) {
  if (os === 'darwin') {
    return <Apple size={18} />;
  }
  if (os === 'linux') {
    return <Terminal size={18} />;
  }
  return <Monitor size={18} />;
}

export const PresetLanding: React.FC<PresetLandingProps> = ({ slug }) => {
  const styles = useStyles();
  const { t, i18n } = useTranslation();
  const session = useDomourSession();

  const [fetchResult, setFetchResult] = useState<{
    slug: string;
    data: PresetApiResponse | null;
    error: boolean;
  } | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformInfo>(PLATFORMS[0]);
  const [showAllPlatforms, setShowAllPlatforms] = useState(false);
  const [showPluginPicker, setShowPluginPicker] = useState(false);
  const [catalogPlugins, setCatalogPlugins] = useState<CatalogPluginItem[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<'idle' | 'ready' | 'error'>('idle');
  const [selectedPluginIds, setSelectedPluginIds] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [deepLinkTip, setDeepLinkTip] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const searchKey = window.location.search;
  const routeKey = slug === 'custom' ? `${slug}:${searchKey}` : slug;
  const customEmptyTokens = slug === 'custom' && parseSharePluginsParam(searchKey).length === 0;
  const loading = !customEmptyTokens && (fetchResult === null || fetchResult.slug !== routeKey);
  const preset = !loading && !customEmptyTokens ? (fetchResult?.data ?? null) : null;
  const notFound = customEmptyTokens || (!loading && (fetchResult?.error || !fetchResult?.data));

  const source = useMemo(() => {
    const raw = new URLSearchParams(window.location.search).get('src');
    return raw && raw.trim() ? raw.trim() : null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    detectPlatform().then((platform) => {
      if (!cancelled) {
        setSelectedPlatform(platform);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (slug === 'custom') {
      const requestedTokens = parseSharePluginsParam(searchKey);
      if (requestedTokens.length === 0) {
        return;
      }

      fetch('/api/v1/bootstrap/presets')
        .then(async (res) => {
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          return (await res.json()) as CatalogResponse;
        })
        .then((catalogData) => {
          if (cancelled) return;
          const catalog = Array.isArray(catalogData.plugins) ? catalogData.plugins : [];
          setCatalogPlugins(catalog);
          setCatalogStatus('ready');

          const matched: CatalogPluginItem[] = [];
          const seenIds = new Set<string>();
          for (const token of requestedTokens) {
            const lower = token.toLowerCase();
            const item = catalog.find(
              (p) => p.id === token || (p.slug && p.slug.toLowerCase() === lower),
            );
            if (item && !seenIds.has(item.id)) {
              seenIds.add(item.id);
              matched.push(item);
            }
          }

          if (matched.length === 0) {
            setFetchResult({ slug: routeKey, data: null, error: true });
            return;
          }

          const matchedIds = matched.map((p) => p.id);
          const customTitle =
            matched.length === 1
              ? matched[0].name
              : matched.length <= 3
                ? matched.map((p) => p.name).join(' + ')
                : t('preset_custom_title_more', {
                    names: matched.slice(0, 3).map((p) => p.name).join(' + '),
                    count: matched.length,
                  });
          const customSummary =
            matched.length === 1
              ? matched[0].description
              : t('preset_custom_bundle_summary', { count: matched.length });

          const synthesized: PresetApiResponse = {
            slug: 'custom',
            title: customTitle,
            summary: customSummary,
            bootstrap: {
              version: 1,
              preset_id: 'custom-share-v1',
              slug: 'custom',
              display_name: customTitle,
              plugins: matched.map((p) => ({
                id: p.id,
                min_version: p.version,
                auto_enable: true,
              })),
              ui: {
                default_entry: resolveDefaultEntry(matchedIds, catalog) || 'chat',
                simple_mode: true,
              },
            },
          };

          setFetchResult({ slug: routeKey, data: synthesized, error: false });
          setSelectedPluginIds(matchedIds);
          document.title = `${customTitle} - Domour Copilot`;
        })
        .catch(() => {
          if (!cancelled) {
            setCatalogStatus('error');
            setFetchResult({ slug: routeKey, data: null, error: true });
          }
        });

      return () => {
        cancelled = true;
      };
    }

    fetch(`/api/v1/bootstrap/presets/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as PresetApiResponse;
      })
      .then((data) => {
        if (!cancelled) {
          setFetchResult({ slug: routeKey, data, error: false });
          setSelectedPluginIds((data.bootstrap.plugins || []).map((p) => p.id));
          document.title = `${data.title || data.bootstrap.display_name} - Domour Copilot`;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchResult({ slug: routeKey, data: null, error: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug, searchKey, routeKey, t]);

  const catalogLoading = showPluginPicker && catalogStatus === 'idle';
  const catalogError = catalogStatus === 'error';

  useEffect(() => {
    if (!showPluginPicker || catalogStatus !== 'idle') {
      return;
    }
    let cancelled = false;
    fetch('/api/v1/bootstrap/presets')
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as CatalogResponse;
      })
      .then((data) => {
        if (!cancelled) {
          setCatalogPlugins(Array.isArray(data.plugins) ? data.plugins : []);
          setCatalogStatus('ready');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCatalogStatus('error');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [showPluginPicker, catalogStatus]);

  const toggleLanguage = () => {
    const nextLng = i18n.language === 'zh' ? 'en' : 'zh';
    i18n.changeLanguage(nextLng);
  };

  const originalPluginIds = useMemo(
    () => (preset?.bootstrap.plugins || []).map((p) => p.id),
    [preset],
  );
  const isCustomSelection = useMemo(() => {
    if (!preset) {
      return false;
    }
    if (selectedPluginIds.length !== originalPluginIds.length) {
      return true;
    }
    const a = [...selectedPluginIds].sort().join(',');
    const b = [...originalPluginIds].sort().join(',');
    return a !== b;
  }, [preset, selectedPluginIds, originalPluginIds]);

  const handleTogglePlugin = (pluginId: string) => {
    setSelectedPluginIds((prev) => {
      const exists = prev.includes(pluginId);
      return exists ? prev.filter((id) => id !== pluginId) : [...prev, pluginId];
    });
  };

  const handleSelectAllUi = () => {
    const uiIds = catalogPlugins
      .filter((p) => p.type === 'ui' || p.type === 'hybrid')
      .map((p) => p.id);
    setSelectedPluginIds(uiIds);
  };

  const handleClearPlugins = () => {
    setSelectedPluginIds([]);
  };

  const triggerDownload = async (platform: PlatformInfo) => {
    if (!preset || downloading) {
      return;
    }
    setDownloading(true);
    setSelectedPlatform(platform);

    let url: string;
    if (slug !== 'custom' && !isCustomSelection) {
      if (platform.os === 'darwin') {
        await recordDarwinBootstrapIntent({
          slug: preset.slug,
          arch: platform.arch,
          source,
        });
      }
      url = buildBundleDownloadUrl(preset.slug, platform.id, source);
    } else if (selectedPluginIds.length === 0) {
      url = buildCustomBundleDownloadUrl({
        platformId: platform.id,
        plugins: [],
        source,
      });
    } else {
      const entry =
        catalogPlugins.length > 0
          ? resolveDefaultEntry(selectedPluginIds, catalogPlugins)
          : preset.bootstrap.ui?.default_entry || null;
      if (platform.os === 'darwin') {
        await recordDarwinBootstrapIntent({
          slug: preset.slug,
          arch: platform.arch,
          source,
          plugins: selectedPluginIds,
          defaultEntry: entry,
        });
      }
      url = buildCustomBundleDownloadUrl({
        platformId: platform.id,
        slug: preset.slug,
        plugins: selectedPluginIds,
        entry,
        source,
      });
    }

    triggerBrowserDownload(url);
    setDownloading(false);
    setDownloaded(true);
    setGuideOpen(true);
  };

  const singleSelectedSlug = useMemo(() => {
    if (slug !== 'custom' && !isCustomSelection && preset) {
      return preset.slug;
    }
    if (selectedPluginIds.length === 1) {
      const matched = catalogPlugins.find((p) => p.id === selectedPluginIds[0]);
      if (matched?.slug) {
        return matched.slug;
      }
    }
    return null;
  }, [slug, isCustomSelection, preset, selectedPluginIds, catalogPlugins]);

  const handleOpenInstalled = () => {
    if (!singleSelectedSlug) {
      return;
    }
    setDeepLinkTip(true);
    window.location.assign(buildDeepLinkUrl(singleSelectedSlug));
  };

  const handleCopyShareLink = () => {
    const urlPath = buildSharePageUrl(selectedPluginIds, catalogPlugins);
    navigator.clipboard.writeText(`${window.location.origin}${urlPath}`);
    setCopiedShareLink(true);
    window.setTimeout(() => setCopiedShareLink(false), 2000);
  };

  const copyMacosCmd = () => {
    navigator.clipboard.writeText(t('macos_permission_cmd'));
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 2000);
  };

  const activeCount = selectedPluginIds.length;
  const displayTitle = !isCustomSelection
    ? (preset?.title || preset?.bootstrap.display_name || slug)
    : activeCount === 0
      ? t('dl_base_bundle_title')
      : activeCount === 1
        ? (catalogPlugins.find((p) => p.id === selectedPluginIds[0])?.name || preset?.title || slug)
        : t('dl_custom_bundle_title', { count: activeCount });
  const pluginCount = activeCount;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <a href="/" className={styles.logoLink}>
          <BrandLogo size={38} />
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button icon={<Globe size={16} />} appearance="subtle" onClick={toggleLanguage}>
            {i18n.language === 'zh' ? 'English' : '中文'}
          </Button>
          <DomourAccountMenu session={session} variant="header" />
        </div>
      </header>

      <main className={styles.main}>
        <Card className={styles.card}>
          {loading ? (
            <div className={styles.centerState}>
              <Spinner size="large" />
              <Body1>{t('preset_loading')}</Body1>
            </div>
          ) : notFound || !preset ? (
            <div className={styles.centerState}>
              <Title3>{t('preset_not_found_title')}</Title3>
              <Body1 className={styles.summaryText}>{t('preset_not_found_desc', { slug })}</Body1>
              <Button
                appearance="primary"
                icon={<ArrowLeft size={16} />}
                onClick={() => window.location.assign('/')}
              >
                {t('preset_back_home')}
              </Button>
            </div>
          ) : (
            <>
              <div className={styles.topMeta}>
                <Badge appearance="tint" color="brand" icon={<Sparkles size={14} />}>
                  {t('preset_badge')}
                </Badge>
                <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                  {t('preset_detected_os', { platform: t(selectedPlatform.labelKey) })}
                </Caption1>
              </div>

              <div className={styles.heroBlock}>
                <Title1 className={styles.presetTitle}>{displayTitle}</Title1>
                <Body1 className={styles.summaryText}>{preset.summary}</Body1>
                <div className={styles.pillRow}>
                  <Badge appearance="outline" color="informative">
                    {t('preset_plugins_included', { count: pluginCount })}
                  </Badge>
                  {selectedPluginIds.map((id) => {
                    const name = catalogPlugins.find((p) => p.id === id)?.name;
                    return name ? (
                      <Badge key={id} appearance="outline" color="brand">
                        {name}
                      </Badge>
                    ) : null;
                  })}
                  {preset.bootstrap.ui?.simple_mode && (
                    <Badge appearance="outline" color="success">
                      {t('preset_zero_config_tag')}
                    </Badge>
                  )}
                </div>
              </div>

              {preset.preview_image && (
                <img
                  src={preset.preview_image}
                  alt={displayTitle}
                  className={styles.previewImage}
                />
              )}

              <div className={styles.ctaSection}>
                <Button
                  appearance="primary"
                  size="large"
                  icon={<Download size={20} />}
                  disabled={downloading}
                  className={styles.primaryButton}
                  onClick={() => triggerDownload(selectedPlatform)}
                >
                  {downloading
                    ? t('preset_preparing_download')
                    : activeCount === 0
                      ? t('dl_cta_base', { platform: t(selectedPlatform.labelKey) })
                      : isCustomSelection
                        ? t('dl_cta_custom', { count: activeCount, platform: t(selectedPlatform.labelKey) })
                        : t('preset_download_cta', { platform: t(selectedPlatform.labelKey) })}
                </Button>

                <div className={styles.secondaryRow}>
                  {singleSelectedSlug && (
                    <Button
                      appearance="subtle"
                      size="small"
                      icon={<ExternalLink size={14} />}
                      onClick={handleOpenInstalled}
                    >
                      {t('preset_open_installed')}
                    </Button>
                  )}
                  {selectedPluginIds.length > 0 && (
                    <Button
                      appearance="subtle"
                      size="small"
                      icon={copiedShareLink ? <Check size={14} /> : <Share2 size={14} />}
                      onClick={handleCopyShareLink}
                    >
                      {copiedShareLink ? t('dl_copied_share_link') : t('dl_copy_share_link')}
                    </Button>
                  )}
                  <Button
                    appearance="subtle"
                    size="small"
                    icon={<SlidersHorizontal size={14} />}
                    onClick={() => setShowPluginPicker((prev) => !prev)}
                  >
                    {showPluginPicker ? t('preset_customize_hide') : t('preset_customize_plugins')}
                  </Button>
                  <Button
                    appearance="subtle"
                    size="small"
                    icon={showAllPlatforms ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    iconPosition="after"
                    onClick={() => setShowAllPlatforms((prev) => !prev)}
                  >
                    {t('preset_other_platforms')}
                  </Button>
                </div>

                {showPluginPicker && (
                  <div style={{ width: '100%', textAlign: 'left', marginTop: '6px' }}>
                    <PluginPickerGrid
                      plugins={catalogPlugins}
                      loading={catalogLoading}
                      loadError={catalogError}
                      selectedIds={selectedPluginIds}
                      onTogglePlugin={handleTogglePlugin}
                      onSelectAllUi={handleSelectAllUi}
                      onClearAll={handleClearPlugins}
                    />
                  </div>
                )}

                {deepLinkTip && (
                  <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                    {t('preset_deeplink_hint')}
                  </Caption1>
                )}

                {showAllPlatforms && (
                  <div className={styles.platformList}>
                    {PLATFORMS.map((platform) => {
                      const isActive = platform.id === selectedPlatform.id;
                      return (
                        <div
                          key={platform.id}
                          className={`${styles.platformItem} ${isActive ? styles.platformItemActive : ''}`}
                        >
                          <button
                            type="button"
                            className={styles.platformLabel}
                            onClick={() => setSelectedPlatform(platform)}
                          >
                            {renderOsIcon(platform.os)}
                            <span>{t(platform.labelKey)}</span>
                            <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                              ({platform.ext})
                            </Caption1>
                          </button>
                          <Button
                            size="small"
                            appearance={isActive ? 'primary' : 'secondary'}
                            icon={<Download size={14} />}
                            onClick={() => triggerDownload(platform)}
                          >
                            {t('download')}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <Divider />

              <details
                className={styles.guideBox}
                open={guideOpen}
                onToggle={(e) => setGuideOpen(e.currentTarget.open)}
              >
                <summary style={{ listStyle: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', fontWeight: 600, color: '#334155', userSelect: 'none' }}>
                  {guideOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <Laptop size={15} />
                  <span>
                    {downloaded
                      ? t('preset_after_download_title')
                      : selectedPlatform.os === 'darwin'
                        ? t('dl_guide_toggle_macos')
                        : t('dl_guide_toggle')}
                  </span>
                </summary>

                <div style={{ marginTop: '10px' }}>
                  {selectedPlatform.os === 'darwin' ? (
                    <>
                      <ol className={styles.stepList}>
                        <li>{t('preset_step_macos_1')}</li>
                        <li>{t('preset_step_macos_2', { title: displayTitle })}</li>
                        <li>{t('preset_step_macos_3')}</li>
                      </ol>
                      <div className={styles.codeBlock}>
                        <code className={styles.codeText}>{t('macos_permission_cmd')}</code>
                        <Tooltip content={copiedCmd ? t('copied') : t('copy')} relationship="label">
                          <Button
                            size="small"
                            appearance="subtle"
                            icon={copiedCmd ? <Check size={14} /> : <Copy size={14} />}
                            onClick={copyMacosCmd}
                          />
                        </Tooltip>
                      </div>
                    </>
                  ) : selectedPlatform.os === 'linux' ? (
                    <ol className={styles.stepList}>
                      <li>{t('preset_step_linux_1')}</li>
                      <li>{t('preset_step_linux_2')}</li>
                      <li>{t('preset_step_archive_3', { title: displayTitle })}</li>
                    </ol>
                  ) : (
                    <ol className={styles.stepList}>
                      <li>{t('preset_step_windows_1')}</li>
                      <li>{t('preset_step_windows_2')}</li>
                      <li>{t('preset_step_archive_3', { title: displayTitle })}</li>
                    </ol>
                  )}
                </div>
              </details>
            </>
          )}
        </Card>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <span>{t('footer')}</span>
          <div className={styles.footerLinks}>
            <a href="/privacy.html" className={styles.footerLink}>
              {t('privacy_policy')}
            </a>
            <span>·</span>
            <a href="/terms.html" className={styles.footerLink}>
              {t('terms_of_service')}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
