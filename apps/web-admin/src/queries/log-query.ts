import { useQuery } from '@tanstack/react-query';
import type { TextToSpeechModel } from 'src/models';
import { LogService } from 'src/services';

export const useGelAllLogQuery = () => {
  return useQuery({
    queryKey: ['get-all-log'],
    queryFn: async () => {
      const response = await LogService.getAll();

      return !response ? undefined : (response.data as TextToSpeechModel[]);
    },
  });
};
