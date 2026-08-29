import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const AgentFunctionListPage = lazy(
  () => import('src/pages/dashboard/agent-function/list/agent-functions-list-page')
);
const AgentFunctionCreateNewPage = lazy(
  () => import('src/pages/dashboard/agent-function/create/agent-functions-create-page')
);

export const dashboardAgentFunctionRouter = {
  children: [
    {
      path: paths.dashboard.agentFunction.list,
      element: <AgentFunctionListPage />,
    },
    {
      path: paths.dashboard.agentFunction.new,
      element: <AgentFunctionCreateNewPage />,
    },
  ],
};
