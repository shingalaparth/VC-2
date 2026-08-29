import {
  ApiResponse,
  AudioEncoding,
  Language,
  SampleRate,
  TtsProvider,
  TtsSpeaker,
  UpdateTtsSchemaType,
} from '@repo/shared';

export class UpdateTtsResponse
  extends ApiResponse<UpdateTtsResponse>
  implements UpdateTtsSchemaType
{
  public isUpdated: boolean;
  public provider: TtsProvider;
  public slug: string;
  public language: Language;
  public sampleRate: SampleRate;
  public encoding: AudioEncoding;
  public speaker: TtsSpeaker;
}
