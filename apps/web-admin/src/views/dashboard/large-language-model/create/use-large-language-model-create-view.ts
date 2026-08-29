import { useToast, useWrappedFormik } from '@repo/ui';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CreateLargeLanguageModelDto } from 'src/models';
import {
  CreateLargeLanguageModelSchema,
  LargeLanguageModel,
  LargeLanguageProvider,
} from 'src/models';
import { useCreateLargeLanguageModelMutation } from 'src/queries';
import { paths } from 'src/routes';

export const useLargeLanguageModelCreateView = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { mutateAsync: createLargeLanguageModel } = useCreateLargeLanguageModelMutation();
  const {
    formik: createLargeLanguageModelForm,
    hasErrorOnSubmit,
    getFirstError,
  } = useWrappedFormik<CreateLargeLanguageModelDto>({
    schema: CreateLargeLanguageModelSchema,
    initialValues: {
      provider: LargeLanguageProvider.Openai,
      slug: '',
      url: '',
      parameters: {
        apiKey: '',
        frequencyPenalty: 0,
        maxTokens: 0,
        model: LargeLanguageModel.GPT_4,
        presencePenalty: 0,
        temperature: 0,
        top: 0,
        stream: false,
      },
    },
    onSubmit: async () => {
      try {
        const { provider, slug, url, parameters } = createLargeLanguageModelForm.values;

        await createLargeLanguageModel({
          provider: provider,
          slug: slug,
          url: url,
          parameters: {
            frequencyPenalty: parameters.frequencyPenalty,
            maxTokens: parameters.maxTokens,
            presencePenalty: parameters.presencePenalty,
            temperature: parameters.temperature,
            top: parameters.top,
            stream: parameters.stream,
            apiKey: parameters.apiKey,
            model: parameters.model,
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any);

        navigate(paths.dashboard.llm.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  useEffect(() => {
    if (hasErrorOnSubmit) {
      addToast({ message: getFirstError(), variant: 'error' });
    }
  }, [hasErrorOnSubmit]);

  return { createLargeLanguageModelForm };
};
