import type { AxiosEntry } from '@repo/core';
import { JobResultStatus } from '@repo/shared';

export type BaseTaskProviderEntry = {
  axiosConfig?: AxiosEntry;
};

export type ProcessJobResponse<T> = {
  status: JobResultStatus;
  response: T | undefined;
};
