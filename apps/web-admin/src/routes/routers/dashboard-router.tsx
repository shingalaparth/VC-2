import { AdminGuard } from 'src/auth/guard';
import { DashboardLayout } from 'src/layouts/dashboard';
import { lazy } from 'react';
import { paths } from 'src/routes/paths';
import { dashboardAgentFunctionRouter } from 'src/routes/routers/dashboard-agent-function-router';
import { dashboardAgentRouter } from 'src/routes/routers/dashboard-agent-router';
import { dashboardCampaignRouter } from 'src/routes/routers/dashboard-campaign-router';
import { dashboardDidRouter } from 'src/routes/routers/dashboard-did-router';
import { dashboardFunctionRouter } from 'src/routes/routers/dashboard-function-router';
import { dashboardLlmRouter } from 'src/routes/routers/dashboard-llm-router';
import { dashboardLogsRouter } from 'src/routes/routers/dashboard-log-router';
import { dashboardPodLogsRouter } from 'src/routes/routers/dashboard-pod-logs-router';
import { dashboardRecordingRouter } from 'src/routes/routers/dashboard-recording-router';
import { dashboardSttRouter } from 'src/routes/routers/dashboard-stt-router';
import { dashboardTtsRouter } from 'src/routes/routers/dashboard-tts-router';
import { dashboardUserRouter } from 'src/routes/routers/dashboard-user-router';

const DashboardOverviewPage = lazy(
  () => import('src/pages/dashboard/overview/dashboard-overview-page')
);

export const dashboardRouter = {
  path: paths.dashboard.root,
  element: <DashboardLayout />,
  children: [
    { index: true, element: <DashboardOverviewPage /> },
    dashboardAgentRouter,
    dashboardUserRouter,
    dashboardCampaignRouter,
    dashboardRecordingRouter,
    {
      element: <AdminGuard />,
      children: [
        dashboardFunctionRouter,
        dashboardAgentFunctionRouter,
        dashboardLlmRouter,
        dashboardSttRouter,
        dashboardTtsRouter,
        dashboardDidRouter,
        dashboardLogsRouter,
        dashboardPodLogsRouter,
      ],
    },
  ],
};
