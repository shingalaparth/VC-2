import { CreateLogSchema } from '@shared/database/models/log/log.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateLogDto extends createZodDto(CreateLogSchema) {}
