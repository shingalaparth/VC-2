import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const CampaignsListPage = lazy(
  () => import('src/pages/dashboard/campaign/list/campaigns-list-page')
);
const CampaignCreatePage = lazy(
  () => import('src/pages/dashboard/campaign/create/campaign-create-page')
);
const CampaignDetailPage = lazy(
  () => import('src/pages/dashboard/campaign/detail/campaign-detail-page')
);

export const dashboardCampaignRouter = {
  children: [
    { path: paths.dashboard.campaign.list, element: <CampaignsListPage /> },
    { path: paths.dashboard.campaign.new, element: <CampaignCreatePage /> },
    { path: paths.dashboard.campaign.details(':campaignId'), element: <CampaignDetailPage /> },
  ],
};
