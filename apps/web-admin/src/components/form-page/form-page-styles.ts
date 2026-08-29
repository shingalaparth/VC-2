import type { SxProps, Theme } from '@mui/material/styles';

import { iconifyClasses } from 'src/components/iconify';
import { svgColorClasses } from 'src/components/svg-color';

import { formPageRadius } from './form-page-form-styles';

/** Page wrapper — heading lives in the dashboard top bar via portal. */
export const formPageRootSx: SxProps<Theme> = {
  width: 1,
  maxWidth: 1,
  pt: { xs: 1.5, sm: 2, md: 2 },
  pb: { xs: 4, md: 5 },
};

/** Middle dot between title and subtitle in the header bar. */
export const formPageSeparatorSx: SxProps<Theme> = {
  color: 'text.disabled',
  userSelect: 'none',
  flexShrink: 0,
  lineHeight: 1.25,
};

/** Compact title row rendered in the dashboard top bar. */
export const pageHeaderBarSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  columnGap: 0.75,
  rowGap: 0,
  minWidth: 0,
  width: 1,
};

export const pageHeaderIconSx: SxProps<Theme> = {
  flexShrink: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 20,
  height: 20,
  mr: 0.25,
  color: 'primary.main',
  [`& svg, & img, & .${iconifyClasses.root}, & .${svgColorClasses.root}`]: {
    width: '100%',
    height: '100%',
  },
};

export const pageHeaderTitleSx: SxProps<Theme> = {
  fontWeight: 600,
  letterSpacing: '-0.02em',
  lineHeight: 1.2,
  color: 'text.primary',
  typography: 'body2',
  fontSize: '0.9375rem',
  whiteSpace: 'nowrap',
};

export const pageHeaderSubtitleSx: SxProps<Theme> = {
  typography: 'body2',
  color: 'text.disabled',
  fontWeight: 400,
  fontSize: '0.8125rem',
  lineHeight: 1.3,
  minWidth: 0,
  flex: '1 1 8rem',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: { xs: 'normal', lg: 'nowrap' },
};

/** Rounded card shell shared by padded and flush form surfaces. */
export const formPageSurfaceShellSx: SxProps<Theme> = {
  borderRadius: formPageRadius,
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
};

/** Default inner padding for single-page form surfaces. */
export const formPageSurfaceContentPaddingSx: SxProps<Theme> = {
  p: { xs: 2, sm: 2.5, md: 3 },
};

/** Flush card shell — no inner padding; for edge-to-edge header/tabs inside the card. */
export const formPageSurfaceFlushSx: SxProps<Theme> = {
  'display': 'flex',
  'flexDirection': 'column',
  'p': { xs: 0, sm: 0, md: 0 },
  'pt': { xs: 0, sm: 0, md: 0 },
  'pr': { xs: 0, sm: 0, md: 0 },
  'pb': { xs: 0, sm: 0, md: 0 },
  'pl': { xs: 0, sm: 0, md: 0 },
  'overflow': 'hidden',
  'boxShadow': (theme) => theme.customShadows.z4,
  '&.MuiPaper-root': {
    padding: 0,
  },
};

/** Rounded card shell for form bodies. */
export const formPageSurfaceSx: SxProps<Theme> = {
  ...formPageSurfaceShellSx,
  ...formPageSurfaceContentPaddingSx,
  boxShadow: (theme) => theme.customShadows.z1,
};
