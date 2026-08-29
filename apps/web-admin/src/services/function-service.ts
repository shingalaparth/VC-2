import type { CreateFunctionDto, EditFunctionDto } from 'src/models/dto/function-dto';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const FunctionService = {
  create: async (record: CreateFunctionDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.FUNCTIONS.create(),
      method: 'POST',
      body: { ...record },
    });
  },
  edit: async (record: EditFunctionDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.FUNCTIONS.edit(record.id),
      method: 'PUT',
      body: { ...record },
    });
  },
  getById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.FUNCTIONS.getById(id),
      method: 'GET',
    });
  },
  getAll: async () => {
    return await ServiceHandler({
      url: ServiceEndpoints.FUNCTIONS.getAll(),
      method: 'GET',
    });
  },
  deleteById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.FUNCTIONS.deleteById(id),
      method: 'DELETE',
    });
  },
};
