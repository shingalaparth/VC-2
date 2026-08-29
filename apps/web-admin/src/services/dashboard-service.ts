import type { DashboardOverviewModel } from 'src/models/dashboard-model';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const DashboardService = {
  getOverview: async () => {
    return await ServiceHandler<DashboardOverviewModel>({
      url: ServiceEndpoints.DASHBOARD.overview(),
      method: 'GET',
    });
  },
};
