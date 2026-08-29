import { CreateSttSchema } from '@shared/database/models/stt/stt.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateSttDto extends createZodDto(CreateSttSchema) {}
