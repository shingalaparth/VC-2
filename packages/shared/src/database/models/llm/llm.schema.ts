import { BaseSchema } from '@shared/database/models/base.schema';
import { LlmModel } from '@shared/enums/llm-model.enum';
import { LlmProvider } from '@shared/enums/llm-provider.enum';
import { z } from 'zod';

const LlmParametersSchema = z.object({
  apiKey: z.string(),
  model: z.nativeEnum(LlmModel),
  temperature: z.number(),
  maxTokens: z.number(),
  frequencyPenalty: z.number(),
  presencePenalty: z.number(),
  stream: z.boolean(),
  top: z.number(),
});

export const LlmSchema = BaseSchema.extend({
  provider: z.nativeEnum(LlmProvider),
  slug: z.string(),
  url: z.string(),
  parameters: LlmParametersSchema,
});

export const CreateLlmSchema = LlmSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateLlmSchema = LlmSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type LlmSchemaType = z.infer<typeof LlmSchema>;
export type LlmParametersSchemaType = z.infer<typeof LlmParametersSchema>;
export type CreateLlmSchemaType = z.infer<typeof CreateLlmSchema>;
export type UpdateLlmSchemaType = z.infer<typeof UpdateLlmSchema>;
