/* eslint-disable @typescript-eslint/no-explicit-any */

import { useWrappedFormik } from '@repo/ui';
import { useNavigate, useParams } from 'react-router-dom';
import type { EditLargeLanguageModelDto } from 'src/models';
import { EditLargeLanguageModelSchema, LargeLanguageProvider } from 'src/models';
import { useEditLargeLanguageModelMutation, useGetLargeLanguageModelByIdQuery } from 'src/queries';
import { paths } from 'src/routes';

export const useLargeLanguageModelEditView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: largeLanguageModel } = useGetLargeLanguageModelByIdQuery(id || '');
  const { mutateAsync: editLargeLanguageModel } = useEditLargeLanguageModelMutation();
  const { formik: editLargeLanguageModelForm } = useWrappedFormik<EditLargeLanguageModelDto>({
    enableReinitialize: true,
    schema: EditLargeLanguageModelSchema,
    initialValues: {
      provider: largeLanguageModel?.provider || LargeLanguageProvider.Openai,
      slug: largeLanguageModel?.slug || '',
      url: largeLanguageModel?.url || '',
      createdAt: largeLanguageModel?.createdAt || '',
      id: largeLanguageModel?.id || '',
      updatedAt: largeLanguageModel?.updatedAt || '',
      parameters: {
        apiKey: largeLanguageModel?.parameters?.apiKey || '',
        frequencyPenalty: (largeLanguageModel?.parameters as any)?.frequencyPenalty || 0,
        maxTokens: (largeLanguageModel?.parameters as any)?.maxTokens || 0,
        model: ((largeLanguageModel?.parameters as any)?.model || '') as any,
        presencePenalty: (largeLanguageModel?.parameters as any)?.presencePenalty || 0,
        temperature: (largeLanguageModel?.parameters as any)?.temperature || 0,
        top: (largeLanguageModel?.parameters as any)?.top || 0,
        stream: (largeLanguageModel?.parameters as any)?.stream || false,
      },
    },
    onSubmit: async () => {
      try {
        const { provider, ...rest } = editLargeLanguageModelForm.values;
        await editLargeLanguageModel({
          id: largeLanguageModel?.id,
          provider: provider,
          slug: rest.slug,
          url: rest.url,
          parameters: {
            frequencyPenalty: rest.parameters.frequencyPenalty,
            maxTokens: rest.parameters.maxTokens,
            presencePenalty: rest.parameters.presencePenalty,
            temperature: rest.parameters.temperature,
            top: rest.parameters.top,
            stream: rest.parameters.stream,
            apiKey: rest.parameters.apiKey,
            model: rest.parameters.model,
          },
        } as any);

        navigate(paths.dashboard.llm.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return { editLargeLanguageModelForm };
};
