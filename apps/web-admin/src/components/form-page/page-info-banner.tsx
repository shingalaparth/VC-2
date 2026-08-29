import type { ReactNode } from 'react';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import Typography from '@mui/material/Typography';

import { pageInfoBannerSx } from './form-page-form-styles';

type PageInfoBannerProps = {
  children: ReactNode;
};

/** Grey info row above page content — sits outside the main surface card. */
export function PageInfoBanner({ children }: PageInfoBannerProps) {
  return (
    <Typography
      component='div'
      sx={pageInfoBannerSx}
    >
      <InfoOutlinedIcon
        sx={{
          fontSize: 18,
          color: 'primary.main',
          mt: 0.15,
          flexShrink: 0,
        }}
      />
      <Typography
        component='span'
        sx={{
          color: 'text.secondary',
          fontSize: 14,
          lineHeight: 1.55,
          fontWeight: 400,
        }}
      >
        {children}
      </Typography>
    </Typography>
  );
}
