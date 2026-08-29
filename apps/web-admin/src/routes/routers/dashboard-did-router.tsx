import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const DIDListPage = lazy(
  () => import('src/pages/dashboard/direct-inward-dialing/list/direct-inward-dialing-list-page')
);
const DIDCreateNewPage = lazy(
  () => import('src/pages/dashboard/direct-inward-dialing/create/direct-inward-dialing-create-page')
);
const DIDEditPage = lazy(
  () => import('src/pages/dashboard/direct-inward-dialing/edit/direct-inward-dialing-edit-page')
);

export const dashboardDidRouter = {
  children: [
    {
      path: paths.dashboard.did.list,
      element: <DIDListPage />,
    },
    {
      path: paths.dashboard.did.new,
      element: <DIDCreateNewPage />,
    },
    {
      path: paths.dashboard.did.edit(':id'),
      element: <DIDEditPage />,
    },
  ],
};
