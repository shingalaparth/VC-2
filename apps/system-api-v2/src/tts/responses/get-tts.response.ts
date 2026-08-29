import {
  ApiResponse,
  AudioEncoding,
  Language,
  SampleRate,
  TtsProvider,
  TtsSchemaType,
  TtsSpeaker,
} from '@repo/shared';

export class GetTtsResponse extends ApiResponse<TtsSchemaType> implements TtsSchemaType {
  public createdAt: number;
  public provider: TtsProvider;
  public slug: string;
  public language: Language;
  public sampleRate: SampleRate;
  public encoding: AudioEncoding;
  public speaker: TtsSpeaker;
}
