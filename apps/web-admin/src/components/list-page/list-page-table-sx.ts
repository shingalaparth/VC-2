import type { SxProps, Theme } from '@mui/material/styles';

/** Table container: sits inside `FormPageSurface` without double borders. */
export const listPageTableContainerSx: SxProps<Theme> = {
  border: 'none',
  borderRadius: 0,
  overflow: 'hidden',
  bgcolor: 'transparent',
  boxShadow: 'none',
};

/**
 * Compact list table: tight body rows, list-style header.
 * Apply to `<Table sx={...} />` via MuiTable `listPageDensity`.
 */
export const listPageTableSx: SxProps<Theme> = {
  'borderCollapse': 'collapse',
  '& .MuiTableCell-root': {
    borderLeft: 'none',
    borderRight: 'none',
  },
  '& .MuiTableHead-root .MuiTableCell-root': {
    py: 1.25,
    px: 2,
    typography: 'caption',
    fontWeight: 600,
    color: 'text.secondary',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    lineHeight: 1.25,
    bgcolor: (theme) =>
      theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[50],
    borderTop: 'none',
    borderBottom: '1px solid',
    borderBottomColor: 'divider',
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
  '& .MuiTableBody-root .MuiTableCell-root': {
    py: 1.25,
    px: 2,
    borderBottom: '1px solid',
    borderBottomColor: 'divider',
  },
  '& .MuiTableBody-root .MuiTableRow-root:last-of-type .MuiTableCell-root': {
    borderBottom: 'none',
  },
  '& .MuiTableSortLabel-root': {
    '&:hover': { color: 'text.primary' },
  },
};
