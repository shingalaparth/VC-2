import type { CallModel } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const CallService = {
  callAgent: async (payload: CallModel) => {
    return await ServiceHandler({
      url: ServiceEndpoints.CALL.initiateCall(),
      method: 'POST',
      body: payload,
    });
  },
};
