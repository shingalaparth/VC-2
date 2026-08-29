import { Box, TableCell, TableSortLabel } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { MuiTableCellProps } from './interface';

export const MuiTableCell = ({
  children,
  tableSort,
  column,
  order,
  orderBy,
  createSortHandler,
  align,
  ...rest
}: MuiTableCellProps) => {
  const headAlign = align ?? column.headAlign ?? 'center';

  const isSortable = column.sortable !== false && column.key !== 'actions';

  if (!isSortable) {
    return (
      <TableCell
        {...rest}
        align={headAlign}
      >
        {children}
      </TableCell>
    );
  }

  return (
    <TableCell
      {...rest}
      align={headAlign}
    >
      <TableSortLabel
        active={orderBy === column.key}
        direction={orderBy === column.key ? order : 'asc'}
        onClick={createSortHandler(column.key)}
      >
        {orderBy === column.key ? (
          <Box
            component='span'
            sx={visuallyHidden}
          >
            {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
          </Box>
        ) : null}
        {children}
      </TableSortLabel>
    </TableCell>
  );
};
