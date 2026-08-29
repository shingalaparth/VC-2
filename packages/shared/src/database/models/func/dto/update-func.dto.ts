import { UpdateFuncSchema } from '@shared/database/models/func/func.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateFuncDto extends createZodDto(UpdateFuncSchema) {}
