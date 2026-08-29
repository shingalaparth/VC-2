import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const UserListPage = lazy(() => import('src/pages/dashboard/users/list/users-list-page'));
const UserCreateNewPage = lazy(() => import('src/pages/dashboard/users/create/user-create-page'));
const UserEditPage = lazy(() => import('src/pages/dashboard/users/edit/user-edit-page'));

export const dashboardUserRouter = {
  children: [
    {
      path: paths.dashboard.user.list,
      element: <UserListPage />,
    },
    {
      path: paths.dashboard.user.new,
      element: <UserCreateNewPage />,
    },
    {
      path: paths.dashboard.user.edit(':id'),
      element: <UserEditPage />,
    },
  ],
};
