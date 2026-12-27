import React, { useEffect, useState } from 'react';
import {
  makeStyles,
  shorthands,
  tokens,
  Badge,
  Body1,
  Button,
  Caption1,
  Card,
  Divider,
  Tab,
  TabList,
  Title1,
  Title3,
  Tooltip,
  type SelectTabData,
  type SelectTabEvent,
  Drawer,
  DrawerHeader,
  DrawerHeaderTitle,
  DrawerBody,
} from '@fluentui/react-components';
import {
  Apple,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Laptop,
  Menu,
  Monitor,
  Share2,
  SlidersHorizontal,
  Terminal,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from './components/BrandLogo';
import { DomourAccountMenu } from './components/DomourAccountMenu';
import { useDomourSession } from './hooks/useDomourSession';
import { PresetLanding } from './pages/PresetLanding';
import { PluginPickerGrid } from './components/PluginPickerGrid';
import {
  PLATFORMS,
  buildCustomBundleDownloadUrl,
  buildSharePageUrl,
  detectPlatform,
  parsePresetSlug,
  recordDarwinBootstrapIntent,
  resolveDefaultEntry,
  triggerBrowserDownload,
  type CatalogPluginItem,
  type CatalogResponse,
  type OsFamily,
  type PlatformInfo,
} from './utils/platform';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100dvh',
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    fontFamily: tokens.fontFamilyBase,
    overflowX: 'clip',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    paddingTop: 'max(12px, env(safe-area-inset-top))',
    borderBottom: '1px solid #e6ebf2',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    '@media (min-width: 768px)': {
      padding: '16px 40px',
    },
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontWeight: tokens.fontWeightBold,
    fontSize: '18px',
    '@media (min-width: 768px)': {
      fontSize: '20px',
    },
  },
  desktopNav: {
    display: 'none',
    '@media (min-width: 768px)': {
      display: 'flex',
      gap: '10px',
    },
  },
  mobileMenuBtn: {
    display: 'flex',
    '@media (min-width: 768px)': {
      display: 'none',
    },
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '28px 14px 36px',
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
    boxSizing: 'border-box',
    '@media (min-width: 768px)': {
      padding: '60px 20px',
    },
  },
  hero: {
    textAlign: 'center',
    marginBottom: '28px',
    maxWidth: '900px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    '@media (min-width: 768px)': {
      marginBottom: '52px',
    },
  },
  heroTitle: {
    marginBottom: '8px',
    fontSize: 'clamp(28px, 7.5vw, 48px)',
    fontWeight: 700,
    lineHeight: '1.15',
    letterSpacing: '-0.03em',
    color: '#162436',
    '@media (min-width: 768px)': {
      marginBottom: '12px',
    },
  },
  heroTitleAccent: {
    backgroundImage: 'linear-gradient(135deg, #00b8d4 0%, #0078c8 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent',
  },
  heroSubtitle: {
    marginBottom: '10px',
    fontSize: 'clamp(16px, 4.5vw, 22px)',
    fontWeight: 500,
    lineHeight: '1.4',
    color: '#334155',
    '@media (min-width: 768px)': {
      marginBottom: '14px',
    },
  },
  heroDesc: {
    maxWidth: '580px',
    fontSize: '14px',
    lineHeight: '1.65',
    color: '#64748b',
    padding: '0 4px',
    '@media (min-width: 768px)': {
      fontSize: '15px',
      padding: '0',
    },
  },
  screenshotContainer: {
    width: '100%',
    maxWidth: '900px',
    backgroundColor: '#f8fafc',
    ...shorthands.borderRadius('12px'),
    ...shorthands.margin('22px', '0', '0'),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: '0 16px 40px -16px rgba(22, 36, 54, 0.16), 0 0 0 1px rgba(22, 36, 54, 0.06)',
    '@media (min-width: 768px)': {
      ...shorthands.margin('36px', '0', '0'),
      ...shorthands.borderRadius('16px'),
    },
  },
  screenshot: {
    width: '100%',
    height: 'auto',
    display: 'block',
  },
  installSection: {
    width: '100%',
    maxWidth: '860px',
    marginTop: '4px',
    '@media (min-width: 768px)': {
      marginTop: '12px',
    },
  },
  card: {
    marginTop: '12px',
    padding: '16px',
    backgroundColor: '#ffffff',
    border: '1px solid #e6ebf2',
    ...shorthands.borderRadius('12px'),
    boxShadow: '0 6px 24px -10px rgba(22, 36, 54, 0.08)',
    boxSizing: 'border-box',
    width: '100%',
    '@media (min-width: 768px)': {
      marginTop: '16px',
      padding: '24px 28px',
    },
  },
  tabListScroll: {
    maxWidth: '100%',
    overflowX: 'auto',
    flexWrap: 'nowrap',
    scrollbarWidth: 'none',
    '::-webkit-scrollbar': {
      display: 'none',
    },
  },
  codeBlock: {
    backgroundColor: tokens.colorNeutralBackgroundAlpha,
    padding: '10px 10px 10px 12px',
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    marginTop: '12px',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    maxWidth: '100%',
    boxSizing: 'border-box',
    '@media (min-width: 768px)': {
      padding: '14px 16px',
      fontSize: '13.5px',
      marginTop: '15px',
    },
  },
  codeText: {
    flex: 1,
    minWidth: 0,
    whiteSpace: 'nowrap',
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
    paddingBottom: '2px',
  },
  copyBtn: {
    flexShrink: 0,
  },
  footer: {
    padding: '24px 16px',
    paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
    textAlign: 'center',
    borderTop: '1px solid #e6ebf2',
    color: '#64748b',
    fontSize: '12.5px',
    '@media (min-width: 768px)': {
      padding: '36px 40px',
    },
  },
  footerLinks: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '16px',
    marginTop: '8px',
  },
  footerLink: {
    color: '#475569',
    textDecoration: 'none',
    ':hover': {
      color: '#0080cc',
      textDecoration: 'underline',
    },
  },
  tabContent: {
    marginTop: '16px',
    '@media (min-width: 768px)': {
      marginTop: '20px',
    },
  },
  osTabs: {
    marginBottom: '16px',
    '@media (min-width: 768px)': {
      marginBottom: '20px',
    },
  },
  manualList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '12px',
    '@media (min-width: 768px)': {
      gap: '12px',
      marginTop: '15px',
    },
  },
  manualItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 12px',
    backgroundColor: tokens.colorNeutralBackgroundAlpha,
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    '@media (min-width: 768px)': {
      padding: '12px 16px',
    },
  },
  macosNote: {
    marginTop: '16px',
    padding: '12px',
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  macosCode: {
    backgroundColor: tokens.colorNeutralBackgroundAlpha,
    padding: '10px',
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: '12px',
    marginTop: '8px',
    overflowX: 'auto' as const,
    whiteSpace: 'nowrap' as const,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  drawerBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    padding: '20px',
  },
  customSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    marginTop: '16px',
  },
  stepHeader: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
  },
  platformGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '8px',
    '@media (min-width: 600px)': {
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '10px',
    },
  },
  platformPill: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    minHeight: '44px',
    padding: '10px 12px',
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    cursor: 'pointer',
    fontFamily: tokens.fontFamilyBase,
    fontSize: '13px',
    textAlign: 'left',
  },
  platformPillActive: {
    border: `1.5px solid ${tokens.colorBrandStroke1}`,
    backgroundColor: tokens.colorBrandBackground2,
    fontWeight: tokens.fontWeightSemibold,
  },
  platformPillLeft: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    minWidth: 0,
  },
  primaryButton: {
    width: '100%',
    minHeight: '48px',
    height: 'auto',
    padding: '11px 16px',
    whiteSpace: 'normal',
    textAlign: 'center',
    lineHeight: '1.35',
    ...shorthands.borderRadius('8px'),
    backgroundColor: '#0078c8',
    transitionProperty: 'background-color, box-shadow',
    transitionDuration: '140ms',
    ':hover': {
      backgroundColor: '#0068b0',
    },
  },
  guideSummary: {
    listStyleType: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    minHeight: '38px',
    fontSize: '13.5px',
    fontWeight: 600,
    color: '#334155',
    userSelect: 'none',
    ...shorthands.borderRadius('6px'),
    padding: '4px 6px',
    marginLeft: '-6px',
    '::-webkit-details-marker': {
      display: 'none',
    },
    ':hover': {
      color: '#162436',
    },
    ':focus': {
      outlineStyle: 'none',
    },
    ':focus-visible': {
      outline: '2px solid #0078c8',
      outlineOffset: '2px',
    },
  },
  shareBar: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  shareActions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '8px',
  },
  shareOpenLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '5px 12px',
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    color: tokens.colorBrandForeground1,
    fontSize: '13px',
    fontWeight: tokens.fontWeightSemibold,
    textDecoration: 'none',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  stepList: {
    margin: 0,
    paddingLeft: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    color: tokens.colorNeutralForeground2,
    fontSize: '13px',
  },
});

function renderOsIcon(os: OsFamily) {
  if (os === 'darwin') {
    return <Apple size={16} />;
  }
  if (os === 'linux') {
    return <Terminal size={16} />;
  }
  return <Monitor size={16} />;
}

const HomeLanding: React.FC = () => {
  const styles = useStyles();
  const { t, i18n } = useTranslation();
  const [installTab, setInstallTab] = useState<'custom' | 'terminal'>('custom');
  const [osTab, setOsTab] = useState<'windows' | 'macos_linux'>('windows');
  const [copied, setCopied] = useState(false);
  const [copiedMacosCmd, setCopiedMacosCmd] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const session = useDomourSession();

  const [selectedPlatform, setSelectedPlatform] = useState<PlatformInfo>(PLATFORMS[2]);
  const [catalogPlugins, setCatalogPlugins] = useState<CatalogPluginItem[]>([]);
  const [appVersion, setAppVersion] = useState<string>('');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [selectedPluginIds, setSelectedPluginIds] = useState<string[]>([]);
  const [showPlatforms, setShowPlatforms] = useState(false);
  const [showPluginPicker, setShowPluginPicker] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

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
          if (data.version) {
            setAppVersion(data.version);
          }
          setCatalogLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCatalogError(true);
          setCatalogLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleLanguage = () => {
    const nextLng = i18n.language === 'zh' ? 'en' : 'zh';
    i18n.changeLanguage(nextLng);
    setIsDrawerOpen(false);
  };

  const handleInstallTabChange = (_e: SelectTabEvent, data: SelectTabData) => {
    setInstallTab(data.value as 'custom' | 'terminal');
  };

  const handleOsTabChange = (_e: SelectTabEvent, data: SelectTabData) => {
    setOsTab(data.value as 'windows' | 'macos_linux');
  };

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

  const handleClearSelection = () => {
    setSelectedPluginIds([]);
  };

  const sharePageUrl = buildSharePageUrl(selectedPluginIds, catalogPlugins);

  const handleCopyShareLink = () => {
    const fullUrl = `${window.location.origin}${sharePageUrl}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedShareLink(true);
    window.setTimeout(() => setCopiedShareLink(false), 2000);
  };

  const handleCustomDownload = async () => {
    if (downloading) {
      return;
    }
    setDownloading(true);
    const entry = resolveDefaultEntry(selectedPluginIds, catalogPlugins);
    if (selectedPlatform.os === 'darwin' && selectedPluginIds.length > 0) {
      await recordDarwinBootstrapIntent({
        slug: 'custom',
        arch: selectedPlatform.arch,
        source: 'home',
        plugins: selectedPluginIds,
        defaultEntry: entry,
      });
    }
    const url = buildCustomBundleDownloadUrl({
      platformId: selectedPlatform.id,
      slug: 'custom',
      plugins: selectedPluginIds,
      entry,
      source: 'home',
    });
    triggerBrowserDownload(url);
    setDownloading(false);
    setDownloaded(true);
    setGuideOpen(true);
  };

  const copyCommand = (command: string, isMacos = false) => {
    navigator.clipboard.writeText(command);
    if (isMacos) {
      setCopiedMacosCmd(true);
      setTimeout(() => setCopiedMacosCmd(false), 2000);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const guideTitle =
    selectedPluginIds.length === 0
      ? t('dl_base_bundle_title')
      : selectedPluginIds.length === 1
        ? catalogPlugins.find((p) => p.id === selectedPluginIds[0])?.name || t('dl_custom_bundle_title', { count: 1 })
        : t('dl_custom_bundle_title', { count: selectedPluginIds.length });

  const winCommand = 'powershell -ExecutionPolicy ByPass -c "irm https://domour.space/install.ps1 | iex"';
  const unixCommand = 'curl -fsSL https://domour.space/install.sh | sh';

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <BrandLogo size={34} />
        </div>
        
        <div className={styles.desktopNav}>
          <Button 
            icon={<Globe size={16} />} 
            appearance="subtle" 
            onClick={toggleLanguage}
          >
            {i18n.language === 'zh' ? 'English' : '中文'}
          </Button>
          <DomourAccountMenu session={session} variant="header" />
        </div>

        <Button 
          className={styles.mobileMenuBtn}
          icon={<Menu size={24} />} 
          appearance="subtle" 
          onClick={() => setIsDrawerOpen(true)}
        />
      </header>

      <Drawer
        open={isDrawerOpen}
        onOpenChange={(_, { open }) => setIsDrawerOpen(open)}
        position="end"
      >
        <DrawerHeader>
          <DrawerHeaderTitle
            action={
              <Button
                appearance="subtle"
                aria-label="Close"
                icon={<X size={24} />}
                onClick={() => setIsDrawerOpen(false)}
              />
            }
          >
            <BrandLogo size={32} />
          </DrawerHeaderTitle>
        </DrawerHeader>
        <DrawerBody className={styles.drawerBody}>
          <Button 
            icon={<Globe size={18} />} 
            appearance="subtle" 
            onClick={toggleLanguage}
            style={{ justifyContent: 'start', padding: '12px' }}
          >
            {i18n.language === 'zh' ? 'Switch to English' : '切换为中文'}
          </Button>
          <Divider style={{ margin: '8px 0' }} />
          <DomourAccountMenu
            session={session}
            variant="drawer"
            onNavigate={() => setIsDrawerOpen(false)}
          />
        </DrawerBody>
      </Drawer>

      <main className={styles.main}>
        <section className={styles.hero}>
          <Title1 className={styles.heroTitle}>
            Domour <span className={styles.heroTitleAccent}>Copilot</span>
          </Title1>
          <Title3 className={styles.heroSubtitle}>{t('subtitle')}</Title3>
          <Body1 className={styles.heroDesc}>{t('description')}</Body1>

          <div className={styles.screenshotContainer}>
            <img
              src="/screenshot.png"
              alt="Domour Copilot Screenshot"
              width={1228}
              height={929}
              fetchPriority="high"
              className={styles.screenshot}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = 'https://via.placeholder.com/900x500/1a1a1a/ffffff?text=Domour+Copilot+Screenshot';
              }}
            />
          </div>
        </section>

        <section className={styles.installSection}>
          <div className={styles.stepHeader} style={{ marginBottom: '12px' }}>
            <Title3 style={{ margin: 0 }}>{t('install')}</Title3>
            {appVersion && (
              <Badge appearance="outline" color="informative">
                v{appVersion}
              </Badge>
            )}
          </div>

          <TabList selectedValue={installTab} onTabSelect={handleInstallTabChange} className={styles.tabListScroll}>
            <Tab value="custom" icon={<Download size={16} />}>{t('dl_tab_custom')}</Tab>
            <Tab value="terminal" icon={<Terminal size={16} />}>{t('terminal')}</Tab>
          </TabList>

          <Card className={styles.card}>
            {installTab === 'custom' ? (
              <div className={styles.customSection}>
                <div className={styles.stepHeader}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    {renderOsIcon(selectedPlatform.os)}
                    <Body1><strong>{t(selectedPlatform.labelKey)}</strong></Body1>
                    <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                      ({selectedPlatform.ext})
                    </Caption1>
                  </div>
                  <Button
                    size="small"
                    appearance="subtle"
                    icon={showPlatforms ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    iconPosition="after"
                    onClick={() => setShowPlatforms((prev) => !prev)}
                  >
                    {showPlatforms ? t('dl_hide_platforms') : t('dl_switch_platform')}
                  </Button>
                </div>

                {showPlatforms && (
                  <div className={styles.platformGrid}>
                    {PLATFORMS.map((platform) => {
                      const active = platform.id === selectedPlatform.id;
                      return (
                        <button
                          key={platform.id}
                          type="button"
                          className={`${styles.platformPill} ${active ? styles.platformPillActive : ''}`}
                          onClick={() => setSelectedPlatform(platform)}
                          aria-pressed={active}
                        >
                          <span className={styles.platformPillLeft}>
                            {renderOsIcon(platform.os)}
                            <span>{t(platform.labelKey)}</span>
                          </span>
                          <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                            {platform.ext}
                          </Caption1>
                        </button>
                      );
                    })}
                  </div>
                )}

                <Button
                  appearance="primary"
                  size="large"
                  icon={<Download size={20} />}
                  disabled={downloading}
                  className={styles.primaryButton}
                  onClick={handleCustomDownload}
                >
                  {downloading
                    ? t('preset_preparing_download')
                    : selectedPluginIds.length === 0
                      ? t('dl_cta_base', { platform: t(selectedPlatform.labelKey) })
                      : t('dl_cta_custom', {
                          count: selectedPluginIds.length,
                          platform: t(selectedPlatform.labelKey),
                        })}
                </Button>

                <div className={styles.shareBar}>
                  <div className={styles.shareActions}>
                    <Button
                      size="small"
                      appearance="subtle"
                      icon={<SlidersHorizontal size={14} />}
                      onClick={() => setShowPluginPicker((prev) => !prev)}
                    >
                      {showPluginPicker
                        ? t('preset_customize_hide')
                        : selectedPluginIds.length > 0
                          ? `${t('dl_customize_plugins')} (${selectedPluginIds.length})`
                          : t('dl_customize_plugins')}
                    </Button>
                    {selectedPluginIds.length > 0 && (
                      <>
                        <Button
                          size="small"
                          appearance="secondary"
                          icon={copiedShareLink ? <Check size={14} /> : <Share2 size={14} />}
                          onClick={handleCopyShareLink}
                        >
                          {copiedShareLink ? t('dl_copied_share_link') : t('dl_copy_share_link')}
                        </Button>
                        <a href={sharePageUrl} className={styles.shareOpenLink}>
                          <span>{t('dl_open_share_page')}</span>
                          <ExternalLink size={14} />
                        </a>
                      </>
                    )}
                  </div>
                </div>

                {showPluginPicker && (
                  <PluginPickerGrid
                    plugins={catalogPlugins}
                    loading={catalogLoading}
                    loadError={catalogError}
                    selectedIds={selectedPluginIds}
                    onTogglePlugin={handleTogglePlugin}
                    onSelectAllUi={handleSelectAllUi}
                    onClearAll={handleClearSelection}
                  />
                )}

                <Divider />

                <details
                  open={guideOpen}
                  onToggle={(e) => setGuideOpen(e.currentTarget.open)}
                >
                  <summary className={styles.guideSummary}>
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
                          <li>{t('preset_step_macos_2', { title: guideTitle })}</li>
                          <li>{t('preset_step_macos_3')}</li>
                        </ol>
                        <div className={styles.codeBlock}>
                          <code className={styles.codeText}>{t('macos_permission_cmd')}</code>
                          <Tooltip content={copiedMacosCmd ? t('copied') : t('copy')} relationship="label">
                            <Button
                              size="small"
                              appearance="subtle"
                              className={styles.copyBtn}
                              icon={copiedMacosCmd ? <Check size={16} /> : <Copy size={16} />}
                              onClick={() => copyCommand(t('macos_permission_cmd'), true)}
                            />
                          </Tooltip>
                        </div>
                      </>
                    ) : selectedPlatform.os === 'linux' ? (
                      <ol className={styles.stepList}>
                        <li>{t('preset_step_linux_1')}</li>
                        <li>{t('preset_step_linux_2')}</li>
                        <li>{t('preset_step_archive_3', { title: guideTitle })}</li>
                      </ol>
                    ) : (
                      <ol className={styles.stepList}>
                        <li>{t('preset_step_windows_1')}</li>
                        <li>{t('preset_step_windows_2')}</li>
                        <li>{t('preset_step_archive_3', { title: guideTitle })}</li>
                      </ol>
                    )}
                  </div>
                </details>
              </div>
            ) : (
              <div className={styles.tabContent}>
                <TabList
                  size="small"
                  selectedValue={osTab}
                  onTabSelect={handleOsTabChange}
                  className={styles.osTabs}
                >
                  <Tab value="windows">{t('windows')}</Tab>
                  <Tab value="macos_linux">{t('macos_linux')}</Tab>
                </TabList>

                <Body1>{t('terminal_instruction')}</Body1>

                <div className={styles.codeBlock}>
                  <code className={styles.codeText}>{osTab === 'windows' ? winCommand : unixCommand}</code>
                  <Tooltip content={copied ? t('copied') : t('copy')} relationship="label">
                    <Button
                      className={styles.copyBtn}
                      icon={copied ? <Check size={16} /> : <Copy size={16} />}
                      appearance="subtle"
                      onClick={() => copyCommand(osTab === 'windows' ? winCommand : unixCommand)}
                    />
                  </Tooltip>
                </div>
              </div>
            )}
          </Card>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>{t('footer')}</p>
        <div className={styles.footerLinks}>
          <a href="/privacy.html" className={styles.footerLink}>{t('privacy_policy')}</a>
          <span>&middot;</span>
          <a href="/terms.html" className={styles.footerLink}>{t('terms_of_service')}</a>
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  const presetSlug = parsePresetSlug(window.location.pathname);
  if (presetSlug) {
    return <PresetLanding slug={presetSlug} />;
  }
  return <HomeLanding />;
};

export default App;
