import { useWrappedFormik } from '@repo/ui';
import { useNavigate } from 'react-router-dom';
import type { CreateDirectInwardDialingDto } from 'src/models';
import { CreateDirectInwardDialingSchema } from 'src/models';
import { useCreateDirectInwardDialingMutation } from 'src/queries';
import { paths } from 'src/routes';

export const useDirectInwardDialingCreateView = () => {
  const navigate = useNavigate();
  const { mutateAsync: createDirectInwardDialing } = useCreateDirectInwardDialingMutation();
  const { formik: createDirectInwardDialingForm } = useWrappedFormik<CreateDirectInwardDialingDto>({
    schema: CreateDirectInwardDialingSchema,
    initialValues: {
      audioSocket: '',
      didNumber: '',
      didType: 'inbound',
    },
    onSubmit: async () => {
      try {
        await createDirectInwardDialing(createDirectInwardDialingForm.values);

        navigate(paths.dashboard.did.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return { createDirectInwardDialingForm };
};
