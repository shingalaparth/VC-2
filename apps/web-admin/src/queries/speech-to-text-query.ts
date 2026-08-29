import { useToast } from '@repo/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { CreateSpeechToTextDto, EditSpeechToTextDto, SpeechToTextModel } from 'src/models';
import { SpeechToTextService } from 'src/services';

export const useCreateSpeechToTextMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-speech-to-text'],
    mutationFn: async (speechToText: CreateSpeechToTextDto) => {
      const response = await SpeechToTextService.create(speechToText);

      return !response ? undefined : response.data;
    },
    onSuccess: () => {
      addToast({ message: 'New Speech-To-Text model created', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useEditSpeechToTextMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['edit-speech-to-text'],
    mutationFn: async (speechToText: EditSpeechToTextDto) => {
      await SpeechToTextService.edit(speechToText);
    },
    onSuccess: () => {
      addToast({ message: 'Speech-To-Text updated successfully', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};

export const useGetAllSpeechToTextQuery = () => {
  return useQuery({
    queryKey: ['get-all-speech-to-text'],
    queryFn: async () => {
      const response = await SpeechToTextService.getAll();

      return !response ? undefined : (response.data as SpeechToTextModel[]);
    },
  });
};

export const useGetSpeechToTextByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-speech-to-text-by-id', id],
    queryFn: async () => {
      const response = await SpeechToTextService.getById(id);

      return !response ? undefined : (response.data as SpeechToTextModel);
    },
  });
};

export const useDeleteSpeechToTextMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['delete-speech-to-text'],
    mutationFn: async (id: string) => {
      await SpeechToTextService.deleteById(id);
    },
    onSuccess: () => {
      addToast({ message: 'Speech-To-Text deleted successfully', variant: 'success' });
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
  });
};
