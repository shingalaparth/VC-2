import type { CreateSpeechToTextDto, EditSpeechToTextDto } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const LogService = {
  create: async (item: CreateSpeechToTextDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.LOG.create(),
      method: 'POST',
      body: { ...item },
    });
  },
  edit: async (item: EditSpeechToTextDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.LOG.edit(item.id),
      method: 'PUT',
      body: { ...item },
    });
  },
  getById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.LOG.getById(id),
      method: 'GET',
    });
  },
  getAll: async () => {
    return await ServiceHandler({
      url: ServiceEndpoints.LOG.getAll(),
      method: 'GET',
    });
  },
  deleteById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.LOG.deleteById(id),
      method: 'DELETE',
    });
  },
};
