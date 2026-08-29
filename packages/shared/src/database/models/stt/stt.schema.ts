import { BaseSchema } from '@shared/database/models/base.schema';
import { Language } from '@shared/enums/language.enum';
import { SampleRate } from '@shared/enums/sample-rate.enum';
import { SttModel } from '@shared/enums/stt-model.enum';
import { SttProvider } from '@shared/enums/stt-provider.enum';
import { z } from 'zod';

export const SttSchema = BaseSchema.extend({
  provider: z.nativeEnum(SttProvider),
  slug: z.string(),
  language: z.nativeEnum(Language),
  sampleRate: z.nativeEnum(SampleRate),
  encoding: z.string(),
  model: z.nativeEnum(SttModel),
});

export const CreateSttSchema = SttSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateSttSchema = SttSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type SttSchemaType = z.infer<typeof SttSchema>;
export type CreateSttSchemaType = z.infer<typeof CreateSttSchema>;
export type UpdateSttSchemaType = z.infer<typeof UpdateSttSchema>;
