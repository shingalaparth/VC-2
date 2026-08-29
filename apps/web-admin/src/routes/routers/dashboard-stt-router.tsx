import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const STTListPage = lazy(
  () => import('src/pages/dashboard/speech-to-text/list/speech-to-text-list-page')
);
const STTCreateNewPage = lazy(
  () => import('src/pages/dashboard/speech-to-text/create/speech-to-text-create-page')
);
const STTEditPage = lazy(
  () => import('src/pages/dashboard/speech-to-text/edit/speech-to-text-edit-page')
);

export const dashboardSttRouter = {
  children: [
    {
      path: paths.dashboard.stt.list,
      element: <STTListPage />,
    },
    {
      path: paths.dashboard.stt.new,
      element: <STTCreateNewPage />,
    },
    {
      path: paths.dashboard.stt.edit(':id'),
      element: <STTEditPage />,
    },
  ],
};
