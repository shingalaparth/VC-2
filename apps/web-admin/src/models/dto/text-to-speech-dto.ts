import { TextToSpeechSchema } from 'src/models/text-to-speech-model';
import { z } from 'zod';

export const CreateTextToSpeechSchema = TextToSpeechSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type CreateTextToSpeechDto = z.infer<typeof CreateTextToSpeechSchema>;

export const EditTextToSpeechSchema = TextToSpeechSchema;
export type EditTextToSpeechDto = z.infer<typeof EditTextToSpeechSchema>;
