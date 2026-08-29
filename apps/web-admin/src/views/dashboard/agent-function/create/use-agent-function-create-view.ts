import { useWrappedFormik } from '@repo/ui';
import { useNavigate } from 'react-router-dom';
import type { CreateAgentFunctionDto } from 'src/models/dto/agent-function-dto';
import { CreateAgentFunctionSchema } from 'src/models/dto/agent-function-dto';
import { useGetAllAgentsQuery } from 'src/queries';
import { useCreateAgentFunctionMutation } from 'src/queries/agent-function-query';
import { useGetAllFunctionsQuery } from 'src/queries/function-query';
import { paths } from 'src/routes';

export const useAgentFunctionCreateView = () => {
  const navigate = useNavigate();
  const { mutateAsync: createAgentFunction } = useCreateAgentFunctionMutation();
  const { data: allAgents } = useGetAllAgentsQuery();
  const { data: allFunctions } = useGetAllFunctionsQuery();

  const { formik: createAgentFunctionForm } = useWrappedFormik<CreateAgentFunctionDto>({
    schema: CreateAgentFunctionSchema,
    initialValues: {
      agentId: '0',
      funcId: '0',
    },
    onSubmit: async () => {
      try {
        await createAgentFunction(createAgentFunctionForm.values);

        navigate(paths.dashboard.agentFunction.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return {
    createAgentFunctionForm,
    allAgents,
    allFunctions,
  };
};
