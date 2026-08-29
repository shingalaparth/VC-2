import { useToast } from '@repo/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import type {
  CreateDirectInwardDialingDto,
  DirectInwardDialingModel,
  EditDirectInwardDialingDto,
} from 'src/models';
import { DirectInwardDialingService } from 'src/services';

export const useCreateDirectInwardDialingMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-direct-inward-dialing'],
    mutationFn: async (DirectInwardDialing: CreateDirectInwardDialingDto) => {
      const response = await DirectInwardDialingService.create(DirectInwardDialing);

      return !response ? undefined : response.data;
    },
    onSuccess: () => {
      addToast({ message: 'New direct-inward-dialing model created', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useEditDirectInwardDialingMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['edit-direct-inward-dialing'],
    mutationFn: async (DirectInwardDialing: EditDirectInwardDialingDto) => {
      await DirectInwardDialingService.edit(DirectInwardDialing);
    },
    onSuccess: () => {
      addToast({
        message: 'direct-inward-dialing updated successfully',
        variant: 'success',
      });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useGetAllDirectInwardDialingQuery = () => {
  return useQuery({
    queryKey: ['get-all-direct-inward-dialing'],
    queryFn: async () => {
      const response = await DirectInwardDialingService.getAll();

      return !response ? undefined : (response.data as DirectInwardDialingModel[]);
    },
  });
};

export const useGetDirectInwardDialingByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-direct-inward-dialing-by-id', id],
    queryFn: async () => {
      const response = await DirectInwardDialingService.getById(id);

      return !response ? undefined : (response.data as DirectInwardDialingModel);
    },
  });
};

export const useDeleteDirectInwardDialingMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['delete-direct-inward-dialing'],
    mutationFn: async (id: string) => {
      await DirectInwardDialingService.deleteById(id);
    },
    onSuccess: () => {
      addToast({
        message: 'direct-inward-dialing deleted successfully',
        variant: 'success',
      });
    },
    onError: (error) => {
      addToast({ message: error.message, variant: 'error' });
    },
  });
};
