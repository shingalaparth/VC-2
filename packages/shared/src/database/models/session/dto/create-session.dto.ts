import { CreateSessionSchema } from '@shared/database/models/session/session.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateSessionDto extends createZodDto(CreateSessionSchema) {}
