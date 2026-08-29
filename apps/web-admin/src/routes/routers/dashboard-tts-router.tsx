import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const TTSListPage = lazy(
  () => import('src/pages/dashboard/text-to-speech/list/text-to-speech-list-page')
);
const TTSCreateNewPage = lazy(
  () => import('src/pages/dashboard/text-to-speech/create/text-to-speech-create-page')
);
const TTSEditPage = lazy(
  () => import('src/pages/dashboard/text-to-speech/edit/text-to-speech-edit-page')
);

export const dashboardTtsRouter = {
  children: [
    {
      path: paths.dashboard.tts.list,
      element: <TTSListPage />,
    },
    {
      path: paths.dashboard.tts.new,
      element: <TTSCreateNewPage />,
    },
    {
      path: paths.dashboard.tts.edit(':id'),
      element: <TTSEditPage />,
    },
  ],
};
