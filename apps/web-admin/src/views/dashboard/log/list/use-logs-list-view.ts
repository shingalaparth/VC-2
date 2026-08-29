import { useGelAllLogQuery } from 'src/queries';

export const useLogsListView = () => {
  const { data: logs } = useGelAllLogQuery();

  return {
    logs,
  };
};
