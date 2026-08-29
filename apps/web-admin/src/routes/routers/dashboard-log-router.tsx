import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const LogListPage = lazy(() => import('src/pages/dashboard/log/list/log-list-page'));

export const dashboardLogsRouter = {
  children: [
    {
      path: paths.dashboard.logs.list,
      element: <LogListPage />,
    },
  ],
};
