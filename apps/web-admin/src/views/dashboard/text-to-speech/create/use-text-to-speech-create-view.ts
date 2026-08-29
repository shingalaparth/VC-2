import { useWrappedFormik } from '@repo/ui';
import { useNavigate } from 'react-router-dom';
import type { CreateTextToSpeechDto } from 'src/models';
import { CreateTextToSpeechSchema } from 'src/models';
import { useCreateTextToSpeechMutation } from 'src/queries';
import { paths } from 'src/routes';

export const useTextToSpeechCreateView = () => {
  const navigate = useNavigate();
  const { mutateAsync: createTextToSpeech } = useCreateTextToSpeechMutation();
  const { formik: createTextToSpeechForm } = useWrappedFormik<CreateTextToSpeechDto>({
    schema: CreateTextToSpeechSchema,
    initialValues: {
      slug: '',
      language: 'en',
      sampleRate: '8000',
      encoding: 'linear16',
      provider: 'DeepGram',
      speaker: 'aura-2-arcas-en',
    },
    onSubmit: async () => {
      try {
        await createTextToSpeech(createTextToSpeechForm.values);

        navigate(paths.dashboard.tts.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return { createTextToSpeechForm };
};
