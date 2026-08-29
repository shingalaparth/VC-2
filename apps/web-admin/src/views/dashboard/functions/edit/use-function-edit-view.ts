import { useWrappedFormik } from '@repo/ui';
import { useNavigate, useParams } from 'react-router-dom';
import type { EditFunctionDto } from 'src/models/dto/function-dto';
import { EditFunctionSchema } from 'src/models/dto/function-dto';
import { useEditFunctionMutation, useGetFunctionByIdQuery } from 'src/queries/function-query';
import { paths } from 'src/routes';

export const useFunctionEditView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: record } = useGetFunctionByIdQuery(id || '');
  const { mutateAsync: editFunction, isPending: isSubmittingChanges } = useEditFunctionMutation();
  const { formik: editFunctionForm } = useWrappedFormik<EditFunctionDto>({
    enableReinitialize: true,
    schema: EditFunctionSchema,
    initialValues: {
      id: record?.id || '0',
      description: record?.description || '',
      name: record?.name || '',
      slug: record?.slug || '',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mapping: [true, 'true'].includes(record?.mapping as any) ? true : false,
      type: record?.type || 'API',
      apiConfig: record?.apiConfig || '',
      parameter: record?.parameter || '',
      createdAt: record?.createdAt || 0,
      updatedAt: record?.updatedAt || '0',
    },
    onSubmit: async () => {
      try {
        const { parameter, apiConfig, ...rest } = editFunctionForm.values;
        await editFunction({
          ...rest,
          parameter: typeof parameter === 'string' ? JSON.parse(parameter || '{}') : parameter,
          apiConfig: typeof apiConfig === 'string' ? JSON.parse(apiConfig || '{}') : apiConfig,
        });

        navigate(paths.dashboard.functions.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return {
    editFunctionForm,
    isSubmittingChanges,
  };
};
