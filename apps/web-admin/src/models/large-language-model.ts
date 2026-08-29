import { LargeLanguageModel, LargeLanguageProvider } from 'src/models/enums/LargeLanguage.enum';
import { z } from 'zod';
import { BaseSchema } from './base-schema';

export const LargeLanguageModelSchema = BaseSchema.extend({
  provider: z.nativeEnum(LargeLanguageProvider),
  slug: z.string(),
  url: z.string(),
  parameters: z.object({
    apiKey: z.string(),
    model: z.nativeEnum(LargeLanguageModel),
    temperature: z.number(),
    maxTokens: z.number(),
    frequencyPenalty: z.number(),
    presencePenalty: z.number(),
    stream: z.boolean(),
    top: z.number(),
  }),
});

export type LargeLanguageModelModel = z.infer<typeof LargeLanguageModelSchema>;
