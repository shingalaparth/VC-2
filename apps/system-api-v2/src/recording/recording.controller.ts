import { Controller, Delete, Get, Query, Res } from '@nestjs/common';
import { DeleteGeneralResponse, Permission } from '@repo/shared';
import { RecordingService } from './recording.service';
import type { RecordingListResponse } from './recording.types';

@Controller({ path: 'recordings', version: '1' })
export class RecordingController {
  public constructor(private readonly recordingService: RecordingService) {}

  @Get()
  @Permission(['authenticated'])
  public async getAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('q') q?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string
  ): Promise<RecordingListResponse> {
    return this.recordingService.listRecordings({
      page,
      limit,
      q,
      dateFrom,
      dateTo,
      sortBy,
      sortOrder,
    });
  }

  @Delete('file')
  @Permission(['authenticated'])
  public async remove(@Query('name') name: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.recordingService.deleteRecording(name);

    return new DeleteGeneralResponse({ isDeleted });
  }

  @Get('file')
  @Permission(['authenticated'])
  public async getFile(
    @Query('name') name: string,
    @Query('download') download: string,
    @Res() reply: any
  ) {
    const file = await this.recordingService.getRecordingStream(name);
    const disposition = download === 'true' ? 'attachment' : 'inline';

    reply.header('Content-Type', file.contentType);
    reply.header('Content-Disposition', `${disposition}; filename="${file.fileName}"`);

    if (file.contentLength) {
      reply.header('Content-Length', file.contentLength);
    }

    if (file.lastModified) {
      reply.header('Last-Modified', file.lastModified);
    }

    return reply.send(file.stream);
  }
}
