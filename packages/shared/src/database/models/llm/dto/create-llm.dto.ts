import { CreateLlmSchema } from '@shared/database/models/llm/llm.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateLlmDto extends createZodDto(CreateLlmSchema) {}
