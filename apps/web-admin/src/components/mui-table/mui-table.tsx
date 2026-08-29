import {
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { Term } from 'src/components/term/term';
import { useMobile } from 'src/hooks/use-mobile';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { MuiTableColumnsExtraSchema, MuiTableProps, Order } from './interface';
import { MuiTableCell } from './mui-table-cell';
import { DefaultTablePagination } from './pagination/default-table-pagination';
import { useTablePagination } from './pagination/use-table-pagination';
import { MuiTableUrlRenderer } from './renderer/mui-table-url-renderer';
import { DEFAULT_SELECTED_ROWS_PER_PAGE } from 'src/components/mui-table/constant';
import {
  listPageClasses,
  listPageTableContainerSx,
  listPageTableSx,
} from 'src/components/list-page';

export const MuiTable = ({ data = [], columns, options: optionsProp }: MuiTableProps) => {
  const options = {
    size: 'medium' as const,
    pagination: { rowPerPage: DEFAULT_SELECTED_ROWS_PER_PAGE },
    listPageDensity: true,
    ...optionsProp,
  };

  const { isMobile } = useMobile();
  const { count, goToPage, changeRowPerPage, limit, page, rowsPerPageOptions } = useTablePagination(
    options.pagination,
    data?.length
  );
  const [order, setOrder] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<string>(columns[0]?.key || '');

  const onRequestSort = (_: React.MouseEvent<unknown>, property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const createSortHandler = (property: string) => (event: React.MouseEvent<unknown>) => {
    onRequestSort(event, property);
  };

  const filterColumns = (column: MuiTableColumnsExtraSchema<any>) => {
    if (!isMobile) {
      return true;
    }

    return !(column.hideOnMobile === true);
  };

  function descendingComparator<T>(a: T, b: T, orderBy: keyof T) {
    if (b[orderBy] < a[orderBy]) {
      return -1;
    }
    if (b[orderBy] > a[orderBy]) {
      return 1;
    }
    return 0;
  }

  function getComparator<Key extends keyof any>(
    order: Order,
    orderBy: Key
  ): (a: { [key in Key]: number | string }, b: { [key in Key]: number | string }) => number {
    return order === 'desc'
      ? (a, b) => descendingComparator(a, b, orderBy)
      : (a, b) => -descendingComparator(a, b, orderBy);
  }

  // Since 2020 all major browsers ensure sort stability with Array.prototype.sort().
  // stableSort() brings sort stability to non-modern browsers (notably IE11). If you
  // only support modern browsers you can replace stableSort(exampleArray, exampleComparator)
  // with exampleArray.slice().sort(exampleComparator)
  function stableSort<T>(array: readonly T[], comparator: (a: T, b: T) => number) {
    const stabilizedThis = array.map((el, index) => [el, index] as [T, number]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) {
        return order;
      }
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  }

  const visibleRows = useMemo(
    () => stableSort(data, getComparator(order, orderBy)).slice(page * limit, page * limit + limit),
    [order, orderBy, page, limit, data]
  );

  const listDensity = options.listPageDensity === true;

  return (
    <TableContainer sx={listDensity ? listPageTableContainerSx : undefined}>
      <Table
        className={listDensity ? listPageClasses.table : undefined}
        size={listDensity ? 'small' : options.size || 'medium'}
        sx={listDensity ? listPageTableSx : undefined}
      >
        <TableHead>
          <TableRow
            sx={
              listDensity
                ? undefined
                : {
                    backgroundColor: 'background.paper',
                  }
            }
          >
            {columns.filter(filterColumns).map((column: any, index: number) => {
              return (
                <MuiTableCell
                  key={`table-header-column-${index}-${column.key}`}
                  align={listDensity ? column.headAlign || 'left' : 'left'}
                  column={column}
                  order={order}
                  orderBy={orderBy}
                  createSortHandler={createSortHandler}
                >
                  {listDensity ? (
                    <Term>{column.label()}</Term>
                  ) : (
                    <Term transform='uppercase:first-letter'>{column.label()}</Term>
                  )}
                </MuiTableCell>
              );
            })}
          </TableRow>
        </TableHead>

        <TableBody>
          {visibleRows?.map((row, rowIndex) => {
            return (
              <TableRow key={`table-body-row-${rowIndex}`}>
                {columns.filter(filterColumns).map((column: any, columnIndex: number) => {
                  const {
                    renderType = 'default',
                    render = () => row[column.key as keyof typeof row],
                  } = column;

                  const bodyAlign = listDensity
                    ? column.cellAlign ?? 'left'
                    : column.cellAlign || 'left';

                  switch (renderType) {
                    case 'date-time':
                      return (
                        <TableCell align={bodyAlign}>
                          <Typography
                            fontSize={'inherit'}
                            fontWeight={400}
                          >
                            {dateTimeHelper().format(render({ record: row }) as string)}
                          </Typography>
                        </TableCell>
                      );
                    case 'date-time-2l':
                      return (
                        <TableCell align={bodyAlign}>
                          <Stack alignItems={listDensity ? 'flex-start' : 'center'}>
                            <Typography
                              fontSize={'inherit'}
                              fontWeight={400}
                            >
                              {dateTimeHelper().format(render({ record: row }) as string)}
                            </Typography>
                            <Typography
                              variant={'caption'}
                              color={'textDisabled'}
                            >
                              {dateTimeHelper().format(
                                render({ record: row }) as string,
                                'HH:mm:ss'
                              )}
                            </Typography>
                          </Stack>
                        </TableCell>
                      );
                    case 'url':
                      return (
                        <TableCell
                          key={`table-body-cell-r${rowIndex}-c${columnIndex}-${column.key}`}
                          align={bodyAlign}
                        >
                          <MuiTableUrlRenderer url={render({ record: row }) as string} />
                        </TableCell>
                      );
                    default:
                      return (
                        <TableCell
                          key={`table-body-cell-r${rowIndex}-c${columnIndex}-${column.key}`}
                          align={bodyAlign}
                        >
                          {render({ record: row })}
                        </TableCell>
                      );
                  }
                })}
              </TableRow>
            );
          })}
          {data.length === 0 && (
            <TableRow>
              <TableCell
                align={'center'}
                colSpan={columns.length}
              >
                <Typography
                  py={2}
                  textAlign={'center'}
                  variant='body2'
                  color={'text.secondary'}
                >
                  Nothing to show
                </Typography>
              </TableCell>
            </TableRow>
          )}
        </TableBody>

        {options?.pagination && (
          <TableFooter>
            <TableRow>
              <TablePagination
                rowsPerPageOptions={rowsPerPageOptions}
                colSpan={12}
                count={count || 10}
                rowsPerPage={
                  rowsPerPageOptions?.includes(limit) ? limit : DEFAULT_SELECTED_ROWS_PER_PAGE
                }
                page={page}
                onPageChange={(_, b) => goToPage(b)}
                onRowsPerPageChange={(event) => {
                  if (event && event?.target && event?.target?.value) {
                    changeRowPerPage(+event.target.value as unknown as number);
                  }
                }}
                ActionsComponent={DefaultTablePagination}
              />
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </TableContainer>
  );
};
