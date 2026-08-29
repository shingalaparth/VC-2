import type {
  CreateAgentFunctionDto,
  EditAgentFunctionDto,
} from 'src/models/dto/agent-function-dto';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const AgentFunctionService = {
  create: async (record: CreateAgentFunctionDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENT_FUNCTIONS.create(),
      method: 'POST',
      body: { ...record },
    });
  },
  edit: async (record: EditAgentFunctionDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENT_FUNCTIONS.edit('#'),
      method: 'PUT',
      body: { ...record },
    });
  },
  getById: async (id: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENT_FUNCTIONS.getById(id),
      method: 'GET',
    });
  },
  getAll: async () => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENT_FUNCTIONS.getAll(),
      method: 'GET',
    });
  },
  deleteById: async (agentId: string | number, functionId: string | number) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AGENT_FUNCTIONS.deleteById(agentId, functionId),
      method: 'DELETE',
    });
  },
};
