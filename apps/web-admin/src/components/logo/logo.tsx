import type { BoxProps } from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';

import { forwardRef } from 'react';
import { useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { appConfig } from 'src/provider/app-config/app-config-provider';
import { RouterLink } from 'src/routes/components';
import { logoClasses } from './classes';

export type LogoProps = BoxProps & {
  href?: string;
  isSingle?: boolean;
  disableLink?: boolean;
  typographySx?: SxProps<Theme>;
};

// MY_NEW_BRAND: The template SVG artwork and former ARTI wordmark were replaced with an environment-driven neutral wordmark.
export const Logo = forwardRef<HTMLDivElement, LogoProps>(
  (
    {
      href = '/',
      disableLink = false,
      className,
      sx,
      typographySx,
      isSingle: _isSingle,
      ...other
    },
    ref
  ) => {
    const { pathname } = useLocation();

    return (
      <Box
        ref={ref}
        component={RouterLink}
        href={href}
        className={logoClasses.root.concat(className ? ` ${className}` : '')}
        aria-label={`${appConfig.appName || 'MY_NEW_BRAND'} home`}
        sx={{
          minWidth: 40,
          minHeight: 36,
          flexShrink: 0,
          display: 'inline-flex',
          alignItems: 'center',
          verticalAlign: 'middle',
          textDecoration: 'none !important',
          ...(disableLink && { pointerEvents: 'none' }),
          ...sx,
        }}
        {...other}
      >
        <Typography
          variant='h5'
          color={pathname.startsWith('/auth/') ? 'black' : 'white'}
          sx={
            typographySx != null
              ? ([{ fontWeight: 700 }, typographySx] as SxProps<Theme>)
              : { fontWeight: 700 }
          }
        >
          {appConfig.appName || 'MY_NEW_BRAND'}
        </Typography>
      </Box>
    );
  }
);
