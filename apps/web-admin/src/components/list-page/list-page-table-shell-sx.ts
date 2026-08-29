import type { SxProps, Theme } from '@mui/material/styles';

import { varAlpha } from 'src/theme/styles';

const LIST_PAGE_BORDER_RADIUS = 10;

/** Bordered table shell with primary-tinted header — use on list pages. */
export const listPageTableShellSx: SxProps<Theme> = {
  'width': 1,
  '& .MuiTableContainer-root': {
    width: 1,
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: `${LIST_PAGE_BORDER_RADIUS}px`,
    overflow: 'hidden',
    bgcolor: 'background.paper',
    boxShadow: 'none',
  },
  '& .MuiTable-root': {
    width: 1,
  },
  '& .MuiTableCell-root': {
    borderLeft: 'none',
    borderRight: 'none',
  },
  '& .MuiTableHead-root .MuiTableCell-root': {
    px: 2.5,
    py: 2.25,
    minHeight: 52,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: 'primary.main',
    bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
    borderBottom: '1px solid',
    borderBottomColor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.2),
    borderTop: 'none',
  },
  /** Wins over `listPageTableSx` when MuiTable uses listPageDensity. */
  '& .list-page-table .MuiTableHead-root .MuiTableCell-root, & .list-page-table .MuiTableHead-root .MuiTableCell-sizeSmall':
    {
      px: 2.5,
      py: 2.25,
      minHeight: 52,
      color: 'primary.main',
      bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
      borderBottomColor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.2),
    },
  '& .MuiTableHead-root .MuiTableSortLabel-root': {
    'color': 'primary.main',
    '&:hover': {
      color: 'primary.dark',
    },
    '&.Mui-active': {
      color: 'primary.main',
    },
  },
  '& .MuiTableHead-root .MuiTableCell-root:first-of-type': {
    pl: 2.5,
  },
  '& .MuiTableHead-root .MuiTableCell-root:last-of-type': {
    pr: 2.5,
  },
  '& .MuiTableBody-root .MuiTableCell-root': {
    px: 2.5,
    py: 1.35,
    fontSize: 14,
    fontWeight: 400,
    borderBottom: '1px solid',
    borderBottomColor: 'divider',
  },
  '& .MuiTableBody-root .MuiTableCell-root:first-of-type': {
    pl: 2.5,
  },
  '& .MuiTableBody-root .MuiTableCell-root:last-of-type': {
    pr: 2.5,
  },
  '& .MuiTableBody-root .MuiTableRow-root': {
    'transition': (theme) =>
      theme.transitions.create(['background-color'], {
        duration: theme.transitions.duration.shorter,
      }),
    '&:hover': {
      bgcolor: (theme) =>
        theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[50],
    },
  },
  '& .MuiTableBody-root .MuiTableRow-root:last-of-type .MuiTableCell-root': {
    borderBottom: 'none',
  },
  '& .MuiTablePagination-root': {
    width: 1,
    borderTop: '1px solid',
    borderTopColor: 'divider',
  },
  '& .MuiTablePagination-toolbar': {
    px: 2.5,
    minHeight: 52,
  },
};

/** Table shell inside a flush card (tabs + table share one bordered surface). */
export const listPageTableShellEmbeddedSx: SxProps<Theme> = {
  'width': 1,
  '& .MuiTableContainer-root': {
    width: 1,
    border: 'none',
    borderRadius: 0,
    overflow: 'hidden',
    bgcolor: 'background.paper',
    boxShadow: 'none',
  },
  '& .MuiTable-root': {
    width: 1,
  },
  '& .MuiTableCell-root': {
    borderLeft: 'none',
    borderRight: 'none',
  },
  '& .MuiTableHead-root .MuiTableCell-root': {
    px: 2.5,
    py: 2.25,
    minHeight: 52,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: 'primary.main',
    bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
    borderBottom: '1px solid',
    borderBottomColor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.2),
    borderTop: 'none',
  },
  '& .list-page-table .MuiTableHead-root .MuiTableCell-root, & .list-page-table .MuiTableHead-root .MuiTableCell-sizeSmall':
    {
      px: 2.5,
      py: 2.25,
      minHeight: 52,
      color: 'primary.main',
      bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
      borderBottomColor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.2),
    },
  '& .MuiTableHead-root .MuiTableSortLabel-root': {
    'color': 'primary.main',
    '&:hover': {
      color: 'primary.dark',
    },
    '&.Mui-active': {
      color: 'primary.main',
    },
  },
  '& .MuiTableHead-root .MuiTableCell-root:first-of-type': {
    pl: 2.5,
  },
  '& .MuiTableHead-root .MuiTableCell-root:last-of-type': {
    pr: 2.5,
  },
  '& .MuiTableBody-root .MuiTableCell-root': {
    px: 2.5,
    py: 1.35,
    fontSize: 14,
    fontWeight: 400,
    borderBottom: '1px solid',
    borderBottomColor: 'divider',
  },
  '& .MuiTableBody-root .MuiTableCell-root:first-of-type': {
    pl: 2.5,
  },
  '& .MuiTableBody-root .MuiTableCell-root:last-of-type': {
    pr: 2.5,
  },
  '& .MuiTableBody-root .MuiTableRow-root': {
    'transition': (theme) =>
      theme.transitions.create(['background-color'], {
        duration: theme.transitions.duration.shorter,
      }),
    '&:hover': {
      bgcolor: (theme) =>
        theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[50],
    },
  },
  '& .MuiTableBody-root .MuiTableRow-root:last-of-type .MuiTableCell-root': {
    borderBottom: 'none',
  },
  '& .MuiTablePagination-root': {
    width: 1,
    borderTop: '1px solid',
    borderTopColor: 'divider',
  },
  '& .MuiTablePagination-toolbar': {
    px: 2.5,
    minHeight: 52,
  },
};

export const listPageTableActionsSx: SxProps<Theme> = {
  '& .MuiButton-root': {
    borderRadius: `${LIST_PAGE_BORDER_RADIUS}px`,
    fontSize: 13,
    fontWeight: 600,
    textTransform: 'none',
    minHeight: 36,
    px: 1.75,
  },
};
