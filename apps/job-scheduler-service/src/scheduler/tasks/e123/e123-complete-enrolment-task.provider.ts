import { Injectable } from '@nestjs/common';
import { ConfigProvider } from '@repo/api';
import { JsonHelper } from '@repo/core';
import { Job, JobService } from '@repo/shared';
import { BaseTaskProvider } from 'src/scheduler/tasks/base/base-task.provider';
import {
  E123CompleteEnrolmentResponse,
  E123JobPayload,
} from 'src/scheduler/tasks/e123/e123-task.types';

@Injectable()
export class E123CompleteEnrolmentTaskProvider extends BaseTaskProvider<E123CompleteEnrolmentResponse> {
  public constructor(
    private readonly configProvider: ConfigProvider,
    private readonly jobService: JobService
  ) {
    super({
      axiosConfig: {
        baseUrl: configProvider.e123.adminEndpoint,
        headers: {
          'Content-Type': 'application/json',
        },
        auth: {
          username: configProvider.e123.username,
          password: configProvider.e123.password,
        },
      },
    });
  }

  protected async execute(job: Job): Promise<E123CompleteEnrolmentResponse> {
    // MY_NEW_BRAND: The legacy E123 connection is opt-in and cannot run without E123_ENABLED=true and owner credentials.
    if (!this.configProvider.e123.enabled) {
      throw new Error('E123 integration is disabled; set E123_ENABLED=true to enable it');
    }
    const { agentID, createdMemberID, corpID } = JsonHelper.parseOrThrow(
      job.payload
    ) as unknown as E123JobPayload;
    const body = { CorpID: corpID, Agent: agentID, PaymentProcess: 'Y' };
    const response = await this.axios.post<unknown, { data: E123CompleteEnrolmentResponse }>(
      `/${agentID}/member/${createdMemberID}.json`,
      body
    );

    return response.data;
  }
  protected onResponse(job: Job, response: E123CompleteEnrolmentResponse): Promise<boolean> {
    if (response.SUCCESS === true && response.TRANSACTION.SUCCESS === true) {
      return Promise.resolve(true);
    }

    return Promise.resolve(false);
  }
}
