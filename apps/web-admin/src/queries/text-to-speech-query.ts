import { useToast } from '@repo/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { CreateTextToSpeechDto, EditTextToSpeechDto, TextToSpeechModel } from 'src/models';
import { TextToSpeechService } from 'src/services';

export const useCreateTextToSpeechMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-text-to-speech'],
    mutationFn: async (textToSpeech: CreateTextToSpeechDto) => {
      const response = await TextToSpeechService.create(textToSpeech);

      return !response ? undefined : response.data;
    },
    onSuccess: () => {
      addToast({ message: 'New text-to-speech model created', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useEditTextToSpeechMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['edit-text-to-speech'],
    mutationFn: async (TextToSpeech: EditTextToSpeechDto) => {
      await TextToSpeechService.edit(TextToSpeech);
    },
    onSuccess: () => {
      addToast({ message: 'text-to-speech updated successfully', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useGetAllTextToSpeechQuery = () => {
  return useQuery({
    queryKey: ['get-all-text-to-speech'],
    queryFn: async () => {
      const response = await TextToSpeechService.getAll();

      return !response ? undefined : (response.data as TextToSpeechModel[]);
    },
  });
};

export const useGetTextToSpeechByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-text-to-speech-by-id', id],
    queryFn: async () => {
      const response = await TextToSpeechService.getById(id);

      return !response ? undefined : (response.data as TextToSpeechModel);
    },
  });
};

export const useDeleteTextToSpeechMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['delete-text-to-speech'],
    mutationFn: async (id: string) => {
      await TextToSpeechService.deleteById(id);
    },
    onSuccess: () => {
      addToast({ message: 'text-to-speech deleted successfully', variant: 'success' });
    },
    onError: (error) => {
      addToast({ message: error.message, variant: 'error' });
    },
  });
};
