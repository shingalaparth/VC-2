import { UpdateJobSchema } from '@shared/database/models/job/job.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateJobDto extends createZodDto(UpdateJobSchema) {}
