import { useWrappedFormik } from '@repo/ui';
import { useNavigate } from 'react-router-dom';
import type { CreateFunctionDto } from 'src/models/dto/function-dto';
import { CreateFunctionSchema } from 'src/models/dto/function-dto';
import { useCreateFunctionMutation } from 'src/queries/function-query';
import { paths } from 'src/routes';

export const useFunctionCreateView = () => {
  const navigate = useNavigate();
  const { mutateAsync: createFunction } = useCreateFunctionMutation();

  const { formik: createFunctionForm } = useWrappedFormik<CreateFunctionDto>({
    schema: CreateFunctionSchema,
    initialValues: {
      description: '',
      name: '',
      slug: '',
      parameter: '',
      mapping: false,
      type: 'API',
      apiConfig: '',
    },
    onSubmit: async () => {
      try {
        await createFunction(createFunctionForm.values);

        navigate(paths.dashboard.functions.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return {
    createFunctionForm,
  };
};
