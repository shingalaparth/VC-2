import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  AccessTokenGuard,
  CallInfoService,
  CreateCallInfoDto,
  Permission,
  RestController,
} from '@repo/shared';
import { CreateCallInfoResponse } from 'src/call-info/responses/create-call-info.response';

@Controller({ path: 'call-info', version: '1' })
export class CallInfoController extends RestController {
  public constructor(service: CallInfoService) {
    super(service);
  }

  @Post()
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async create(@Body() payload: CreateCallInfoDto): Promise<CreateCallInfoResponse> {
    const callInfo = await this.createModel(payload);

    return new CreateCallInfoResponse(callInfo);
  }
}
