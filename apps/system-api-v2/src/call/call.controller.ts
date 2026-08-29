import { Body, Controller, Post } from '@nestjs/common';
import { CallService } from './call.service';
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const OutboundCallSchema = z.object({
  fromNumber: z.string(),
  toNumber: z.string(),
  custName: z.string().optional(),
  agentName: z.string().optional(),
  intro: z.string().optional(),
  name: z.string().optional(),
});

export class OutboundCallDto extends createZodDto(OutboundCallSchema) {}

@Controller('v1/call')
export class CallController {
  constructor(private readonly callService: CallService) {}

  @Post('outbound')
  async createOutboundCall(@Body() dto: OutboundCallDto) {
    await this.callService.createOutboundCall({
      fromNumber: dto.fromNumber,
      toNumber: dto.toNumber,
      custName: dto.custName,
      agentName: dto.agentName,
      intro: dto.intro,
      name: dto.name,
    });
    return { success: true };
  }
}
