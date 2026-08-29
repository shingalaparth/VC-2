import type { CreateLargeLanguageModelDto, EditLargeLanguageModelDto } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const LargeLanguageModelService = {
  create: async (item: CreateLargeLanguageModelDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.LARGE_LANGUAGE_MODEL.create(),
      method: 'POST',
      body: { ...item },
    });
  },
  edit: async (item: EditLargeLanguageModelDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.LARGE_LANGUAGE_MODEL.edit(item.id),
      method: 'PUT',
      body: { ...item },
    });
  },
  getById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.LARGE_LANGUAGE_MODEL.getById(id),
      method: 'GET',
    });
  },
  getAll: async () => {
    return await ServiceHandler({
      url: ServiceEndpoints.LARGE_LANGUAGE_MODEL.getAll(),
      method: 'GET',
    });
  },
  deleteById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.LARGE_LANGUAGE_MODEL.deleteById(id),
      method: 'DELETE',
    });
  },
};
