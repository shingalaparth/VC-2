import { UpdateSttSchema } from '@shared/database/models/stt/stt.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateSttDto extends createZodDto(UpdateSttSchema) {}
