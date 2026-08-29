import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const AgentListPage = lazy(() => import('src/pages/dashboard/agents/list/agents-list-page'));
const AgentCreateNewPage = lazy(
  () => import('src/pages/dashboard/agents/create/agent-create-page')
);
const AgentEditPage = lazy(() => import('src/pages/dashboard/agents/edit/agent-edit-page'));
const InitiateCallPage = lazy(
  () => import('src/pages/dashboard/agents/initiate-call/initiate-call-page')
);

export const dashboardAgentRouter = {
  children: [
    {
      path: paths.dashboard.agent.list,
      element: <AgentListPage />,
    },
    {
      path: paths.dashboard.agent.new,
      element: <AgentCreateNewPage />,
    },
    {
      path: paths.dashboard.agent.edit(':agentId'),
      element: <AgentEditPage />,
    },
    {
      path: paths.dashboard.agent.initiateCall(':agentId'),
      element: <InitiateCallPage />,
    },
  ],
};
