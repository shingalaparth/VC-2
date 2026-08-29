import {
  ApiResponse,
  AudioEncoding,
  CreateTtsSchemaType,
  Language,
  SampleRate,
  TtsProvider,
  TtsSpeaker,
} from '@repo/shared';

export class CreateTtsResponse
  extends ApiResponse<CreateTtsSchemaType>
  implements CreateTtsSchemaType
{
  public slug: string;
  public provider: TtsProvider;
  public language: Language;
  public sampleRate: SampleRate;
  public encoding: AudioEncoding;
  public speaker: TtsSpeaker;
}
