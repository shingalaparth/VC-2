// {
//   "STTProvider": "DeepGram",
//   "slug": "deepgram",
//   "language": "en",
//   "sampleRate": 8000,
//   "encoding": "linear16",
//   "model":"nova-2"
// }
import { z } from 'zod';
import { BaseSchema } from './base-schema';

export const SpeechToTextSchema = BaseSchema.extend({
  provider: z.enum(['DeepGram']),
  slug: z.string(),
  language: z.enum(['en', 'es']),
  encoding: z.enum(['linear16' /*, 'mp3', 'ulaw_8000'*/]),
  sampleRate: z.enum(['8000', '16000', '24000', '32000', '48000']),
  model: z.enum(['nova-2', 'nova-3', 'flux-general-en', 'flux-general-multi']),
});

export type SpeechToTextModel = z.infer<typeof SpeechToTextSchema>;
