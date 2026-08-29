import { JobSchemaType, ApiResponse, Language, JobStatus, JobType } from '@repo/shared';

export class GetJobResponse extends ApiResponse<JobSchemaType> implements JobSchemaType {
  public createdAt: number;
  public name: string;
  public slug: string;
  public description;
  public status: JobStatus;
  public type: JobType;
  public language: Language;
  public schedule: string;
  public executionTime: Date;
  public lastRunAt: Date;
  public nextRunAt: Date;
  public retries: number;
  public payload: string;
}
