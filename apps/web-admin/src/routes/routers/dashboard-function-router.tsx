import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const FunctionListPage = lazy(
  () => import('src/pages/dashboard/function/list/functions-list-page')
);
const FunctionCreateNewPage = lazy(
  () => import('src/pages/dashboard/function/create/function-create-page')
);
const FunctionEditPage = lazy(() => import('src/pages/dashboard/function/edit/function-edit-page'));

export const dashboardFunctionRouter = {
  children: [
    {
      path: paths.dashboard.functions.list,
      element: <FunctionListPage />,
    },
    {
      path: paths.dashboard.functions.new,
      element: <FunctionCreateNewPage />,
    },
    {
      path: paths.dashboard.functions.edit(':id'),
      element: <FunctionEditPage />,
    },
  ],
};
