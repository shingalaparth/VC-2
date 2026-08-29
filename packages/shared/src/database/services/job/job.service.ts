import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JobEntity } from '@shared/database/models/job';
import { BaseService } from '@shared/database/services/base.service';
import { JobName } from '@shared/enums';
import { JobStatus } from '@shared/enums/job-status.enum';
import { Repository } from 'typeorm';

@Injectable()
export class JobService extends BaseService<JobEntity> {
  public constructor(
    @Inject(getRepositoryToken(JobEntity))
    repository: Repository<JobEntity>
  ) {
    super(repository);
  }

  public getJobsToExecute() {
    const now = new Date().getTime();

    return this.repository.find({
      where: {
        status: JobStatus.PENDING,
        executionTimestamp: this.handleLessThanOperation(now),
      },
      skip: 0,
      take: 5,
    });
  }

  public findByName(name: JobName) {
    return this.repository.findOne({
      where: {
        name,
      },
    });
  }

  public findByStatus(status: JobStatus) {
    return this.repository.find({
      where: {
        status,
      },
    });
  }

  protected newInstance(data: Partial<JobEntity>): JobEntity {
    return new JobEntity(data);
  }
}
