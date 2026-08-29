import type { Theme, Components } from '@mui/material/styles';

import { inputLabelClasses } from '@mui/material/InputLabel';

// ----------------------------------------------------------------------

const MuiFormLabel: Components<Theme>['MuiFormLabel'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      ...theme.typography.body2,
      fontWeight: 500,
      color: theme.vars.palette.text.secondary,
      marginBottom: theme.spacing(0.5),
      [`&.${inputLabelClasses.shrink}`]: {
        ...theme.typography.caption,
        fontWeight: 600,
        color: theme.vars.palette.text.secondary,
        [`&.${inputLabelClasses.focused}`]: { color: theme.vars.palette.primary.main },
        [`&.${inputLabelClasses.error}`]: { color: theme.vars.palette.error.main },
        [`&.${inputLabelClasses.disabled}`]: { color: theme.vars.palette.text.disabled },
        [`&.${inputLabelClasses.filled}`]: { transform: 'translate(12px, 8px) scale(0.85)' },
      },
    }),
  },
};

// ----------------------------------------------------------------------

const MuiFormHelperText: Components<Theme>['MuiFormHelperText'] = {
  defaultProps: { component: 'div' },
  styleOverrides: {
    root: ({ theme }) => ({
      marginTop: theme.spacing(0.75),
      marginLeft: theme.spacing(0.25),
      fontSize: theme.typography.pxToRem(12),
      lineHeight: 1.4,
    }),
  },
};

// ----------------------------------------------------------------------

const MuiFormControlLabel: Components<Theme>['MuiFormControlLabel'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      marginLeft: 0,
      marginRight: 0,
      gap: theme.spacing(1),
    }),
    label: ({ theme }) => ({ ...theme.typography.body2, fontWeight: 500 }),
  },
};

// ----------------------------------------------------------------------

const MuiFormControl: Components<Theme>['MuiFormControl'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      gap: theme.spacing(0.5),
    }),
  },
};

// ----------------------------------------------------------------------

export const form = {
  MuiFormLabel,
  MuiFormHelperText,
  MuiFormControlLabel,
  MuiFormControl,
};
