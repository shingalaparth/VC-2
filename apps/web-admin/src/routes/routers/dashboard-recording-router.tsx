import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const RecordingListPage = lazy(
  () => import('src/pages/dashboard/recordings/list/recordings-list-page')
);

export const dashboardRecordingRouter = {
  children: [
    {
      path: paths.dashboard.recordings.list,
      element: <RecordingListPage />,
    },
  ],
};
