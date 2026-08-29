import { useToast } from '@repo/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { RecordingListModel } from 'src/models';
import type { RecordingListParams } from 'src/services';
import { RecordingService } from 'src/services';

export const useGetRecordingsQuery = (params: RecordingListParams) => {
  return useQuery({
    queryKey: ['get-recordings', params],
    queryFn: async () => {
      const response = await RecordingService.getAll(params);

      return !response ? ({ items: [], total: 0 } as RecordingListModel) : response.data;
    },
    placeholderData: (previousData) => previousData,
  });
};

export const useDeleteRecordingMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['delete-recording'],
    mutationFn: async (name: string) => {
      await RecordingService.deleteByName(name);
    },
    onSuccess: () => {
      addToast({ message: 'recording deleted successfully', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};
