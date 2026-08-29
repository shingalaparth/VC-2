import { SxProps, TableCellProps, TableSortLabelProps, Theme } from '@mui/material';
import { ReactNode } from 'react';
import { JSXRenderableArray } from 'src/types/global-interfaces';

export interface MuiTableColumnsExtraSchema<T> {
  render?: ({ record }: { record: T }) => JSX.Element | ReactNode | string | number | boolean;
  hideOnMobile?: boolean;
  renderType?: 'date-time' | 'date-time-2l' | 'url' | 'default';
  sortable?: boolean;
  headAlign?: 'right' | 'left' | 'center';
  cellAlign?: 'right' | 'left' | 'center';
}

export type MuiTableColumnsSchema<T = any> = JSXRenderableArray<MuiTableColumnsExtraSchema<T>>;

export interface MuiTablePagination {
  rowPerPage?: number;
  count?: number;
}

export interface MuiTaleOptions {
  size?: 'small' | 'medium';
  pagination?: MuiTablePagination | undefined;
  /** Tighter rows + list-style header; reuses `list-page-table-sx` for other screens later. */
  listPageDensity?: boolean;
}

export interface MuiTableProps<T = any, K = any> {
  data: T[];
  columns: MuiTableColumnsSchema<K>;
  options?: MuiTaleOptions;
}

export type MuiTableGroupActionsSchema<T = any> = JSXRenderableArray<{
  divider?: boolean;
  sx?: SxProps<Theme>;
  handler: (params: { record: T }) => void;
  isDisabled?: (params: { record: T }) => boolean;
  isHidden?: (params: { record: T }) => boolean;
}>;

export interface MuiTableCellProps extends TableCellProps {
  tableSort?: TableSortLabelProps;
  column: any;
  order?: Order;
  orderBy?: string;
  createSortHandler?: any;
}

export type Order = 'asc' | 'desc';
