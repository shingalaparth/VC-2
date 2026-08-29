import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { RedisProvider } from '@repo/api';
import { ConfigService } from '../config/config.service';

const OUTBOUND_CONTEXT_TTL_SEC = 5 * 60; // 5 minutes

@Injectable()
export class CallService {
  private readonly logger = new Logger(CallService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly redisProvider: RedisProvider
  ) {}

  async createOutboundCall(data: {
    fromNumber: string;
    toNumber: string;
    custName?: string;
    agentName?: string;
    intro?: string;
    /** @deprecated use custName */
    name?: string;
  }): Promise<void> {
    const { fromNumber, toNumber, intro } = data;
    const custName = data.custName ?? data.name ?? '';
    const agentName = data.agentName ?? '';

    // Single "Initiate Call" keeps its deterministic room name.
    await this.dialOutbound({
      roomName: `call_${toNumber}`,
      fromNumber,
      toNumber,
      custName,
      agentName,
      intro,
    });
  }

  /**
   * Saves the call details in Redis, then tells pipecat to make the call.
   * Used by both the single "Initiate Call" and the campaign worker. The caller
   * passes a unique `roomName` (campaigns use `campaign_<id>_<contactId>` so two
   * calls don't share the same room and clash).
   */
  async dialOutbound(data: {
    roomName: string;
    fromNumber: string;
    toNumber: string;
    custName?: string;
    agentName?: string;
    intro?: string;
  }): Promise<{ callId?: string }> {
    const { roomName, fromNumber, toNumber } = data;
    const custName = data.custName ?? '';
    const agentName = data.agentName ?? '';
    const intro = data.intro ?? '';

    await this.redisProvider.set({
      key: `outbound_context:${roomName}`,
      value: JSON.stringify({
        fromNumber,
        toNumber,
        custName,
        agentName,
        intro,
        name: custName,
        direction: 'outbound',
      }),
      ttl: OUTBOUND_CONTEXT_TTL_SEC,
    });

    const pipecat = this.configService.pipecat;
    const livekit = this.configService.livekit;

    try {
      const response = await fetch(`${pipecat.baseUrl}/outbound/call`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_name: roomName,
          to_number: toNumber,
          from_number: fromNumber,
          sip_trunk_id: livekit.trunk,
        }),
      });

      if (!response.ok) {
        const body = await response.text();
        this.logger.error(`Pipecat outbound call failed: status=${response.status} body=${body}`);
        throw new InternalServerErrorException(`Failed to start outbound call: ${response.status}`);
      }

      const result = (await response.json()) as { call_id?: string };
      this.logger.log(
        `Outbound call initiated: room=${roomName} call_id=${result.call_id ?? 'unknown'} to_number=${toNumber}`
      );
      return { callId: result.call_id };
    } catch (error: any) {
      if (error instanceof InternalServerErrorException) throw error;
      throw new InternalServerErrorException(error?.message ?? String(error));
    }
  }
}
