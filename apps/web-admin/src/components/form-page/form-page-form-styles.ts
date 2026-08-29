import type { SxProps, Theme } from '@mui/material/styles';

import { varAlpha } from 'src/theme/styles';

/** Shared corner radius for dashboard form surfaces, fields, and tabs. */
export const FORM_PAGE_BORDER_RADIUS = 10;

export const formPageRadius = `${FORM_PAGE_BORDER_RADIUS}px`;

/** Default control height for tab-bar submit buttons. */
export const FORM_PAGE_FIELD_HEIGHT = 44;

/** Taller controls for basic-info tab fields. */
export const FORM_PAGE_BASIC_FIELD_HEIGHT = 52;

/** Taller basic tab inputs with vertically centered value/placeholder. */
export const formPageBasicFieldSx: SxProps<Theme> = {
  'mt': 1.5,
  '& .MuiOutlinedInput-root': {
    minHeight: FORM_PAGE_BASIC_FIELD_HEIGHT,
    fontSize: 14,
    borderRadius: formPageRadius,
    alignItems: 'center',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderRadius: formPageRadius,
  },
  '& .MuiInputLabel-root': {
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: '0.03em',
  },
  '& .MuiInputLabel-root.MuiInputLabel-shrink': {
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: '0.03em',
    lineHeight: 1.25,
    transform: 'translate(14px, -9px) scale(1)',
  },
  '& .MuiInputBase-input:not(textarea)': {
    fontSize: 14,
    py: 0,
    height: 'auto',
    lineHeight: 1.5,
    boxSizing: 'border-box',
  },
  '& .MuiSelect-select': {
    minHeight: 'unset !important',
    height: `${FORM_PAGE_BASIC_FIELD_HEIGHT}px !important`,
    display: 'flex',
    alignItems: 'center',
    fontSize: 14,
    py: '0 !important',
    boxSizing: 'border-box',
  },
  '& .MuiInputBase-input::placeholder': {
    fontWeight: 300,
    opacity: 0.55,
    fontSize: 14,
  },
  '& .form-select-placeholder': {
    color: 'text.disabled',
    fontWeight: 300,
    opacity: 0.55,
    fontSize: 14,
  },
  '& .MuiFormHelperText-root': {
    fontSize: 12,
    mx: 0.25,
    mt: 0.75,
  },
};

export const formPageFieldMessageSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'flex-start',
  color: 'error.main',
  fontSize: 12,
  lineHeight: 1.45,
  mx: 0.25,
  mt: 0.75,
};

/** Multiline / context tab fields. */
export const formPageContextFieldSx: SxProps<Theme> = {
  'mt': 1.5,
  '& .MuiOutlinedInput-root': {
    fontSize: 14,
    borderRadius: formPageRadius,
    alignItems: 'flex-start',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderRadius: formPageRadius,
  },
  '& .MuiInputLabel-root': {
    fontSize: 14,
  },
  '& .MuiInputBase-input': {
    fontSize: 14,
    lineHeight: 1.6,
    fontWeight: 400,
  },
  '& .MuiInputBase-input::placeholder': {
    fontWeight: 300,
    opacity: 0.55,
    fontSize: 14,
  },
  '& .MuiFormHelperText-root': {
    fontSize: 12,
    mx: 0.25,
    mt: 0.75,
  },
};

/** Info banner above page content (outside the form surface). */
export const pageInfoBannerSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 1.25,
  mb: 1.5,
  px: 2,
  py: 1.5,
  borderRadius: formPageRadius,
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: (theme) =>
    theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[50],
};

/** Header row inside a flush form surface — edge-to-edge like list table head. */
export const formPageSurfaceHeaderSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.25,
  alignSelf: 'stretch',
  flexShrink: 0,
  width: 1,
  boxSizing: 'border-box',
  mx: 0,
  mt: 0,
  px: 2.5,
  py: 1.75,
  minHeight: 52,
  borderTopLeftRadius: formPageRadius,
  borderTopRightRadius: formPageRadius,
  bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
  borderBottom: '1px solid',
  borderBottomColor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.2),
  mb: 1.5,
};

export const formPageFormBodySx: SxProps<Theme> = {
  px: { xs: 2, sm: 2.5, md: 3 },
  pt: { xs: 1, sm: 1.25 },
  pb: { xs: 2, sm: 2.5, md: 3 },
};

export const formPageTabsBarSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: 2,
  pb: 0,
  borderBottom: 1,
  borderColor: 'divider',
};

export const formPageTabsBarButtonSx: SxProps<Theme> = {
  flexShrink: 0,
  mb: 1,
};

const formTabTopRadius = `${formPageRadius} ${formPageRadius} 0 0`;

export const formPageTabsSx: SxProps<Theme> = {
  'flex': 1,
  'minWidth': 0,
  'minHeight': 'auto',
  '& .MuiTabs-scrollButtons': {
    display: 'none',
  },
  '& .MuiTabs-flexContainer': {
    gap: 0.25,
  },
  '& .MuiTabs-indicator': {
    display: 'none',
  },
  '& .MuiTab-root': {
    'fontSize': 14,
    'fontWeight': 600,
    'textTransform': 'none',
    'minHeight': 40,
    'py': 1,
    'px': 2,
    'borderRadius': 0,
    'color': 'text.secondary',
    'transition': (theme) =>
      theme.transitions.create(['background', 'color', 'box-shadow'], {
        duration: theme.transitions.duration.shorter,
      }),
    '&.Mui-selected': {
      color: 'primary.main',
      bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
      boxShadow: 'none',
      borderRadius: formTabTopRadius,
      border: '1px solid',
      borderColor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.2),
      borderBottom: 'none',
      mb: 0,
      position: 'relative',
      zIndex: 1,
    },
    '&.Mui-selected:hover': {
      bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
    },
    '&:hover:not(.Mui-selected)': {
      bgcolor: (theme) =>
        theme.palette.mode === 'dark' ? theme.palette.action.hover : theme.palette.grey[50],
    },
  },
};

export const formPageTabPanelSx: SxProps<Theme> = {
  px: 0,
  pt: 3,
  pb: 0,
};

/** Primary-tinted submit button in the tab bar — matches active nav item. */
export const formPageSubmitButtonSx: SxProps<Theme> = {
  'px': 3,
  'py': 1.1,
  'minHeight': FORM_PAGE_FIELD_HEIGHT,
  'fontSize': 14,
  'fontWeight': 600,
  'letterSpacing': '0.01em',
  'textTransform': 'none',
  'borderRadius': formPageRadius,
  'color': 'primary.main',
  'bgcolor': (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
  'boxShadow': 'none',
  'transition': (theme) =>
    theme.transitions.create(['background-color'], {
      duration: theme.transitions.duration.shorter,
    }),
  '&.MuiButton-contained': {
    'bgcolor': (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
    'color': 'primary.main',
    '&:hover': {
      bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
      boxShadow: 'none',
    },
  },
  '&:hover': {
    bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
    boxShadow: 'none',
  },
  '&:active': {
    bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.2),
  },
};
