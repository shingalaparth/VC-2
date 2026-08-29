import { CreateJobSchema } from '@shared/database/models/job/job.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateJobDto extends createZodDto(CreateJobSchema) {}
