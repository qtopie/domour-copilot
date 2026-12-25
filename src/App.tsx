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
  Copy,
  Download,
  ExternalLink,
  Globe,
  Laptop,
  Menu,
  Monitor,
  Share2,
  Terminal,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import logoImg from './assets/logo.png';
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
    minHeight: '100vh',
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    fontFamily: tokens.fontFamilyBase,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    position: 'sticky',
    top: 0,
    zIndex: 100,
    backgroundColor: tokens.colorNeutralBackground1,
    '@media (min-width: 768px)': {
      padding: '20px 40px',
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
    padding: '40px 16px',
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
    marginBottom: '40px',
    maxWidth: '800px',
    '@media (min-width: 768px)': {
      marginBottom: '60px',
    },
  },
  heroTitle: {
    marginBottom: '16px',
    fontSize: '32px',
    lineHeight: '1.2',
    background: 'linear-gradient(45deg, #005a9e, #0078d4)',
    WebkitBackgroundClip: 'text',
    WebkitFillColor: 'transparent',
    '@media (min-width: 768px)': {
      fontSize: '48px',
      marginBottom: '20px',
    },
  },
  heroSubtitle: {
    marginBottom: '24px',
    fontSize: '20px',
    color: tokens.colorNeutralForeground2,
    '@media (min-width: 768px)': {
      fontSize: '24px',
      marginBottom: '30px',
    },
  },
  screenshotContainer: {
    width: '100%',
    maxWidth: '900px',
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.borderRadius(tokens.borderRadiusXLarge),
    ...shorthands.margin('30px', '0'),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: tokens.shadow64,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    '@media (min-width: 768px)': {
      ...shorthands.margin('40px', '0'),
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
    marginTop: '20px',
    '@media (min-width: 768px)': {
      marginTop: '40px',
    },
  },
  card: {
    marginTop: '16px',
    padding: '16px',
    backgroundColor: tokens.colorNeutralBackground2,
    '@media (min-width: 768px)': {
      marginTop: '20px',
      padding: '24px',
    },
  },
  codeBlock: {
    backgroundColor: tokens.colorNeutralBackgroundAlpha,
    padding: '12px',
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '12px',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    overflowX: 'auto',
    '@media (min-width: 768px)': {
      padding: '16px',
      fontSize: '14px',
      marginTop: '15px',
    },
  },
  codeText: {
    whiteSpace: 'nowrap',
    ...shorthands.overflow('hidden'),
    textOverflow: 'ellipsis',
    marginRight: '10px',
  },
  footer: {
    padding: '30px 20px',
    textAlign: 'center',
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
    color: tokens.colorNeutralForeground4,
    fontSize: '12px',
    '@media (min-width: 768px)': {
      padding: '40px',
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
    color: tokens.colorBrandForeground1,
    textDecoration: 'none',
    ':hover': {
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
    gap: '10px',
  },
  platformPill: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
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
    minHeight: '46px',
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

  const [selectedPlatform, setSelectedPlatform] = useState<PlatformInfo>(PLATFORMS[2]);
  const [catalogPlugins, setCatalogPlugins] = useState<CatalogPluginItem[]>([]);
  const [appVersion, setAppVersion] = useState<string>('');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [selectedPluginIds, setSelectedPluginIds] = useState<string[]>([]);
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
          <img src={logoImg} alt="Domour Copilot" style={{ height: 48, width: 'auto', objectFit: 'contain', display: 'block' }} />
        </div>
        
        <div className={styles.desktopNav}>
          <Button 
            icon={<Globe size={16} />} 
            appearance="subtle" 
            onClick={toggleLanguage}
          >
            {i18n.language === 'zh' ? 'English' : '中文'}
          </Button>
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
            <img src={logoImg} alt="Domour Copilot" style={{ height: 40, width: 'auto', objectFit: 'contain', display: 'block' }} />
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
        </DrawerBody>
      </Drawer>

      <main className={styles.main}>
        <section className={styles.hero}>
          <Title1 className={styles.heroTitle}>{t('title')}</Title1>
          <Title3 className={styles.heroSubtitle}>{t('subtitle')}</Title3>
          <Body1>{t('description')}</Body1>

          <div className={styles.screenshotContainer}>
            <img 
              src="/screenshot.png" 
              alt="Domour Copilot Screenshot" 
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

          <TabList selectedValue={installTab} onTabSelect={handleInstallTabChange} style={{ flexWrap: 'wrap' }}>
            <Tab value="custom" icon={<Download size={16} />}>{t('dl_tab_custom')}</Tab>
            <Tab value="terminal" icon={<Terminal size={16} />}>{t('terminal')}</Tab>
          </TabList>

          <Card className={styles.card}>
            {installTab === 'custom' ? (
              <div className={styles.customSection}>
                <div>
                  <div className={styles.stepHeader} style={{ marginBottom: '10px' }}>
                    <Body1><strong>{t('dl_step_platform')}</strong></Body1>
                    <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                      {t('preset_detected_os', { platform: t(selectedPlatform.labelKey) })}
                    </Caption1>
                  </div>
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
                </div>

                <Divider />

                <div>
                  <Body1 style={{ display: 'block', marginBottom: '10px' }}>
                    <strong>{t('dl_step_plugins')}</strong>
                  </Body1>
                  <PluginPickerGrid
                    plugins={catalogPlugins}
                    loading={catalogLoading}
                    loadError={catalogError}
                    selectedIds={selectedPluginIds}
                    onTogglePlugin={handleTogglePlugin}
                    onSelectAllUi={handleSelectAllUi}
                    onClearAll={handleClearSelection}
                  />
                </div>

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

                {selectedPluginIds.length > 0 && (
                  <div className={styles.shareBar}>
                    <div className={styles.shareActions}>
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
                    </div>
                  </div>
                )}

                <Divider />

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <Laptop size={16} />
                    <Body1>
                      <strong>
                        {downloaded ? t('preset_after_download_title') : t('preset_how_it_works_title')}
                      </strong>
                    </Body1>
                  </div>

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
