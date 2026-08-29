export interface RecordingItem {
  name: string;
  fileName: string;
  callId: string;
  direction: string;
  fromNumber: string;
  toNumber: string;
  custName: string;
  agentName: string;
  size: number;
  contentType: string;
  lastModified: string;
}

export interface RecordingListResponse {
  items: RecordingItem[];
  total: number;
  page: number;
  limit: number;
}

export interface RecordingStream {
  stream: NodeJS.ReadableStream;
  fileName: string;
  contentType: string;
  contentLength?: string;
  lastModified?: string;
}
