import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { JsonHelper } from '@repo/core';
import {
  Job,
  JobEntity,
  JobName,
  JobResultStatus,
  JobService,
  JobStatus,
  JobType,
} from '@repo/shared';
import { E123CheckSignatureStatusTaskProvider } from 'src/scheduler/tasks/e123/e123-check-signature-status-task.provider';
import { E123CompleteEnrolmentTaskProvider } from 'src/scheduler/tasks/e123/e123-complete-enrolment-task.provider';
import { SystemApiTaskProvider } from 'src/scheduler/tasks/system-api/system-api-task.provider';

@Injectable()
export class SchedulerProvider implements OnModuleInit, OnModuleDestroy {
  private lockStatus: boolean = false;

  public constructor(
    private readonly jobService: JobService,
    private readonly e123CheckSignatureStatusTaskProvider: E123CheckSignatureStatusTaskProvider,
    private readonly e123CompleteEnrolmentTaskProvider: E123CompleteEnrolmentTaskProvider,
    private readonly systemApiV2TaskProvider: SystemApiTaskProvider
  ) {}

  onModuleDestroy() {
    this.lockStatus = false;
  }

  onModuleInit() {
    this.lockStatus = false;
  }

  @Cron('0 * * * * *')
  public async handleCron() {
    if (this.lockStatus) {
      console.log('cron job is locked');
      return;
    }

    console.log('next iteration of cron job is starting');

    const jobs = await this.jobService.getJobsToExecute();

    if (!jobs || jobs?.length === 0) {
      console.log('no jobs to process');

      return;
    }

    this.lockStatus = true;

    await Promise.all(jobs.map((job) => this.handleJob(job)));

    this.lockStatus = false;
    console.log('next iteration of cron job is ending');
  }

  private async handleJob(job: Job) {
    console.log('executing job', job.id);

    const service = this.getAppropriateService(job.name);

    try {
      const { status, response } = await service.processJob(job);

      if (
        status === JobResultStatus.SUCCESS_HANDLED_MANUALLY ||
        status === JobResultStatus.FAILED_HANDLED_MANUALLY
      ) {
        console.log('auto handled next job', status);
        return;
      }

      await this.jobService.updateById(job.id, {
        status: status === JobResultStatus.SUCCESS ? JobStatus.COMPLETED : JobStatus.FAILED,
        response: response ? JsonHelper.stringify(response) : undefined,
      });

      if (status === JobResultStatus.FAILED) {
        const count = await this.jobService.count({ where: { uniqueId: job.uniqueId } });

        if (job.type === JobType.COUNT_LIMIT && count >= job.limit) {
          return;
        }

        if (job.type === JobType.TIME_LIMIT && Date.now() > job.limit) {
          return;
        }

        await this.jobService.create(
          new JobEntity({
            description: job.description,
            executionFrequency: job.executionFrequency,
            executionTimestamp: job.executionTimestamp + job.executionFrequency,
            limit: job.limit,
            name: job.name,
            payload: job.payload,
            status: JobStatus.PENDING,
            type: job.type,
            uniqueId: job.uniqueId,
            index: job.index + 1,
          })
        );
      }
    } catch (reason) {
      console.log('error', reason);
    }
  }

  private getAppropriateService(jobName: JobName) {
    switch (jobName) {
      case JobName.SYSTEM_API_HEALTH_CHECK:
        return this.systemApiV2TaskProvider;
      case JobName.E123_CHECK_SIGNATURE_STATUS:
        return this.e123CheckSignatureStatusTaskProvider;
      case JobName.E123_COMPLETE_ENROLLMENT:
        return this.e123CompleteEnrolmentTaskProvider;
      default:
        throw new Error(`Job ${jobName} not found`);
    }
  }
}
