import React from 'react';
import {
  Avatar,
  Button,
  makeStyles,
  Menu,
  MenuDivider,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  tokens,
} from '@fluentui/react-components';
import { ChevronDown, LogIn, LogOut, Server, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { DomourSessionState } from '../hooks/useDomourSession';

const useStyles = makeStyles({
  accountBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    paddingLeft: '4px',
    paddingRight: '8px',
    borderRadius: '999px',
    maxWidth: '180px',
  },
  displayName: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '110px',
    fontSize: '13px',
    fontWeight: tokens.fontWeightSemibold,
  },
  menuHeader: {
    padding: '8px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    maxWidth: '240px',
  },
  menuName: {
    fontSize: '13px',
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  menuEmail: {
    fontSize: '12px',
    color: tokens.colorNeutralForeground3,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  drawerSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  drawerProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    marginBottom: '4px',
    borderRadius: '8px',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  drawerProfileText: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  drawerActionBtn: {
    justifyContent: 'flex-start',
    padding: '12px',
  },
});

interface DomourAccountMenuProps {
  session: DomourSessionState;
  variant?: 'header' | 'drawer';
  onNavigate?: () => void;
}

export const DomourAccountMenu: React.FC<DomourAccountMenuProps> = ({
  session,
  variant = 'header',
  onNavigate,
}) => {
  const styles = useStyles();
  const { t } = useTranslation();

  const returnTo = encodeURIComponent(
    `${window.location.pathname}${window.location.search}` || '/',
  );
  const loginUrl = `/login?return_to=${returnTo}`;
  const logoutUrl = `/logout?return_to=${returnTo}`;

  const go = (url: string) => {
    onNavigate?.();
    window.location.assign(url);
  };

  if (variant === 'drawer') {
    if (session.status === 'authenticated') {
      const displayName =
        session.user.name || session.user.username || session.user.email || 'Domour User';
      return (
        <div className={styles.drawerSection}>
          <div className={styles.drawerProfile}>
            <Avatar size={32} name={displayName} color="brand" />
            <div className={styles.drawerProfileText}>
              <span className={styles.menuName}>{displayName}</span>
              {session.user.email && (
                <span className={styles.menuEmail}>{session.user.email}</span>
              )}
            </div>
          </div>
          <Button
            appearance="subtle"
            icon={<User size={18} />}
            className={styles.drawerActionBtn}
            onClick={() => go('/myaccount')}
          >
            {t('auth_my_account')}
          </Button>
          <Button
            appearance="subtle"
            icon={<Server size={18} />}
            className={styles.drawerActionBtn}
            onClick={() => go('/nexus/')}
          >
            {t('auth_nexus')}
          </Button>
          <Button
            appearance="subtle"
            icon={<LogOut size={18} />}
            className={styles.drawerActionBtn}
            onClick={() => go(logoutUrl)}
          >
            {t('auth_sign_out')}
          </Button>
        </div>
      );
    }

    return (
      <Button
        appearance="primary"
        icon={<LogIn size={18} />}
        onClick={() => go(loginUrl)}
        style={{ width: '100%' }}
      >
        {t('auth_sign_in_domour_id')}
      </Button>
    );
  }

  if (session.status === 'loading') {
    return null;
  }

  if (session.status === 'guest') {
    return (
      <Button
        appearance="primary"
        size="small"
        icon={<LogIn size={15} />}
        onClick={() => go(loginUrl)}
      >
        {t('auth_sign_in')}
      </Button>
    );
  }

  const displayName =
    session.user.name || session.user.username || session.user.email || 'Domour User';

  return (
    <Menu positioning="below-end">
      <MenuTrigger disableButtonEnhancement>
        <Button appearance="subtle" className={styles.accountBtn}>
          <Avatar size={24} name={displayName} color="brand" />
          <span className={styles.displayName}>{displayName}</span>
          <ChevronDown size={14} />
        </Button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <div className={styles.menuHeader}>
            <span className={styles.menuName}>{displayName}</span>
            {session.user.email && (
              <span className={styles.menuEmail}>{session.user.email}</span>
            )}
          </div>
          <MenuDivider />
          <MenuItem icon={<User size={16} />} onClick={() => go('/myaccount')}>
            {t('auth_my_account')}
          </MenuItem>
          <MenuItem icon={<Server size={16} />} onClick={() => go('/nexus/')}>
            {t('auth_nexus')}
          </MenuItem>
          <MenuDivider />
          <MenuItem icon={<LogOut size={16} />} onClick={() => go(logoutUrl)}>
            {t('auth_sign_out')}
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};
