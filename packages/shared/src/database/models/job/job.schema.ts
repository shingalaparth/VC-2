import { BaseSchema } from '@shared/database/models/base.schema';
import { JobName } from '@shared/enums/job-name.enum';
import { JobStatus } from '@shared/enums/job-status.enum';
import { JobType } from '@shared/enums/job-type.enum';

import { z } from 'zod';

export const JobSchema = BaseSchema.extend({
  name: z.nativeEnum(JobName),
  description: z.string().optional(),
  type: z.nativeEnum(JobType),
  status: z.nativeEnum(JobStatus),
  payload: z.string().optional(),
  response: z.string().optional(),
  uniqueId: z.string(),
  executionTimestamp: z.number(),
  executionFrequency: z.number(),
  limit: z.number(), // How many times to run this job or until when, so it could be a number like 7 or a timestamp (both number)
  index: z.number(), // the index of the job
  relatedToJobId: z.string().optional(), // the id of the job that this job is related to
});

export const CreateJobSchema = JobSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
  uniqueId: true,
  index: true,
});

export const UpdateJobSchema = JobSchema.omit({
  id: true,
  uniqueId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
});

export type JobSchemaType = z.infer<typeof JobSchema>;
export type CreateJobSchemaType = z.infer<typeof CreateJobSchema>;
export type UpdateJobSchemaType = z.infer<typeof UpdateJobSchema>;

// Just to make communication easier for other apps
export type Job = JobSchemaType;
