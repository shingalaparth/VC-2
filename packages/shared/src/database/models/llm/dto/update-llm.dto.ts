import { UpdateLlmSchema } from '@shared/database/models/llm/llm.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateLlmDto extends createZodDto(UpdateLlmSchema) {}
