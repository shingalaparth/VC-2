import { useWrappedFormik } from '@repo/ui';
import { useNavigate, useParams } from 'react-router-dom';
import type { EditSpeechToTextDto } from 'src/models';
import { EditSpeechToTextSchema } from 'src/models';
import { useEditSpeechToTextMutation, useGetSpeechToTextByIdQuery } from 'src/queries';
import { paths } from 'src/routes';

export const useSpeechToTextEditView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: speechToText } = useGetSpeechToTextByIdQuery(id || '');
  const { mutateAsync: editSpeechToText } = useEditSpeechToTextMutation();
  const { formik: editSpeechToTextForm } = useWrappedFormik<EditSpeechToTextDto>({
    enableReinitialize: true,
    schema: EditSpeechToTextSchema,
    initialValues: {
      id: speechToText?.id || '',
      createdAt: speechToText?.createdAt || '',
      updatedAt: speechToText?.updatedAt || '',
      encoding: speechToText?.encoding || 'linear16',
      language: speechToText?.language || 'en',
      model: speechToText?.model || 'nova-2',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      provider: speechToText?.provider || 'DeepGram',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sampleRate: (speechToText?.sampleRate?.toString() as any) || '8000',
      slug: speechToText?.slug || '',
    },
    onSubmit: async () => {
      try {
        await editSpeechToText(editSpeechToTextForm.values);

        navigate(paths.dashboard.stt.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return { editSpeechToTextForm };
};
