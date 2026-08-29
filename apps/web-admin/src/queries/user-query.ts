import type { UserSchemaType } from '@repo/shared';
import { useToast } from '@repo/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { CreateUserDto, EditUserDto } from 'src/models';
import { UserService } from 'src/services/user-service';

export const useCreateUserMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-user'],
    mutationFn: async (user: CreateUserDto) => {
      await UserService.create(user);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'User created', variant: 'success' });
    },
  });
};

export const useEditUserMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['edit-user'],
    mutationFn: async (user: EditUserDto) => {
      await UserService.edit(user);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'User updated', variant: 'success' });
    },
  });
};

export const useGetUsersByFilterQuery = (filters: {
  [key: string]: string | number | boolean | Date;
}) => {
  return useQuery({
    queryKey: ['get-all-users', filters],
    queryFn: async (): Promise<{ total: number; users: UserSchemaType[] }> => {
      const { ok, data } = await UserService.getAllInPagination(filters);

      if (!ok || !data) {
        return {
          total: 0,
          users: [],
        };
      }

      // TODO: we need pagination support on API side
      const users = data as unknown as UserSchemaType[];

      return { total: data.total, users };
    },
  });
};

export const useGetUserByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-user-by-id', id],
    queryFn: async () => {
      const { ok, data } = await UserService.getById(id);

      if (!ok || !data) {
        return {} as UserSchemaType;
      }

      return data;
    },
  });
};

export const useGetCurrentUserQuery = () => {
  return useQuery({
    queryKey: ['get-current-user'],
    queryFn: async () => {
      const { data, ok } = await UserService.getCurrentUser();

      if (!data || !ok) {
        return {} as UserSchemaType;
      }

      return data;
    },
  });
};

export const useDeleteUserMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['delete-user'],
    mutationFn: async (id: string) => {
      await UserService.deleteById(id);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'User deleted successfully', variant: 'success' });
    },
  });
};
