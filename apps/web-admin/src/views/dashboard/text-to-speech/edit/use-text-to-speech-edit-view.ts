import { useWrappedFormik } from '@repo/ui';
import { useNavigate, useParams } from 'react-router-dom';
import type { EditTextToSpeechDto } from 'src/models';
import { EditTextToSpeechSchema } from 'src/models';
import { useEditTextToSpeechMutation, useGetTextToSpeechByIdQuery } from 'src/queries';
import { paths } from 'src/routes';

export const useTextToSpeechEditView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: textToSpeech } = useGetTextToSpeechByIdQuery(id || '');
  const { mutateAsync: editTextToSpeech } = useEditTextToSpeechMutation();
  const { formik: editTextToSpeechForm } = useWrappedFormik<EditTextToSpeechDto>({
    enableReinitialize: true,
    schema: EditTextToSpeechSchema,
    initialValues: {
      id: textToSpeech?.id || '0',
      createdAt: textToSpeech?.createdAt || '',
      updatedAt: textToSpeech?.updatedAt || '',
      encoding: textToSpeech?.encoding || 'linear16',
      language: textToSpeech?.language || 'en',
      provider: textToSpeech?.provider || 'DeepGram',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sampleRate: (textToSpeech?.sampleRate?.toString() as any) || '8000',
      slug: textToSpeech?.slug || '',
      speaker: textToSpeech?.speaker || 'aura-2-arcas-en',
    },
    onSubmit: async () => {
      try {
        await editTextToSpeech(editTextToSpeechForm.values);

        navigate(paths.dashboard.tts.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return { editTextToSpeechForm };
};
