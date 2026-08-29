import { BaseSchema } from '@shared/database/models/base.schema';
import { AudioEncoding, Language, SampleRate } from '@shared/enums';
import { TtsProvider } from '@shared/enums/tts-provider.enum';
import { TtsSpeaker } from '@shared/enums/tts-speaker.enum';
import { z } from 'zod';

export const TtsSchema = BaseSchema.extend({
  provider: z.nativeEnum(TtsProvider),
  slug: z.string(),
  language: z.nativeEnum(Language),
  sampleRate: z.nativeEnum(SampleRate),
  encoding: z.nativeEnum(AudioEncoding),
  speaker: z.nativeEnum(TtsSpeaker),
});

export const CreateTtsSchema = TtsSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateTtsSchema = TtsSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type TtsSchemaType = z.infer<typeof TtsSchema>;
export type CreateTtsSchemaType = z.infer<typeof CreateTtsSchema>;
export type UpdateTtsSchemaType = z.infer<typeof UpdateTtsSchema>;
