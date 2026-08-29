import { CreateCallInfoSchema } from '@shared/database/models/call-info/call-info.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateCallInfoDto extends createZodDto(CreateCallInfoSchema) {}
