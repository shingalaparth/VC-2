import { Injectable } from '@nestjs/common';
import { ConfigProvider } from '@repo/api';
import { JsonHelper } from '@repo/core';
import { Job, JobEntity, JobName, JobService, JobStatus, JobType } from '@repo/shared';
import { BaseTaskProvider } from 'src/scheduler/tasks/base/base-task.provider';
import {
  E123CheckSignatureStatusResponse,
  E123JobPayload,
} from 'src/scheduler/tasks/e123/e123-task.types';

@Injectable()
export class E123CheckSignatureStatusTaskProvider extends BaseTaskProvider<E123CheckSignatureStatusResponse> {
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

  protected async execute(job: Job): Promise<E123CheckSignatureStatusResponse> {
    // MY_NEW_BRAND: The legacy E123 connection is opt-in and cannot run without E123_ENABLED=true and owner credentials.
    if (!this.configProvider.e123.enabled) {
      throw new Error('E123 integration is disabled; set E123_ENABLED=true to enable it');
    }
    const { agentID, productID, policyNumber, createdMemberID } = JsonHelper.parseOrThrow(
      job.payload
    ) as unknown as E123JobPayload;
    const response = await this.axios.get<{ data: E123CheckSignatureStatusResponse }>(
      `/${agentID}/signatureexists/${createdMemberID}/${productID}/${policyNumber}.json`
    );

    return response.data;
  }

  protected onResponse(job: Job, response: E123CheckSignatureStatusResponse): Promise<boolean> {
    if (response?.SUCCESS && Number(response?.SIGNATUREEXISTS?.EXISTS) === 1) {
      return Promise.resolve(true);
    }

    return Promise.resolve(false);
  }

  protected async onCompleted(job: Job): Promise<boolean> {
    const { corpID, agentID, productID, policyNumber } = JsonHelper.parseOrThrow(
      job.payload
    ) as unknown as E123JobPayload;

    await this.jobService.create(
      new JobEntity({
        name: JobName.E123_COMPLETE_ENROLLMENT,
        description: `Complete enrollment for ${corpID} ${agentID} ${productID} ${policyNumber}`,
        executionFrequency: job.executionFrequency,
        executionTimestamp: job.executionTimestamp,
        limit: job.limit,
        payload: job.payload,
        status: JobStatus.PENDING,
        type: JobType.COUNT_LIMIT,
        uniqueId: job.uniqueId,
        relatedToJobId: job.id,
      })
    );

    return false;
  }
}
