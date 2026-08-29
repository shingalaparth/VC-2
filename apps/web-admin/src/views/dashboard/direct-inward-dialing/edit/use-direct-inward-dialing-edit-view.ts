import { useWrappedFormik } from '@repo/ui';
import { useNavigate, useParams } from 'react-router-dom';
import type { EditDirectInwardDialingDto } from 'src/models';
import { EditDirectInwardDialingSchema } from 'src/models';
import {
  useEditDirectInwardDialingMutation,
  useGetDirectInwardDialingByIdQuery,
} from 'src/queries';
import { paths } from 'src/routes';

export const useDirectInwardDialingEditView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: dialingInwardDialing } = useGetDirectInwardDialingByIdQuery(id || '');
  const { mutateAsync: editDirectInwardDialing } = useEditDirectInwardDialingMutation();
  const { formik: editDirectInwardDialingForm } = useWrappedFormik<EditDirectInwardDialingDto>({
    enableReinitialize: true,
    schema: EditDirectInwardDialingSchema,
    initialValues: {
      id: dialingInwardDialing?.id || '0',
      createdAt: dialingInwardDialing?.createdAt || '',
      updatedAt: dialingInwardDialing?.updatedAt || '',
      audioSocket: dialingInwardDialing?.audioSocket || '',
      didNumber: dialingInwardDialing?.didNumber || '',
      didType: dialingInwardDialing?.didType || 'inbound',
    },
    onSubmit: async () => {
      try {
        await editDirectInwardDialing(editDirectInwardDialingForm.values);

        navigate(paths.dashboard.did.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return { editDirectInwardDialingForm };
};
