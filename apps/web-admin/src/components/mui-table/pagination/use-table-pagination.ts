import { useEffect, useState } from 'react';
import { MuiTablePagination } from '../interface';
import {
  DEFAULT_ROWS_PER_PAGE_LIST,
  DEFAULT_SELECTED_ROWS_PER_PAGE,
} from 'src/components/mui-table/constant';

export const useTablePagination = (
  initialPagination: MuiTablePagination = { rowPerPage: DEFAULT_SELECTED_ROWS_PER_PAGE, count: 5 },
  size: number = DEFAULT_SELECTED_ROWS_PER_PAGE
) => {
  const [paginationData, setPaginationData] = useState({
    count: size ? size : initialPagination?.rowPerPage || DEFAULT_SELECTED_ROWS_PER_PAGE,
    limit: initialPagination?.rowPerPage || DEFAULT_SELECTED_ROWS_PER_PAGE,
    page: 0,
    rowsPerPageOptions: Array.from(
      new Set([...DEFAULT_ROWS_PER_PAGE_LIST, initialPagination.rowPerPage])
    ).sort((a, b) => (a && b ? a - b : 0)) as number[],
  });

  const goToNextPage = () => {
    const { page = 1 } = paginationData;
    setPaginationData({ ...paginationData, page: page + 1 });
  };

  const goToPrevPage = () => {
    const { page = 1 } = paginationData;

    if (page === 1) {
      return;
    }

    setPaginationData({ ...paginationData, page: page - 1 });
  };

  const goToPage = (page: number) => {
    const { count } = paginationData;

    if (page >= 0 && page < count) {
      setPaginationData({ ...paginationData, page });
    }
  };

  const changeRowPerPage = (numberOfRowsToShow: number) => {
    if (
      numberOfRowsToShow &&
      paginationData.rowsPerPageOptions.some((item) => item === numberOfRowsToShow)
    ) {
      setPaginationData({ ...paginationData, limit: numberOfRowsToShow });
    }
  };

  useEffect(() => {
    if (size && size !== paginationData.count) {
      setPaginationData({ ...paginationData, count: size });
    }
  }, [size]);

  return {
    ...paginationData,
    goToNextPage,
    goToPrevPage,
    goToPage,
    changeRowPerPage,
  };
};
