import { useWrappedFormik } from '@repo/ui';
import { useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { EditAgentDto } from 'src/models';
import { EditAgentSchema } from 'src/models';
import {
  useEditAgentMutation,
  useGetAgentByIdQuery,
  useGetAllAgentsQuery,
  useGetAllDirectInwardDialingQuery,
  useGetAllLargeLanguageModelQuery,
  useGetAllSpeechToTextQuery,
  useGetAllTextToSpeechQuery,
} from 'src/queries';
import { paths } from 'src/routes';
import { filterDidsForAgentDropdown } from 'src/utils/agent-did-filters';

export const useAgentEditView = () => {
  const navigate = useNavigate();
  const { agentId: id } = useParams();
  const { data: allSpeechToTextItems } = useGetAllSpeechToTextQuery();
  const { data: allDirectInwardDialingItems } = useGetAllDirectInwardDialingQuery();
  const { data: allAgents } = useGetAllAgentsQuery();
  const { data: allLargeLanguageModelItems } = useGetAllLargeLanguageModelQuery();
  const { data: allTextToSpeechItems } = useGetAllTextToSpeechQuery();
  const { data: agent } = useGetAgentByIdQuery(id || '');
  const { mutateAsync: editAgent } = useEditAgentMutation();
  const hydratedAgentIdRef = useRef<string | null>(null);

  const selectableDirectInwardDialingItems = useMemo(
    () =>
      filterDidsForAgentDropdown(allDirectInwardDialingItems, allAgents, agent?.didId?.toString()),
    [allDirectInwardDialingItems, allAgents, agent?.didId]
  );
  const { formik: editAgentForm } = useWrappedFormik<EditAgentDto>({
    enableReinitialize: true,
    schema: EditAgentSchema,
    initialValues: {
      id: agent?.id || '0',
      agentName: agent?.agentName || '',
      agentType: agent?.agentType || '',
      context: agent?.context || '',
      introLine: agent?.introLine || '',
      didId: agent?.didId.toString() || '',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      gender: agent?.gender || ('' as any),
      llmId: agent?.llmId?.toString() || '',
      sttId: agent?.sttId?.toString() || '',
      ttsId: agent?.ttsId?.toString() || '',
      status: agent?.status || false,
      createdAt: agent?.createdAt || 0,
      // updatedAt: agent?.updatedAt || '',
    },
    onSubmit: async () => {
      try {
        await editAgent(editAgentForm.values);

        navigate(paths.dashboard.agent.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  useEffect(() => {
    if (!agent?.id || agent.id !== id || hydratedAgentIdRef.current === agent.id) {
      return;
    }

    hydratedAgentIdRef.current = agent.id;

    void editAgentForm.setValues({
      id: agent.id,
      agentName: agent.agentName,
      agentType: agent.agentType,
      context: agent.context,
      introLine: agent.introLine ?? '',
      didId: agent.didId.toString(),
      gender: agent.gender,
      llmId: agent.llmId?.toString() ?? '',
      sttId: agent.sttId?.toString() ?? '',
      ttsId: agent.ttsId?.toString() ?? '',
      status: agent.status,
      createdAt: agent.createdAt,
    });
  }, [agent, editAgentForm, id]);

  return {
    editAgentForm,
    selectableDirectInwardDialingItems,
    allLargeLanguageModelItems,
    allTextToSpeechItems,
    allSpeechToTextItems,
  };
};
