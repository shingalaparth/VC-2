import { useGetDashboardOverviewQuery } from 'src/queries/dashboard-query';

export function useDashboardOverview() {
  const { data, isFetching, isLoading, isError } = useGetDashboardOverviewQuery();

  return {
    overview: data,
    isFetching,
    isLoading,
    isError,
  };
}
