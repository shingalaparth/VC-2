import { useWrappedFormik } from '@repo/ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CreateAgentDto } from 'src/models';
import { CreateAgentSchema } from 'src/models';
import {
  useCreateAgentMutation,
  useGetAllAgentsQuery,
  useGetAllDirectInwardDialingQuery,
  useGetAllLargeLanguageModelQuery,
  useGetAllSpeechToTextQuery,
  useGetAllTextToSpeechQuery,
} from 'src/queries';
import { paths } from 'src/routes';
import { filterDidsForAgentDropdown } from 'src/utils/agent-did-filters';

export const useAgentCreateView = () => {
  const navigate = useNavigate();
  const { data: allSpeechToTextItems } = useGetAllSpeechToTextQuery();
  const { data: allDirectInwardDialingItems } = useGetAllDirectInwardDialingQuery();
  const { data: allAgents } = useGetAllAgentsQuery();
  const { data: allLargeLanguageModelItems } = useGetAllLargeLanguageModelQuery();
  const { data: allTextToSpeechItems } = useGetAllTextToSpeechQuery();
  const { mutateAsync: createAgent } = useCreateAgentMutation();

  const selectableDirectInwardDialingItems = useMemo(
    () => filterDidsForAgentDropdown(allDirectInwardDialingItems, allAgents),
    [allDirectInwardDialingItems, allAgents]
  );

  const { formik: createAgentForm } = useWrappedFormik<CreateAgentDto>({
    schema: CreateAgentSchema,
    initialValues: {
      agentName: '',
      agentType: '',
      context: '',
      introLine: '',
      didId: '',
      gender: 'male',
      llmId: '',
      sttId: '',
      ttsId: '',
    },
    onSubmit: async () => {
      try {
        await createAgent(createAgentForm.values);

        navigate(paths.dashboard.agent.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return {
    createAgentForm,
    allSpeechToTextItems,
    selectableDirectInwardDialingItems,
    allLargeLanguageModelItems,
    allTextToSpeechItems,
  };
};
