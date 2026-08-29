import { CreateTtsSchema } from '@shared/database/models/tts/tts.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateTtsDto extends createZodDto(CreateTtsSchema) {}
