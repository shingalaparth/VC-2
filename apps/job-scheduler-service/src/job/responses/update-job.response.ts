import { ApiResponse, Language, JobType, JobStatus, UpdateJobSchemaType } from '@repo/shared';

export class UpdateJobResponse
  extends ApiResponse<UpdateJobResponse>
  implements UpdateJobSchemaType
{
  public isUpdated: boolean;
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
