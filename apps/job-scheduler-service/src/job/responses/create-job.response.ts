import { ApiResponse, CreateJobSchemaType, Language, JobType, JobStatus } from '@repo/shared';

export class CreateJobResponse
  extends ApiResponse<CreateJobSchemaType>
  implements CreateJobSchemaType
{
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
}
