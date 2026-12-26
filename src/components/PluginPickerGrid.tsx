import React from 'react';
import {
  Badge,
  Body1,
  Button,
  Caption1,
  Spinner,
  makeStyles,
  shorthands,
  tokens,
} from '@fluentui/react-components';
import { useTranslation } from 'react-i18next';
import type { CatalogPluginItem } from '../utils/platform';

interface PluginPickerGridProps {
  plugins: CatalogPluginItem[];
  loading: boolean;
  loadError: boolean;
  selectedIds: string[];
  onTogglePlugin: (pluginId: string) => void;
  onSelectAllUi: () => void;
  onClearAll: () => void;
}

const useStyles = makeStyles({
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
  },
  toolbarActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '10px',
    width: '100%',
    '@media (min-width: 560px)': {
      gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
      gap: '12px',
    },
  },
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '10px',
    padding: '12px 14px',
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    transitionProperty: 'border-color, box-shadow, background-color',
    transitionDuration: '140ms',
    ':hover': {
      border: `1px solid ${tokens.colorNeutralStroke1Hover}`,
      boxShadow: tokens.shadow4,
    },
  },
  cardSelected: {
    border: `1.5px solid ${tokens.colorBrandStroke1}`,
    backgroundColor: tokens.colorBrandBackground2,
  },
  cardLabel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    cursor: 'pointer',
    width: '100%',
    height: '100%',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '8px',
  },
  titleGroup: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    minWidth: 0,
  },
  checkbox: {
    accentColor: tokens.colorBrandBackground,
    inlineSize: '20px',
    blockSize: '20px',
    marginTop: '1px',
    flexShrink: 0,
    cursor: 'pointer',
  },
  pluginTitle: {
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: '1.35',
    wordBreak: 'break-word',
  },
  desc: {
    color: tokens.colorNeutralForeground2,
    lineHeight: '1.45',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    paddingTop: '4px',
  },
  stateNotice: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px',
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `1px dashed ${tokens.colorNeutralStroke2}`,
    color: tokens.colorNeutralForeground3,
  },
});

function typeLabelKey(type: string): string {
  switch (type.toLowerCase()) {
    case 'ui':
      return 'dl_type_ui';
    case 'hybrid':
      return 'dl_type_hybrid';
    case 'tool':
      return 'dl_type_tool';
    default:
      return 'dl_type_headless';
  }
}

export const PluginPickerGrid: React.FC<PluginPickerGridProps> = ({
  plugins,
  loading,
  loadError,
  selectedIds,
  onTogglePlugin,
  onSelectAllUi,
  onClearAll,
}) => {
  const styles = useStyles();
  const { t } = useTranslation();

  const selectedSet = new Set(selectedIds);

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <Badge appearance="tint" color={selectedIds.length > 0 ? 'brand' : 'informative'}>
          {selectedIds.length === 0
            ? t('dl_selected_none')
            : t('dl_selected_count', { count: selectedIds.length })}
        </Badge>
        <div className={styles.toolbarActions}>
          {plugins.some((p) => p.type === 'ui' || p.type === 'hybrid') && (
            <Button size="small" appearance="subtle" onClick={onSelectAllUi}>
              {t('dl_select_all_ui')}
            </Button>
          )}
          {selectedIds.length > 0 && (
            <Button size="small" appearance="subtle" onClick={onClearAll}>
              {t('dl_clear_selection')}
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div className={styles.stateNotice}>
          <Spinner size="tiny" />
          <Caption1>{t('dl_catalog_loading')}</Caption1>
        </div>
      ) : loadError || plugins.length === 0 ? (
        <div className={styles.stateNotice}>
          <Caption1>{t('dl_catalog_unavailable')}</Caption1>
        </div>
      ) : (
        <div className={styles.grid}>
          {plugins.map((plugin) => {
            const checked = selectedSet.has(plugin.id);
            const inputId = `dl-plugin-${plugin.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
            return (
              <article
                key={plugin.id}
                className={`${styles.card} ${checked ? styles.cardSelected : ''}`}
              >
                <label htmlFor={inputId} className={styles.cardLabel}>
                  <div className={styles.cardHeader}>
                    <div className={styles.titleGroup}>
                      <input
                        id={inputId}
                        type="checkbox"
                        className={styles.checkbox}
                        checked={checked}
                        onChange={() => onTogglePlugin(plugin.id)}
                      />
                      <Body1 className={styles.pluginTitle}>{plugin.name}</Body1>
                    </div>
                    <Badge size="small" appearance="outline" color="informative">
                      {t(typeLabelKey(plugin.type))}
                    </Badge>
                  </div>
                  <Caption1 className={styles.desc}>
                    {plugin.description || plugin.id}
                  </Caption1>
                </label>

                <div className={styles.cardFooter}>
                  <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                    v{plugin.version}
                  </Caption1>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
