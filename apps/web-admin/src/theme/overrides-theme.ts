import type { ThemeUpdateOptions } from './types';

// ----------------------------------------------------------------------

/** Global polish layered on top of core theme tokens. */
export const overridesTheme: ThemeUpdateOptions = {
  components: {
    MuiCssBaseline: {
      styleOverrides: (theme) => ({
        'body': {
          backgroundColor: theme.vars.palette.background.default,
        },
        '::selection': {
          backgroundColor: theme.vars.palette.primary.lighter,
          color: theme.vars.palette.primary.darker,
        },
      }),
    },
    MuiDivider: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.vars.palette.divider,
        }),
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: theme.shape.borderRadius,
          margin: theme.spacing(0.25, 0.75),
          minHeight: 36,
          fontSize: theme.typography.pxToRem(14),
        }),
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: theme.shape.borderRadius * 1.5,
          border: `1px solid ${theme.vars.palette.divider}`,
          boxShadow: theme.customShadows.dialog,
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: ({ theme }) => ({
          fontWeight: theme.typography.fontWeightMedium,
          borderRadius: 999,
        }),
        sizeSmall: ({ theme }) => ({
          fontSize: theme.typography.pxToRem(12),
        }),
      },
    },
  },
};
