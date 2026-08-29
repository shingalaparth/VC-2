import { useWrappedFormik } from '@repo/ui';
import { useNavigate } from 'react-router-dom';
import type { CreateSpeechToTextDto } from 'src/models';
import { CreateSpeechToTextSchema } from 'src/models';
import { useCreateSpeechToTextMutation } from 'src/queries';
import { paths } from 'src/routes';

export const useSpeechToTextCreateView = () => {
  const navigate = useNavigate();
  const { mutateAsync: createSpeechToText } = useCreateSpeechToTextMutation();
  const { formik: createSpeechToTextForm } = useWrappedFormik<CreateSpeechToTextDto>({
    schema: CreateSpeechToTextSchema,
    initialValues: {
      provider: 'DeepGram',
      slug: '',
      encoding: 'linear16',
      language: 'en',
      model: 'nova-2',
      sampleRate: '8000',
    },
    onSubmit: async () => {
      try {
        await createSpeechToText(createSpeechToTextForm.values);

        navigate(paths.dashboard.stt.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return { createSpeechToTextForm };
};
