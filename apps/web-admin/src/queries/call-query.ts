import { useToast } from '@repo/ui';
import { useMutation } from '@tanstack/react-query';
import type { CallModel } from 'src/models';
import { CallService } from 'src/services';

export const useCall = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['call-agent'],
    mutationFn: async (payload: CallModel) => {
      await CallService.callAgent(payload);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Call initiated successfully', variant: 'success' });
    },
  });
};
