import { UpdateTtsSchema } from '@shared/database/models/tts/tts.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateTtsDto extends createZodDto(UpdateTtsSchema) {}
