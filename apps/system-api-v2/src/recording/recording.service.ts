import { DefaultAzureCredential } from '@azure/identity';
import {
  BlobServiceClient,
  ContainerClient,
  StorageSharedKeyCredential,
} from '@azure/storage-blob';
import type { BlobItem } from '@azure/storage-blob';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { createReadStream } from 'fs';
import { readdir, stat, unlink } from 'fs/promises';
import { basename, join } from 'path';
import { AgentService, CallInfoService, CallService, DidService } from '@repo/shared';
import { ConfigService } from 'src/config/config.service';
import type { RecordingItem, RecordingListResponse, RecordingStream } from './recording.types';

type AzureStorageAuthMode = 'identity' | 'key';
type RecordingStorageDriver = 'azure' | 'local';
type RecordingSortBy = 'lastModified' | 'callId' | 'fileName' | 'size';
type RecordingSortOrder = 'asc' | 'desc';

interface ListRecordingOptions {
  page?: string | number;
  limit?: string | number;
  q?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: string;
}

@Injectable()
export class RecordingService {
  private readonly blobPrefix = 'recordings/';
  private readonly localAllowedExtensions = ['.wav'];
  private readonly logger = new Logger(RecordingService.name);
  private containerClient?: ContainerClient;

  public constructor(
    private readonly configService: ConfigService,
    private readonly callService: CallService,
    private readonly agentService: AgentService,
    private readonly didService: DidService,
    private readonly callInfoService: CallInfoService
  ) {}

  public async listRecordings(
    options: ListRecordingOptions | number = {}
  ): Promise<RecordingListResponse> {
    this.ensureConfigured();

    let items: RecordingItem[] = [];
    const opts: ListRecordingOptions = typeof options === 'number' ? { limit: options } : options;
    const page = Math.max(Number(opts.page || 1) || 1, 1);
    const limit = Math.min(Math.max(Number(opts.limit || 25) || 25, 1), 50);
    const q = (opts.q || '').trim().toLowerCase();
    const dateFromMs = opts.dateFrom ? Date.parse(`${opts.dateFrom}T00:00:00.000Z`) : Number.NaN;
    const dateToMs = opts.dateTo ? Date.parse(`${opts.dateTo}T23:59:59.999Z`) : Number.NaN;
    const sortBy = this.safeSortBy(opts.sortBy);
    const sortOrder = opts.sortOrder === 'asc' ? 'asc' : 'desc';

    items =
      this.storageDriver === 'local'
        ? await this.listLocalRecordings()
        : await this.listAzureRecordings();

    const filteredItems = items.filter((item) => {
      const lastModifiedMs = Date.parse(item.lastModified || '');
      const matchesQuery =
        !q ||
        item.callId.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        (item.direction || '').toLowerCase().includes(q) ||
        (item.fromNumber || '').toLowerCase().includes(q) ||
        (item.toNumber || '').toLowerCase().includes(q) ||
        (item.custName || '').toLowerCase().includes(q) ||
        (item.agentName || '').toLowerCase().includes(q);

      const matchesDateFrom = Number.isNaN(dateFromMs) || lastModifiedMs >= dateFromMs;
      const matchesDateTo = Number.isNaN(dateToMs) || lastModifiedMs <= dateToMs;

      return matchesQuery && matchesDateFrom && matchesDateTo;
    });

    const sortedItems = filteredItems.sort((a, b) =>
      this.compareRecordings(a, b, sortBy, sortOrder)
    );
    const offset = (page - 1) * limit;

    return {
      items: sortedItems.slice(offset, offset + limit),
      total: sortedItems.length,
      page,
      limit,
    };
  }

  public async getRecordingStream(name: string): Promise<RecordingStream> {
    if (this.storageDriver === 'local') {
      return this.getLocalRecordingStream(name);
    }

    this.assertSafeBlobName(name);
    this.ensureConfigured();

    try {
      const response = await this.getContainerClient().getBlobClient(name).download();

      if (!response.readableStreamBody) {
        throw new InternalServerErrorException('Azure Blob download returned an empty stream');
      }

      return {
        stream: response.readableStreamBody,
        fileName: name.split('/').pop() || 'recording.wav',
        contentType: this.contentTypeFor(name, response.contentType),
        contentLength: response.contentLength?.toString(),
        lastModified: response.lastModified?.toUTCString(),
      };
    } catch (error) {
      if (this.isStorageStatus(error, 404)) {
        throw new NotFoundException('Recording not found');
      }

      this.throwStorageException('download', error);
    }
  }

  public async deleteRecording(name: string) {
    if (this.storageDriver === 'local') {
      return this.deleteLocalRecording(name);
    }

    this.assertSafeBlobName(name);
    this.ensureConfigured();

    try {
      const response = await this.getContainerClient()
        .getBlobClient(name)
        .deleteIfExists({ deleteSnapshots: 'include' });

      if (!response.succeeded) {
        throw new NotFoundException('Recording not found');
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      if (this.isStorageStatus(error, 404)) {
        throw new NotFoundException('Recording not found');
      }

      this.throwStorageException('delete', error);
    }

    return { isDeleted: true };
  }

  public async deleteRecordingsByCallIds(
    callIds: string[]
  ): Promise<{ attempted: number; deleted: number; errors: number }> {
    const validCallIds = Array.from(
      new Set(callIds.map((id) => (id || '').trim()).filter((id) => id.length > 0))
    );

    if (!validCallIds.length) {
      return { attempted: 0, deleted: 0, errors: 0 };
    }

    let deleted = 0;
    let errors = 0;
    const CHUNK_SIZE = 25;

    for (let i = 0; i < validCallIds.length; i += CHUNK_SIZE) {
      const chunk = validCallIds.slice(i, i + CHUNK_SIZE);
      const results = await Promise.allSettled(
        chunk.map((callId) => this.deleteRecordingByCallId(callId))
      );

      for (const res of results) {
        if (res.status === 'fulfilled') {
          if (res.value) {
            deleted += 1;
          }
        } else {
          errors += 1;
          this.logger.warn(`Failed to delete recording: ${res.reason}`);
        }
      }
    }

    return { attempted: validCallIds.length, deleted, errors };
  }

  public async deleteRecordingByCallId(callId: string): Promise<boolean> {
    const cleanId = (callId || '')
      .replace(/\.wav$/i, '')
      .replace(/^call-/, '')
      .trim();
    if (!cleanId) {
      return false;
    }

    if (this.storageDriver === 'local') {
      if (!this.configService.recording.localDeleteEnabled) {
        return false;
      }

      let anyDeleted = false;
      const candidates = [`call-${cleanId}.wav`, `${cleanId}.wav`];
      for (const candidate of candidates) {
        try {
          await this.deleteLocalRecording(candidate);
          anyDeleted = true;
        } catch {
          // File not found or not deleted
        }
      }
      return anyDeleted;
    }

    // Azure mode
    try {
      this.ensureConfigured();
    } catch {
      return false;
    }

    let anyDeleted = false;
    const candidates = [
      `${this.blobPrefix}${cleanId}.wav`,
      `${this.blobPrefix}call-${cleanId}.wav`,
    ];

    for (const candidate of candidates) {
      try {
        const response = await this.getContainerClient()
          .getBlobClient(candidate)
          .deleteIfExists({ deleteSnapshots: 'include' });

        if (response.succeeded) {
          anyDeleted = true;
        }
      } catch {
        // Blob not found or error
      }
    }

    return anyDeleted;
  }

  private get account() {
    return this.configService.livekit.azureStorageAccount;
  }

  private get accountKey() {
    return this.configService.livekit.azureStorageKey;
  }

  private get authMode(): AzureStorageAuthMode {
    const configuredMode = this.configService.livekit.azureStorageAuthMode.toLowerCase();

    if (configuredMode === 'identity') {
      return 'identity';
    }

    if (configuredMode === 'key') {
      return 'key';
    }

    return this.accountKey ? 'key' : 'identity';
  }

  private get container() {
    return this.configService.livekit.azureRecordingsContainer;
  }

  private get storageDriver(): RecordingStorageDriver {
    return this.configService.recording.storageDriver.toLowerCase() === 'local' ? 'local' : 'azure';
  }

  private get localDir() {
    return this.configService.recording.localDir;
  }

  private ensureConfigured() {
    if (this.storageDriver === 'local') {
      if (!this.localDir) {
        throw new InternalServerErrorException('Local recording storage is not configured');
      }

      return;
    }

    if (!this.account || !this.container) {
      throw new InternalServerErrorException('Azure recording storage is not configured');
    }

    if (this.authMode === 'key' && !this.accountKey) {
      throw new InternalServerErrorException('Azure recording storage key is not configured');
    }
  }

  private getContainerClient() {
    if (!this.containerClient) {
      const accountUrl = `https://${this.account}.blob.core.windows.net`;
      const credential =
        this.authMode === 'identity'
          ? new DefaultAzureCredential()
          : new StorageSharedKeyCredential(this.account, this.accountKey);

      this.containerClient = new BlobServiceClient(accountUrl, credential).getContainerClient(
        this.container
      );
    }

    return this.containerClient;
  }

  private assertSafeBlobName(name: string) {
    if (!name || name.includes('..') || name.startsWith('/') || !name.startsWith(this.blobPrefix)) {
      throw new NotFoundException('Recording not found');
    }
  }

  private async listAzureRecordings() {
    const items: RecordingItem[] = [];

    try {
      for await (const blob of this.getContainerClient().listBlobsFlat({
        prefix: this.blobPrefix,
        includeMetadata: true,
      })) {
        if (!blob.name.toLowerCase().endsWith('.wav')) {
          continue;
        }

        items.push(this.toRecordingItem(blob));
      }
    } catch (error) {
      this.throwStorageException('list', error);
    }

    return items;
  }

  private async listLocalRecordings() {
    try {
      const entries = await readdir(this.localDir, { withFileTypes: true });
      const items = await Promise.all(
        entries
          .filter((entry) => entry.isFile() && this.isAllowedLocalRecordingName(entry.name))
          .map(async (entry) => {
            const filePath = this.localRecordingPath(entry.name);
            const fileStat = await stat(filePath);

            return this.toLocalRecordingItem(entry.name, fileStat);
          })
      );

      return this.enrichLocalRecordingItems(items);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      throw new InternalServerErrorException(`Local recording list failed: ${message}`);
    }
  }

  private async getLocalRecordingStream(name: string): Promise<RecordingStream> {
    const filePath = this.localRecordingPath(name);

    try {
      const fileStat = await stat(filePath);

      if (!fileStat.isFile()) {
        throw new NotFoundException('Recording not found');
      }

      return {
        stream: createReadStream(filePath),
        fileName: name,
        contentType: this.contentTypeFor(name),
        contentLength: fileStat.size.toString(),
        lastModified: fileStat.mtime.toUTCString(),
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new NotFoundException('Recording not found');
      }

      const message = error instanceof Error ? error.message : String(error);

      throw new InternalServerErrorException(`Local recording download failed: ${message}`);
    }
  }

  private async deleteLocalRecording(name: string) {
    if (!this.configService.recording.localDeleteEnabled) {
      throw new InternalServerErrorException('Local recording deletion is disabled');
    }

    const filePath = this.localRecordingPath(name);

    try {
      await unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new NotFoundException('Recording not found');
      }

      const message = error instanceof Error ? error.message : String(error);

      throw new InternalServerErrorException(`Local recording delete failed: ${message}`);
    }

    return { isDeleted: true };
  }

  private localRecordingPath(name: string) {
    if (!this.isAllowedLocalRecordingName(name)) {
      throw new NotFoundException('Recording not found');
    }

    return join(this.localDir, name);
  }

  private isAllowedLocalRecordingName(name: string) {
    const normalizedName = basename(name);
    const lowerName = normalizedName.toLowerCase();

    return (
      Boolean(name) &&
      name === normalizedName &&
      this.localAllowedExtensions.some((extension) => lowerName.endsWith(extension))
    );
  }

  private toRecordingItem(blob: BlobItem) {
    const fileName = blob.name.split('/').pop() || blob.name;
    const metadata = blob.metadata || {};

    return {
      name: blob.name,
      fileName,
      callId: fileName.replace(/\.wav$/i, ''),
      direction: metadata.direction || '',
      fromNumber: metadata.from_number || metadata.fromnumber || '',
      toNumber: metadata.to_number || metadata.tonumber || '',
      custName: metadata.cust_name || metadata.custname || metadata.name || '',
      agentName: metadata.agent_name || metadata.agentname || '',
      size: blob.properties.contentLength || 0,
      contentType: this.contentTypeFor(blob.name, blob.properties.contentType),
      lastModified: blob.properties.lastModified?.toUTCString() || '',
    };
  }

  private async enrichLocalRecordingItems(items: RecordingItem[]) {
    return Promise.all(items.map((item) => this.enrichLocalRecordingItem(item)));
  }

  private async enrichLocalRecordingItem(item: RecordingItem) {
    try {
      const [call, callInfo] = await Promise.all([
        this.callService.findOne({ where: { callId: item.callId } }),
        this.callInfoService.findOne({ where: { callId: item.callId } }),
      ]);

      if (!call && !callInfo) {
        return item;
      }

      const [agent, did] = await Promise.all([
        call?.agentId ? this.agentService.findById(call.agentId) : Promise.resolve(null),
        call?.didId ? this.didService.findById(call.didId) : Promise.resolve(null),
      ]);
      const recordingMetadata = this.recordingMetadataFromCallInfo(callInfo?.data);

      return {
        ...item,
        direction:
          recordingMetadata.direction ||
          (call?.inboundCaller || call?.inboundChannel ? 'inbound' : item.direction),
        fromNumber: recordingMetadata.fromNumber || call?.inboundCaller || item.fromNumber,
        toNumber: recordingMetadata.toNumber || did?.didNumber || item.toNumber,
        custName: recordingMetadata.custName || item.custName,
        agentName: recordingMetadata.agentName || agent?.agentName || item.agentName,
      };
    } catch {
      return item;
    }
  }

  private recordingMetadataFromCallInfo(data: unknown) {
    const value = (data || {}) as {
      recording?: Record<string, unknown>;
      direction?: unknown;
      fromNumber?: unknown;
      from_number?: unknown;
      toNumber?: unknown;
      to_number?: unknown;
      custName?: unknown;
      cust_name?: unknown;
      name?: unknown;
      agentName?: unknown;
      agent_name?: unknown;
    };
    const recording = (value.recording || value) as Record<string, unknown>;

    return {
      direction: this.safeMetadataString(recording.direction),
      fromNumber: this.safeMetadataString(recording.fromNumber ?? recording.from_number),
      toNumber: this.safeMetadataString(recording.toNumber ?? recording.to_number),
      custName: this.safeMetadataString(
        recording.custName ?? recording.cust_name ?? recording.name
      ),
      agentName: this.safeMetadataString(recording.agentName ?? recording.agent_name),
    };
  }

  private safeMetadataString(value: unknown) {
    return typeof value === 'string' ? value : '';
  }

  private toLocalRecordingItem(fileName: string, fileStat: { size: number; mtime: Date }) {
    const callId = this.localCallIdFromFileName(fileName);

    return {
      name: fileName,
      fileName,
      callId,
      direction: '',
      fromNumber: '',
      toNumber: '',
      custName: '',
      agentName: '',
      size: fileStat.size,
      contentType: this.contentTypeFor(fileName),
      lastModified: fileStat.mtime.toUTCString(),
    };
  }

  private localCallIdFromFileName(fileName: string) {
    return fileName.replace(/\.wav$/i, '').replace(/^call-/, '');
  }

  private safeSortBy(sortBy?: string): RecordingSortBy {
    if (sortBy === 'callId' || sortBy === 'fileName' || sortBy === 'size') {
      return sortBy;
    }

    return 'lastModified';
  }

  private compareRecordings(
    a: RecordingItem,
    b: RecordingItem,
    sortBy: RecordingSortBy,
    sortOrder: RecordingSortOrder
  ) {
    const direction = sortOrder === 'asc' ? 1 : -1;
    if (sortBy === 'lastModified') {
      return (Date.parse(a.lastModified || '') - Date.parse(b.lastModified || '')) * direction;
    }

    if (sortBy === 'size') {
      return (a.size - b.size) * direction;
    }

    return a[sortBy].localeCompare(b[sortBy]) * direction;
  }

  private contentTypeFor(name: string, contentType = '') {
    if (
      name.toLowerCase().endsWith('.wav') &&
      (!contentType || contentType === 'application/octet-stream')
    ) {
      return 'audio/wav';
    }

    return contentType || 'application/octet-stream';
  }

  private isStorageStatus(error: unknown, statusCode: number) {
    const maybeStorageError = error as { statusCode?: number; status?: number };

    return maybeStorageError.statusCode === statusCode || maybeStorageError.status === statusCode;
  }

  private throwStorageException(action: string, error: unknown): never {
    if (error instanceof InternalServerErrorException || error instanceof NotFoundException) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);

    throw new InternalServerErrorException(`Azure Blob ${action} failed: ${message}`);
  }
}
