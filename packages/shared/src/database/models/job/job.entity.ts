import { BaseModel } from '@shared/database/models/base.schema';
import { JobSchemaType } from '@shared/database/models/job/job.schema';
import { JobName } from '@shared/enums/job-name.enum';
import { JobStatus } from '@shared/enums/job-status.enum';
import { JobType } from '@shared/enums/job-type.enum';
import { Column, Entity } from 'typeorm';
import { v4 as uuidV4 } from 'uuid';

@Entity('jobs')
export class JobEntity extends BaseModel<Partial<JobSchemaType>> implements JobSchemaType {
  @Column({
    type: 'enum',
    enum: JobName,
  })
  public name: JobName;

  @Column('string')
  public description: string;

  @Column({
    enum: JobType,
    default: JobType.NO_LIMIT,
    type: 'enum',
  })
  public type: JobType;

  @Column({
    enum: JobStatus,
    default: JobStatus.PENDING,
    type: 'enum',
  })
  public status: JobStatus;

  @Column('string')
  public payload: string;

  @Column({ type: 'string', nullable: true })
  public response?: string;

  @Column({ type: 'number' })
  public executionTimestamp: number;

  @Column({ type: 'number' })
  public executionFrequency: number;

  @Column({ type: 'number' })
  public limit: number;

  @Column({ type: 'string' })
  public uniqueId: string;

  @Column({ type: 'number' })
  public index: number;

  @Column({ type: 'string', nullable: true })
  public relatedToJobId?: string;

  protected override async beforeInsert() {
    super.beforeInsert();

    if (!this.uniqueId) {
      this.uniqueId = uuidV4();
    }

    if (this.index === undefined) {
      this.index = 0;
    }

    return this;
  }
}
