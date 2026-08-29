import { useToast } from '@repo/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CampaignContactListModel,
  CampaignDetailModel,
  CampaignListModel,
  CreateCampaignModel,
} from 'src/models/campaign-model';
import type { CampaignContactsParams, CampaignListParams } from 'src/services/campaign-service';
import { CampaignService } from 'src/services/campaign-service';

const EMPTY_CAMPAIGN_LIST: CampaignListModel = { items: [], total: 0 };
const EMPTY_CONTACT_LIST: CampaignContactListModel = { items: [], total: 0 };

export const useGetCampaignsQuery = (params: CampaignListParams) => {
  return useQuery({
    queryKey: ['get-campaigns', params],
    queryFn: async () => {
      const response = await CampaignService.getAll(params);
      const data = response?.data;

      if (Array.isArray(data)) {
        return { items: data, total: data.length } as CampaignListModel;
      }

      return (data ?? EMPTY_CAMPAIGN_LIST) as CampaignListModel;
    },
    placeholderData: (previousData) => previousData,
  });
};

export const useGetCampaignByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-campaign', id],
    queryFn: async () => {
      const response = await CampaignService.getById(id);

      return (response?.data ?? null) as CampaignDetailModel | null;
    },
  });
};

export const useGetCampaignContactsQuery = (id: string, params: CampaignContactsParams) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-campaign-contacts', id, params],
    queryFn: async () => {
      const response = await CampaignService.getContacts(id, params);

      return (response?.data ?? EMPTY_CONTACT_LIST) as CampaignContactListModel;
    },
    placeholderData: (previousData) => previousData,
  });
};

export const useCreateCampaign = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-campaign'],
    mutationFn: async (payload: CreateCampaignModel) => {
      return await CampaignService.create(payload);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useDeleteCampaign = () => {
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['delete-campaign'],
    mutationFn: async (id: string) => {
      return await CampaignService.deleteById(id);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Campaign deleted', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['get-campaigns'] });
    },
  });
};

export const usePauseCampaign = () => {
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['pause-campaign'],
    mutationFn: async (id: string) => {
      return await CampaignService.pause(id);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Campaign paused', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['get-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['get-campaign'] });
    },
  });
};

export const useResumeCampaign = () => {
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['resume-campaign'],
    mutationFn: async (id: string) => {
      return await CampaignService.resume(id);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Campaign resumed', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['get-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['get-campaign'] });
    },
  });
};
