import { UpdateDidSchema } from '@shared/database/models/did/did.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateDidDto extends createZodDto(UpdateDidSchema) {}
