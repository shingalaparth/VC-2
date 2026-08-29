import { useToast } from '@repo/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AgentModel, CreateAgentDto, EditAgentDto } from 'src/models';
import { AgentService } from 'src/services';

export const useCreateAgentMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['create-agent'],
    mutationFn: async (agent: CreateAgentDto) => {
      await AgentService.createAgent(agent);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Agent created', variant: 'success' });
    },
  });
};

export const useEditAgentMutation = () => {
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['edit-agent'],
    mutationFn: async (agent: EditAgentDto) => {
      await AgentService.editAgent(agent);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: (_data, agent) => {
      addToast({ message: 'Agent updated', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['get-all-agents'] });
      queryClient.invalidateQueries({ queryKey: ['get-agent-by-id', agent.id] });
    },
  });
};

export const useGetAllAgentsQuery = () => {
  return useQuery({
    queryKey: ['get-all-agents'],
    queryFn: async () => {
      const response = await AgentService.getAllAgents();

      if (!response) {
        return [];
      }

      return response.data as AgentModel[];
    },
  });
};

export const useGetAgentByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: ['get-agent-by-id', id],
    queryFn: async () => {
      const response = await AgentService.getAgentById(id);

      if (!response?.data?.id) {
        return undefined;
      }

      return response.data as AgentModel;
    },
  });
};

export const useDeleteAgentMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ['delete-agent'],
    mutationFn: async (id: string) => {
      await AgentService.deleteAgentById(id);
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({ message: 'Agent deleted successfully', variant: 'success' });
    },
  });
};

export const useCloneAgentMutation = () => {
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['clone-agent'],
    mutationFn: async (id: string | number) => {
      const response = await AgentService.cloneAgent(id);
      return response?.data as AgentModel;
    },
    onError: (reason) => {
      addToast({ message: reason.message || 'Failed to clone agent', variant: 'error' });
    },
    onSuccess: (data) => {
      const name = data?.agentName || 'Agent';
      addToast({ message: `Agent cloned successfully as "${name}"`, variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['get-all-agents'] });
    },
  });
};
