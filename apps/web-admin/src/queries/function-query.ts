import { useToast } from '@repo/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { CreateFunctionDto, EditFunctionDto } from 'src/models/dto/function-dto';
import type { FunctionModel } from 'src/models/function-model';
import { FunctionService } from 'src/services';

export const useCreateFunctionMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-function'],
    mutationFn: async (value: CreateFunctionDto) => {
      await FunctionService.create(value);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Function created', variant: 'success' });
    },
  });
};

export const useEditFunctionMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['edit-function'],
    mutationFn: async (value: EditFunctionDto) => {
      await FunctionService.edit(value);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Function updated', variant: 'success' });
    },
  });
};

export const useGetAllFunctionsQuery = () => {
  return useQuery({
    queryKey: ['get-all-functions'],
    queryFn: async () => {
      const response = await FunctionService.getAll();

      if (!response) {
        return [];
      }

      return response.data as FunctionModel[];
    },
  });
};

export const useGetFunctionByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-all-function', id],
    queryFn: async () => {
      const response = await FunctionService.getById(id);

      if (!response) {
        return {} as FunctionModel;
      }

      return response.data as FunctionModel;
    },
  });
};

export const useDeleteFunctionMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['delete-function'],
    mutationFn: async (id: string) => {
      await FunctionService.deleteById(id);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Function deleted successfully', variant: 'success' });
    },
  });
};
