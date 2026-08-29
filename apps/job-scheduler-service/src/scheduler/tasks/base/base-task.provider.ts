import { Axios } from '@repo/core';
import { Job, JobResultStatus } from '@repo/shared';
import {
  BaseTaskProviderEntry,
  ProcessJobResponse,
} from 'src/scheduler/tasks/base/base-task.types';

export abstract class BaseTaskProvider<T = unknown> {
  protected readonly axios: Axios;

  protected abstract execute(job: Job): Promise<T>;
  protected abstract onResponse(job: Job, response: T): Promise<boolean>;

  public constructor(private readonly entry: BaseTaskProviderEntry) {
    this.axios = new Axios(this.entry.axiosConfig);
  }

  public async processJob(job: Job): Promise<ProcessJobResponse<T>> {
    try {
      const response: T | undefined = await this.execute(job);
      const status = await this.onResponse(job, response);

      if (status) {
        const handledManually = await this.onCompleted(job);

        return {
          status: handledManually
            ? JobResultStatus.SUCCESS_HANDLED_MANUALLY
            : JobResultStatus.SUCCESS,
          response,
        };
      }

      const handledManually = await this.onFailure(job);

      return {
        status: handledManually ? JobResultStatus.FAILED_HANDLED_MANUALLY : JobResultStatus.FAILED,
        response,
      };
    } catch (error) {
      await this.onFailure(job);

      console.log('Error: ', error);

      return { status: JobResultStatus.FAILED, response: error?.message || error };
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected onFailure(_job: Job): Promise<boolean> {
    return Promise.resolve(false);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected onCompleted(_job: Job): Promise<boolean> {
    return Promise.resolve(false);
  }
}
