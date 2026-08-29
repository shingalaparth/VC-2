import {
  ApiResponse,
  AudioEncoding,
  Language,
  SampleRate,
  TtsProvider,
  TtsSchemaType,
  TtsSpeaker,
} from '@repo/shared';

export class GetTtssResponse extends ApiResponse<GetTtssResponse> implements TtsSchemaType {
  public createdAt: number;
  public provider: TtsProvider;
  public slug: string;
  public language: Language;
  public sampleRate: SampleRate;
  public encoding: AudioEncoding;
  public speaker: TtsSpeaker;

  static all(items: unknown[]) {
    return items.map((item) => new GetTtssResponse(item));
  }
}
