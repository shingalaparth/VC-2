import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export interface K8sPod {
  name: string;
  namespace: string;
  status: string;
  ready: string;
  restarts: number;
  age: string;
  ip: string;
  node: string;
  containers: string[];
}

export const K8sLogService = {
  getPods: async (): Promise<K8sPod[]> => {
    const res = await ServiceHandler<{ pods: K8sPod[] }>({
      url: ServiceEndpoints.K8S_LOGS.getPods(),
      method: 'GET',
    });
    return res.data?.pods ?? [];
  },

  getLogs: async (
    podName: string,
    opts: { tail?: number; sinceSeconds?: number; container?: string } = {}
  ): Promise<string> => {
    const res = await ServiceHandler<{ logs: string }>({
      url: ServiceEndpoints.K8S_LOGS.getLogs(podName),
      method: 'GET',
      params: {
        tail: opts.tail ?? 200,
        sinceSeconds: opts.sinceSeconds,
        container: opts.container,
      },
    });
    return res.data?.logs ?? '';
  },
};
