export const ServiceEndpoints = {
  AUTH: {
    signIn: () => '/auth/sign-in',
    signUp: () => '/auth/sign-up',
    refreshAccessToken: () => '/auth/refresh-access-token',
  },
  USERS: {
    create: () => '/users',
    edit: (id: string | number) => `/users/${id}`,
    getById: (id: string | number) => `/users/${id}`,
    getCurrentUser: () => '/users/me',
    getAll: () => '/users',
    deleteById: (id: string | number) => `/users/${id}`,
  },
  AGENTS: {
    createAgent: () => '/agents',
    cloneAgent: (id: string | number) => `/agents/${id}/clone`,
    editAgent: (id: string | number) => `/agents/${id}`,
    getAgentById: (id: string | number) => `/agents/${id}`,
    getAllAgents: () => '/agents',
    deleteAgentById: (id: string | number) => `/agents/${id}`,
  },

  CALL: {
    initiateCall: () => '/call/outbound',
  },
  CAMPAIGNS: {
    create: () => '/campaigns',
    getAll: () => '/campaigns',
    getById: (id: string | number) => `/campaigns/${id}`,
    getContacts: (id: string | number) => `/campaigns/${id}/contacts`,
    deleteById: (id: string | number) => `/campaigns/${id}`,
    pause: (id: string | number) => `/campaigns/${id}/pause`,
    resume: (id: string | number) => `/campaigns/${id}/resume`,
  },
  DASHBOARD: {
    overview: () => '/dashboard/overview',
  },
  RECORDINGS: {
    getAll: () => '/recordings',
    file: () => '/recordings/file',
    deleteFile: (name: string) => `/recordings/file?name=${encodeURIComponent(name)}`,
  },
  FUNCTIONS: {
    create: () => '/functions',
    edit: (id: string | number) => `/functions/${id}`,
    getById: (id: string | number) => `/functions/${id}`,
    getAll: () => '/functions',
    deleteById: (id: string | number) => `/functions/${id}`,
  },
  AGENT_FUNCTIONS: {
    create: () => '/agents-functions',
    edit: (id: string | number) => `/agents-functions/${id}`,
    getById: (id: string | number) => `/agents-functions/${id}`,
    getAll: () => '/agents-functions',
    deleteById: (agentId: string | number, functionId: string | number) =>
      `/agents-functions/${agentId}?funcId=${functionId}`,
  },
  SPEECH_TO_TEXT: {
    create: () => '/stts',
    edit: (id: string | number) => `/stts/${id}`,
    getById: (id: string | number) => `/stts/${id}`,
    getAll: () => '/stts',
    deleteById: (id: string | number) => `/stts/${id}`,
  },
  TEXT_TO_SPEECH: {
    create: () => '/ttss',
    edit: (id: string | number) => `/ttss/${id}`,
    getById: (id: string | number) => `/ttss/${id}`,
    getAll: () => '/ttss',
    deleteById: (id: string | number) => `/ttss/${id}`,
  },
  DIRECT_INWARD_DIALING: {
    create: () => '/dids',
    edit: (id: string | number) => `/dids/${id}`,
    getById: (id: string | number) => `/dids/${id}`,
    getAll: () => '/dids',
    deleteById: (id: string | number) => `/dids/${id}`,
  },
  LARGE_LANGUAGE_MODEL: {
    create: () => '/llms',
    edit: (id: string | number) => `/llms/${id}`,
    getById: (id: string | number) => `/llms/${id}`,
    getAll: () => '/llms',
    deleteById: (id: string | number) => `/llms/${id}`,
  },
  LOG: {
    create: () => '/logs',
    edit: (id: string | number) => `/logs/${id}`,
    getById: (id: string | number) => `/logs/${id}`,
    getAll: () => '/logs',
    deleteById: (id: string | number) => `/logs/${id}`,
  },
  K8S_LOGS: {
    getPods: () => '/k8s/pods',
    getLogs: (podName: string) => `/k8s/pods/${encodeURIComponent(podName)}/logs`,
    streamLogs: (podName: string) => `/k8s/pods/${encodeURIComponent(podName)}/logs/stream`,
  },
};
