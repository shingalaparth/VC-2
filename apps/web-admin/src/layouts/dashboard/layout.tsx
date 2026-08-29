import type { Breakpoint, SxProps, Theme } from '@mui/material/styles';
import type { NavSectionProps } from 'src/components/nav-section';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { iconButtonClasses } from '@mui/material/IconButton';
import { alpha, useTheme } from '@mui/material/styles';

import { useMemo } from 'react';

import { useGetCurrentUserQuery } from 'src/queries/user-query';
import { getRoleFromAccessToken } from 'src/utils/role-permissions';
import { useBoolean } from 'src/hooks/use-boolean';

import { Logo } from 'src/components/logo';
import { useSettingsContext } from 'src/components/settings';

import { Outlet } from 'react-router-dom';
import { layoutClasses } from '../classes';
import { AccountDrawer } from '../components/account-drawer';
import { MenuButton } from '../components/menu-button';
import { SettingsButton } from '../components/settings-button';
import { _account } from '../config-nav-account';
import { getFilteredNavData, sidebarNavData } from '../config-nav-dashboard';
import { HeaderSection } from '../core/header-section';
import { LayoutSection } from '../core/layout-section';
import { Main } from './main';
import { NavHorizontal } from './nav-horizontal';
import { NavMobile } from './nav-mobile';
import { NavVertical } from './nav-vertical';
import { StyledDivider, useNavColorVars } from './styles';
import { DASHBOARD_PAGE_HEADING_SLOT_ID } from 'src/components/form-page/page-heading-slot-id';

// ----------------------------------------------------------------------

export type DashboardLayoutProps = {
  sx?: SxProps<Theme>;
  header?: {
    sx?: SxProps<Theme>;
  };
  data?: {
    nav?: NavSectionProps['data'];
  };
  children?: React.ReactNode;
};

export function DashboardLayout({ sx, header, data }: DashboardLayoutProps) {
  const theme = useTheme();

  const mobileNavOpen = useBoolean();

  const settings = useSettingsContext();

  const { data: currentUser } = useGetCurrentUserQuery();

  const navColorVars = useNavColorVars(theme, settings);

  const layoutQuery: Breakpoint = 'lg';

  const navData = useMemo(() => {
    if (data?.nav) {
      return data.nav;
    }
    const role = currentUser?.role ?? getRoleFromAccessToken() ?? '';
    const permissions = currentUser?.permissions ?? [];
    return getFilteredNavData(role, permissions);
  }, [data?.nav, currentUser?.role, currentUser?.permissions]);

  const navSlotProps = useMemo(
    () => ({
      currentRole: currentUser?.role ?? getRoleFromAccessToken() ?? '',
    }),
    [currentUser?.role]
  );

  const isNavMini = settings.navLayout === 'mini';
  const isNavHorizontal = settings.navLayout === 'horizontal';
  const isNavVertical = isNavMini || settings.navLayout === 'vertical';

  return (
    <LayoutSection
      /** **************************************
       * Header
       *************************************** */
      headerSection={
        <HeaderSection
          layoutQuery={layoutQuery}
          disableElevation={isNavVertical}
          disableOffset
          sx={{
            ...header?.sx,
            bgcolor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            backgroundImage: 'none',
            boxShadow: (muiTheme) =>
              `inset 0 -1px 0 ${muiTheme.vars?.palette.divider ?? muiTheme.palette.divider}`,
            [`& .${iconButtonClasses.root}`]: {
              'color': theme.palette.text.primary,
              '&:hover': {
                bgcolor: alpha(theme.palette.grey[500], 0.12),
              },
            },
          }}
          slotProps={{
            toolbar: {
              sx: {
                bgcolor: 'transparent',
                borderBottom: 'none',
                ...(isNavHorizontal && {
                  [theme.breakpoints.up(layoutQuery)]: {
                    height: 'var(--layout-nav-horizontal-height)',
                  },
                }),
              },
            },
            container: {
              maxWidth: false,
              sx: {
                ...(isNavVertical && { px: { [layoutQuery]: 5 } }),
              },
            },
          }}
          slots={{
            topArea: (
              <Alert
                severity='info'
                sx={{ display: 'none', borderRadius: 0 }}
              >
                This is an info Alert.
              </Alert>
            ),
            bottomArea: isNavHorizontal ? (
              <NavHorizontal
                data={navData}
                layoutQuery={layoutQuery}
                cssVars={navColorVars.section}
                slotProps={navSlotProps}
              />
            ) : null,
            leftArea: (
              <>
                {/* -- Nav mobile -- */}
                <MenuButton
                  onClick={mobileNavOpen.onTrue}
                  sx={{
                    mr: 1,
                    ml: -1,
                    [theme.breakpoints.up(layoutQuery)]: { display: 'none' },
                  }}
                />
                <NavMobile
                  data={navData}
                  open={mobileNavOpen.value}
                  onClose={mobileNavOpen.onFalse}
                  cssVars={navColorVars.section}
                  slotProps={navSlotProps}
                />
                {/* -- Logo -- */}
                {isNavHorizontal && (
                  <Logo
                    sx={{
                      display: 'none',
                      [theme.breakpoints.up(layoutQuery)]: { display: 'inline-flex' },
                    }}
                    typographySx={{ color: 'text.primary' }}
                  />
                )}
                {/* -- Divider -- */}
                {isNavHorizontal && (
                  <StyledDivider
                    sx={{ [theme.breakpoints.up(layoutQuery)]: { display: 'flex' } }}
                  />
                )}
                {/* -- Workspace popover -- */}
                {/* <WorkspacesPopover
                  data={_workspaces}
                  sx={{ color: 'var(--layout-nav-text-primary-color)' }}
                /> */}
              </>
            ),
            rightArea: (
              <Box
                display='flex'
                alignItems='center'
                gap={{ xs: 0, sm: 0.75 }}
              >
                {/* -- Searchbar -- */}
                {/* <Searchbar data={navData} /> */}
                {/* -- Language popover -- */}
                {/* <LanguagePopover data={allLangs} /> */}
                {/* -- Notifications popover -- */}
                {/* <NotificationsDrawer data={_notifications} /> */}
                {/* -- Contacts popover -- */}
                {/* <ContactsPopover data={_contacts} /> */}
                {/* -- Settings button -- */}
                <SettingsButton />
                {/* -- Account drawer -- */}
                <AccountDrawer data={_account} />
              </Box>
            ),
            centerArea: (
              <Box
                id={DASHBOARD_PAGE_HEADING_SLOT_ID}
                sx={{
                  flex: '1 1 auto',
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  overflow: 'hidden',
                  px: { xs: 0.5, sm: 1.5 },
                }}
              />
            ),
          }}
        />
      }
      /** **************************************
       * Sidebar
       *************************************** */
      sidebarSection={
        isNavHorizontal ? null : (
          <NavVertical
            data={navData}
            isNavMini={isNavMini}
            layoutQuery={layoutQuery}
            cssVars={navColorVars.section}
            slotProps={navSlotProps}
            onToggleNav={() =>
              settings.onUpdateField(
                'navLayout',
                settings.navLayout === 'vertical' ? 'mini' : 'vertical'
              )
            }
          />
        )
      }
      /** **************************************
       * Footer
       *************************************** */
      footerSection={null}
      /** **************************************
       * Style
       *************************************** */
      cssVars={{
        ...navColorVars.layout,
        '--layout-header-mobile-height': '52px',
        '--layout-header-desktop-height': '56px',
        '--layout-transition-easing': 'linear',
        '--layout-transition-duration': '120ms',
        '--layout-nav-mini-width': '88px',
        '--layout-nav-vertical-width': '300px',
        '--layout-nav-horizontal-height': '64px',
        '--layout-dashboard-content-pt': theme.spacing(1),
        '--layout-dashboard-content-pb': theme.spacing(8),
        '--layout-dashboard-content-px': theme.spacing(5),
      }}
      sx={{
        [`& .${layoutClasses.hasSidebar}`]: {
          [theme.breakpoints.up(layoutQuery)]: {
            transition: theme.transitions.create(['padding-left'], {
              easing: 'var(--layout-transition-easing)',
              duration: 'var(--layout-transition-duration)',
            }),
            pl: isNavMini ? 'var(--layout-nav-mini-width)' : 'var(--layout-nav-vertical-width)',
          },
        },
        ...sx,
      }}
    >
      <Main
        isNavHorizontal={isNavHorizontal}
        sx={{ px: 4 }}
      >
        <Outlet />
      </Main>
    </LayoutSection>
  );
}
