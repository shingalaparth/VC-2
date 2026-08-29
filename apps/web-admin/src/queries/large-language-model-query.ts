import { useToast } from '@repo/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import type {
  CreateLargeLanguageModelDto,
  EditLargeLanguageModelDto,
  LargeLanguageModelModel,
} from 'src/models';
import { LargeLanguageModelService } from 'src/services';

export const useCreateLargeLanguageModelMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-large-language-model'],
    mutationFn: async (LargeLanguageModel: CreateLargeLanguageModelDto) => {
      const response = await LargeLanguageModelService.create(LargeLanguageModel);

      return !response ? undefined : response.data;
    },
    onSuccess: () => {
      addToast({ message: 'New large-language-model model created', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useEditLargeLanguageModelMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['edit-large-language-model'],
    mutationFn: async (LargeLanguageModel: EditLargeLanguageModelDto) => {
      await LargeLanguageModelService.edit(LargeLanguageModel);
    },
    onSuccess: () => {
      addToast({ message: 'large-language-model updated successfully', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useGetAllLargeLanguageModelQuery = () => {
  return useQuery({
    queryKey: ['get-all-large-language-model'],
    queryFn: async () => {
      const { data } = await LargeLanguageModelService.getAll();

      return !data ? undefined : (data as LargeLanguageModelModel[]);
    },
  });
};

export const useGetLargeLanguageModelByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-large-language-model-by-id', id],
    queryFn: async () => {
      const response = await LargeLanguageModelService.getById(id);

      return !response ? undefined : (response.data as LargeLanguageModelModel);
    },
  });
};

export const useDeleteLargeLanguageModelMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['get-all-large-language-model'],
    mutationFn: async (id: string) => {
      await LargeLanguageModelService.deleteById(id);
    },
    onSuccess: () => {
      addToast({ message: 'large-language-model deleted successfully', variant: 'success' });
    },
    onError: (error) => {
      addToast({ message: error.message, variant: 'error' });
    },
  });
};
