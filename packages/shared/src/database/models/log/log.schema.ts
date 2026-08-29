import { HttpStatus } from '@nestjs/common';
import { BaseSchema } from '@shared/database/models/base.schema';
import { HttpMethod } from '@shared/enums/http-method.enum';
import { z } from 'zod';

export const LogSchema = BaseSchema.extend({
  endpoint: z.string().url(),
  method: z.nativeEnum(HttpMethod),
  payload: z.any(),
  response: z.any(),
  status: z.nativeEnum(HttpStatus),
});

export const CreateLogSchema = LogSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type LogSchemaType = z.infer<typeof LogSchema>;
export type CreateLogSchemaType = z.infer<typeof CreateLogSchema>;
