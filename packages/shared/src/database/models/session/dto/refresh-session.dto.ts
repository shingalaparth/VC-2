import { RefreshSessionSchema } from '@shared/database/models/session/session.schema';
import { createZodDto } from 'nestjs-zod';

export class RefreshSessionDto extends createZodDto(RefreshSessionSchema) {}
