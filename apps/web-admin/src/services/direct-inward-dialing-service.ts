import type { CreateDirectInwardDialingDto, EditDirectInwardDialingDto } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const DirectInwardDialingService = {
  create: async (item: CreateDirectInwardDialingDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.DIRECT_INWARD_DIALING.create(),
      method: 'POST',
      body: { ...item },
    });
  },
  edit: async (item: EditDirectInwardDialingDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.DIRECT_INWARD_DIALING.edit(item.id),
      method: 'PUT',
      body: { ...item },
    });
  },
  getById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.DIRECT_INWARD_DIALING.getById(id),
      method: 'GET',
    });
  },
  getAll: async () => {
    return await ServiceHandler({
      url: ServiceEndpoints.DIRECT_INWARD_DIALING.getAll(),
      method: 'GET',
    });
  },
  deleteById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.DIRECT_INWARD_DIALING.deleteById(id),
      method: 'DELETE',
    });
  },
};
