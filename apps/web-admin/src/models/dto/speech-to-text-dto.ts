import { SpeechToTextSchema } from 'src/models/speech-to-text-model';
import { z } from 'zod';

export const CreateSpeechToTextSchema = SpeechToTextSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type CreateSpeechToTextDto = z.infer<typeof CreateSpeechToTextSchema>;

export const EditSpeechToTextSchema = SpeechToTextSchema;
export type EditSpeechToTextDto = z.infer<typeof EditSpeechToTextSchema>;
