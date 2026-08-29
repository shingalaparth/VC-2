import { BaseSchema } from '@shared/database/models/base.schema';
import { DidType } from '@shared/enums';
import { z } from 'zod';

export const DidSchema = BaseSchema.extend({
  didNumber: z.string(),
  didType: z.nativeEnum(DidType),
  audioSocket: z.string(),
});

export const CreateDidSchema = DidSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateDidSchema = DidSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type DidSchemaType = z.infer<typeof DidSchema>;
export type CreateDidSchemaType = z.infer<typeof CreateDidSchema>;
export type UpdateDidSchemaType = z.infer<typeof UpdateDidSchema>;
