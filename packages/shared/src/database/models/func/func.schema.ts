import { BaseSchema } from '@shared/database/models/base.schema';
import { FuncType } from '@shared/enums';
import { z } from 'zod';

export const FuncSchema = BaseSchema.extend({
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  mapping: z.boolean(),
  parameter: z.union([z.string(), z.object({})]),
  apiConfig: z.union([z.string(), z.object({})]).optional(),
  type: z.nativeEnum(FuncType),
});

export const CreateFuncSchema = FuncSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateFuncSchema = FuncSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type FuncSchemaType = z.infer<typeof FuncSchema>;
export type CreateFuncSchemaType = z.infer<typeof CreateFuncSchema>;
export type UpdateFuncSchemaType = z.infer<typeof UpdateFuncSchema>;
