import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const PodLogsPage = lazy(() => import('src/pages/dashboard/pod-logs/pod-logs-page'));

export const dashboardPodLogsRouter = {
  children: [
    {
      path: paths.dashboard.podLogs.root,
      element: <PodLogsPage />,
    },
  ],
};
