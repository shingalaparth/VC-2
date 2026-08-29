import { CreateFuncSchema } from '@shared/database/models/func/func.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateFuncDto extends createZodDto(CreateFuncSchema) {}
