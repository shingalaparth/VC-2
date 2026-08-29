import type { CreateTextToSpeechDto, EditTextToSpeechDto } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const TextToSpeechService = {
  create: async (item: CreateTextToSpeechDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.TEXT_TO_SPEECH.create(),
      method: 'POST',
      body: { ...item },
    });
  },
  edit: async (item: EditTextToSpeechDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.TEXT_TO_SPEECH.edit(item.id),
      method: 'PUT',
      body: { ...item },
    });
  },
  getById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.TEXT_TO_SPEECH.getById(id),
      method: 'GET',
    });
  },
  getAll: async () => {
    return await ServiceHandler({
      url: ServiceEndpoints.TEXT_TO_SPEECH.getAll(),
      method: 'GET',
    });
  },
  deleteById: async (id: string) => {
    return await ServiceHandler({
      url: ServiceEndpoints.TEXT_TO_SPEECH.deleteById(id),
      method: 'DELETE',
    });
  },
};
