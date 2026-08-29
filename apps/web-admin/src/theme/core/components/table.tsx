import type { Theme, Components } from '@mui/material/styles';

import { tableRowClasses } from '@mui/material/TableRow';
import { tableCellClasses } from '@mui/material/TableCell';
import { tableSortLabelClasses } from '@mui/material/TableSortLabel';

import { varAlpha } from '../../styles';

// ----------------------------------------------------------------------

const MuiTableContainer: Components<Theme>['MuiTableContainer'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      position: 'relative',
      borderRadius: theme.shape.borderRadius,
      border: `1px solid ${theme.vars.palette.divider}`,
      bgcolor: theme.vars.palette.background.paper,
      overflow: 'hidden',
      scrollbarWidth: 'thin',
      scrollbarColor: `${varAlpha(theme.vars.palette.text.disabledChannel, 0.4)} ${varAlpha(theme.vars.palette.text.disabledChannel, 0.08)}`,
    }),
  },
};

// ----------------------------------------------------------------------

const MuiTable: Components<Theme>['MuiTable'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      '--palette-TableCell-border': theme.vars.palette.divider,
      'borderCollapse': 'collapse',
    }),
  },
};

// ----------------------------------------------------------------------

const MuiTableRow: Components<Theme>['MuiTableRow'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      'transition': theme.transitions.create(['background-color'], {
        duration: theme.transitions.duration.shorter,
      }),
      [`&.${tableRowClasses.hover}:hover`]: {
        backgroundColor: varAlpha(theme.vars.palette.grey['500Channel'], 0.06),
      },
      [`&.${tableRowClasses.selected}`]: {
        'backgroundColor': varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
        '&:hover': { backgroundColor: varAlpha(theme.vars.palette.primary.mainChannel, 0.12) },
      },
      '&:last-of-type': { [`& .${tableCellClasses.root}`]: { borderBottomColor: 'transparent' } },
    }),
  },
};

// ----------------------------------------------------------------------

const MuiTableCell: Components<Theme>['MuiTableCell'] = {
  styleOverrides: {
    root: {
      borderBottom: '1px solid',
      borderBottomColor: 'var(--palette-TableCell-border)',
    },
    head: ({ theme }) => ({
      fontSize: theme.typography.pxToRem(12),
      color: theme.vars.palette.text.secondary,
      fontWeight: theme.typography.fontWeightSemiBold,
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      lineHeight: 1.25,
      backgroundColor: theme.vars.palette.background.neutral,
      borderBottom: `1px solid ${theme.vars.palette.divider}`,
      whiteSpace: 'nowrap',
    }),
    body: ({ theme }) => ({
      fontSize: theme.typography.pxToRem(14),
      color: theme.vars.palette.text.primary,
    }),
    stickyHeader: ({ theme }) => ({
      backgroundColor: theme.vars.palette.background.neutral,
    }),
    paddingCheckbox: ({ theme }) => ({ paddingLeft: theme.spacing(1) }),
  },
};

// ----------------------------------------------------------------------

const MuiTableSortLabel: Components<Theme>['MuiTableSortLabel'] = {
  styleOverrides: {
    root: ({ theme }) => ({
      '&:hover': { color: theme.vars.palette.text.primary },
      [`&.${tableSortLabelClasses.active}`]: {
        color: theme.vars.palette.text.primary,
        fontWeight: theme.typography.fontWeightSemiBold,
      },
    }),
    icon: ({ theme }) => ({
      opacity: 0.4,
      [`&.${tableSortLabelClasses.iconDirectionDesc}, &.${tableSortLabelClasses.iconDirectionAsc}`]:
        {
          opacity: 1,
          color: theme.vars.palette.primary.main,
        },
    }),
  },
};

// ----------------------------------------------------------------------

const MuiTablePagination: Components<Theme>['MuiTablePagination'] = {
  defaultProps: {
    backIconButtonProps: { size: 'small' },
    nextIconButtonProps: { size: 'small' },
    slotProps: { select: { name: 'table-pagination-select' } },
  },
  styleOverrides: {
    root: { width: '100%', borderTop: '1px solid', borderTopColor: 'divider' },
    toolbar: { minHeight: 52, px: 2 },
    actions: { marginRight: 8 },
    select: ({ theme }) => ({
      'paddingLeft': 8,
      'display': 'flex',
      'alignItems': 'center',
      'borderRadius': theme.shape.borderRadius,
      '&:focus': { borderRadius: theme.shape.borderRadius },
    }),
    selectIcon: {
      right: 4,
      width: 16,
      height: 16,
      top: 'calc(50% - 8px)',
    },
    displayedRows: ({ theme }) => ({
      ...theme.typography.body2,
      color: theme.vars.palette.text.secondary,
    }),
  },
};

// ----------------------------------------------------------------------

export const table = {
  MuiTable,
  MuiTableRow,
  MuiTableCell,
  MuiTableContainer,
  MuiTablePagination,
  MuiTableSortLabel,
};
