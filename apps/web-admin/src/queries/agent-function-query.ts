import { useToast } from '@repo/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { AgentFunctionModel } from 'src/models';
import type {
  CreateAgentFunctionDto,
  EditAgentFunctionDto,
} from 'src/models/dto/agent-function-dto';
import { AgentFunctionService } from 'src/services';

export const useCreateAgentFunctionMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-agent-function'],
    mutationFn: async (agentFunction: CreateAgentFunctionDto) => {
      await AgentFunctionService.create(agentFunction);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Agent bound to Function successfully', variant: 'success' });
    },
  });
};

export const useEditAgentFunctionMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['edit-agent-function'],
    mutationFn: async (agentFunction: EditAgentFunctionDto) => {
      await AgentFunctionService.edit(agentFunction);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Agent-Function updated', variant: 'success' });
    },
  });
};

export const useGetAllAgentFunctionsQuery = () => {
  return useQuery({
    queryKey: ['get-all-agents-functions'],
    queryFn: async () => {
      const response = await AgentFunctionService.getAll();

      if (!response) {
        return [];
      }

      return response.data as AgentFunctionModel[];
    },
  });
};

export const useGetAgentFunctionByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-all-agent-function', id],
    queryFn: async () => {
      const response = await AgentFunctionService.getById(id);

      if (!response) {
        return {} as AgentFunctionModel;
      }

      return response.data as AgentFunctionModel;
    },
  });
};

export const useDeleteAgentFunctionMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['delete-agent-function'],
    mutationFn: async (id: { agentId: string; funcId: string }) => {
      await AgentFunctionService.deleteById(id.agentId, id.funcId);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Agent-Function deleted successfully', variant: 'success' });
    },
  });
};
