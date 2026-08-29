import { useMemo } from 'react';
import useSWR from 'swr';

import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';

import { fetcher } from 'src/utils/axios';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { Label } from 'src/components/label';
import { NavSectionVertical } from 'src/components/nav-section';
import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

function useGetNavItems() {
  const URL = '/api/navbar';

  const { data, isLoading, error, isValidating } = useSWR(URL, fetcher);

  const memoizedValue = useMemo(
    () => ({
      data: data?.navItems ?? [],
      isLoading,
      error,
      isValidating,
      isEmpty: !isLoading && !data?.navItems.length,
    }),
    [data?.navItems, error, isLoading, isValidating]
  );

  return memoizedValue;
}

// ----------------------------------------------------------------------

export function NavAPI() {
  const navItems = useGetNavItems();

  return (
    <Paper
      variant='outlined'
      sx={{
        p: 2,
        width: 1,
        mx: 'auto',
        maxWidth: 320,
        borderRadius: 2,
      }}
    >
      {navItems.isLoading ? (
        [...Array(8)].map((i, index) => (
          <Skeleton
            key={index}
            variant='rounded'
            height={48}
            sx={{ borderRadius: 1, my: 0.5 }}
          />
        ))
      ) : (
        <NavSectionVertical
          data={navItems.data}
          render={{
            navIcon: NAV_ICONS,
            navInfo: (val: string) => ({
              'info.landing': <Label color='error'>{val}</Label>,
              'info.blog': <Label color='info'>{val}</Label>,
              'info.blog.item1': <>{val}</>,
            }),
          }}
        />
      )}
    </Paper>
  );
}

// ----------------------------------------------------------------------

const NAV_ICONS = {
  'icon.landing': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-dashboard.svg`} />,
  'icon.services': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-analytics.svg`} />,
  'icon.blog': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-blog.svg`} />,
  'icon.about': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-user.svg`} />,
  'icon.tour': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-tour.svg`} />,
  'icon.menu': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-menu-item.svg`} />,
  'icon.level2a': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-chat.svg`} />,
  'icon.level2b': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-mail.svg`} />,
  'icon.level2c': <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/ic-calendar.svg`} />,
};
