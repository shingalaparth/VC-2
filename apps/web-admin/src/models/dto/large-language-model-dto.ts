import { LargeLanguageModelSchema } from 'src/models/large-language-model';
import type { z } from 'zod';

export const CreateLargeLanguageModelSchema = LargeLanguageModelSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type CreateLargeLanguageModelDto = z.infer<typeof CreateLargeLanguageModelSchema>;

export const EditLargeLanguageModelSchema = LargeLanguageModelSchema;
export type EditLargeLanguageModelDto = z.infer<typeof EditLargeLanguageModelSchema>;
