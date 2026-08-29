import type {
  CampaignContactListModel,
  CampaignDetailModel,
  CampaignListModel,
  CreateCampaignModel,
} from 'src/models/campaign-model';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export type CampaignListParams = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
};

export type CampaignContactsParams = {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
};

export const CampaignService = {
  create: async (payload: CreateCampaignModel) => {
    return await ServiceHandler({
      url: ServiceEndpoints.CAMPAIGNS.create(),
      method: 'POST',
      body: payload,
    });
  },

  getAll: async (params?: CampaignListParams) => {
    return await ServiceHandler<CampaignListModel>({
      url: ServiceEndpoints.CAMPAIGNS.getAll(),
      method: 'GET',
      params,
    });
  },

  getById: async (id: string | number) => {
    return await ServiceHandler<CampaignDetailModel>({
      url: ServiceEndpoints.CAMPAIGNS.getById(id),
      method: 'GET',
    });
  },

  getContacts: async (id: string | number, params?: CampaignContactsParams) => {
    return await ServiceHandler<CampaignContactListModel>({
      url: ServiceEndpoints.CAMPAIGNS.getContacts(id),
      method: 'GET',
      params,
    });
  },

  deleteById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.CAMPAIGNS.deleteById(id),
      method: 'DELETE',
    });
  },

  pause: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.CAMPAIGNS.pause(id),
      method: 'POST',
      body: {},
    });
  },

  resume: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.CAMPAIGNS.resume(id),
      method: 'POST',
      body: {},
    });
  },
};
