import type { CreateSpeechToTextDto, EditSpeechToTextDto } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const SpeechToTextService = {
  create: async (item: CreateSpeechToTextDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.SPEECH_TO_TEXT.create(),
      method: 'POST',
      body: { ...item },
    });
  },
  edit: async (item: EditSpeechToTextDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.SPEECH_TO_TEXT.edit(item.id),
      method: 'PUT',
      body: { ...item },
    });
  },
  getById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.SPEECH_TO_TEXT.getById(id),
      method: 'GET',
    });
  },
  getAll: async () => {
    return await ServiceHandler({
      url: ServiceEndpoints.SPEECH_TO_TEXT.getAll(),
      method: 'GET',
    });
  },
  deleteById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.SPEECH_TO_TEXT.deleteById(id),
      method: 'DELETE',
    });
  },
};
