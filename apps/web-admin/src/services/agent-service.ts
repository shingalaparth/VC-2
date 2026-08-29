import type { CreateAgentDto, EditAgentDto } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const AgentService = {
  createAgent: async (agent: CreateAgentDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENTS.createAgent(),
      method: 'POST',
      body: { ...agent },
    });
  },
  cloneAgent: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENTS.cloneAgent(id),
      method: 'POST',
      body: {},
    });
  },

  editAgent: async (agent: EditAgentDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENTS.editAgent(agent.id),
      method: 'PUT',
      body: { ...agent },
    });
  },
  getAgentById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENTS.getAgentById(id),
      method: 'GET',
    });
  },
  getAllAgents: async () => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENTS.getAllAgents(),
      method: 'GET',
    });
  },
  deleteAgentById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENTS.deleteAgentById(id),
      method: 'DELETE',
    });
  },
};
