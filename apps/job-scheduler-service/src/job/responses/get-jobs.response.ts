import { JobSchemaType, ApiResponse, Language, JobStatus, JobType } from '@repo/shared';

export class GetJobsResponse extends ApiResponse<GetJobsResponse> implements JobSchemaType {
  public createdAt: number;
  public name: string;
  public slug: string;
  public description: string;
  public status: JobStatus;
  public type: JobType;
  public language: Language;
  public schedule: string;
  public executionTime: Date;
  public lastRunAt: Date;
  public nextRunAt: Date;
  public retries: number;
  public payload: string;

  static all(items: unknown[]) {
    return items.map((item) => new GetJobsResponse(item));
  }
}
