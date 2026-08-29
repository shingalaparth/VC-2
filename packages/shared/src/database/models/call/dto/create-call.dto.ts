import { CreateCallSchema } from '@shared/database/models/call/call.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateCallDto extends createZodDto(CreateCallSchema) {}
