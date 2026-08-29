import type { PaginatedSchema, UserSchemaType } from '@repo/shared';
import type { CreateUserDto, EditUserDto } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const UserService = {
  create: async (user: CreateUserDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.USERS.create(),
      method: 'POST',
      body: { ...user },
    });
  },
  edit: async (user: EditUserDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.USERS.edit(user.id),
      method: 'PUT',
      body: { ...user },
    });
  },
  getById: async (id: string | number) => {
    return await ServiceHandler<UserSchemaType>({
      url: ServiceEndpoints.USERS.getById(id),
      method: 'GET',
    });
  },
  getCurrentUser: async () => {
    return await ServiceHandler<UserSchemaType>({
      url: ServiceEndpoints.USERS.getCurrentUser(),
      method: 'GET',
    });
  },
  getAll: async () => {
    return await ServiceHandler<UserSchemaType[]>({
      url: ServiceEndpoints.USERS.getAll(),
      method: 'GET',
    });
  },
  getAllInPagination: async (filters: { [key: string]: string | number | boolean | Date }) => {
    return await ServiceHandler<PaginatedSchema<UserSchemaType>>({
      url: ServiceEndpoints.USERS.getAll(),
      method: 'GET',
      params: filters,
    });
  },
  deleteById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.USERS.deleteById(id),
      method: 'DELETE',
    });
  },
};
